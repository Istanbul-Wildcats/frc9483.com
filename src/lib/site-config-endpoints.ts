import type { Endpoint, PayloadRequest } from 'payload'

import { mapMedia, merge, pick, type F } from './site-config'

/** Collections that travel in the file, with the field that identifies a document when importing (upsert). */
const collections = {
  pages: 'slug',
  robots: 'slug',
  posts: 'slug',
  sponsors: 'name',
  products: 'name',
  'gallery-images': 'image',
} as const
type Slug = keyof typeof collections

const FORMAT = 'frc9483-site-config'
const unauthorized = () => Response.json({ error: 'Giriş yapmalısın.' }, { status: 401 })

const setup = (req: PayloadRequest) => {
  const { payload } = req
  const loc = payload.config.localization
  if (!loc) throw new Error('localization is required')
  const locales = [loc.defaultLocale, ...loc.localeCodes.filter((c) => c !== loc.defaultLocale)]
  const fieldsOf = (slug: string, kind: 'collections' | 'globals') =>
    (payload.config[kind] as unknown as { slug: string; flattenedFields: F[] }[]).find((c) => c.slug === slug)!.flattenedFields
  return { payload, locales, fieldsOf }
}

/** GET /api/site-config/export -> { config, files }. The browser adds the files to a zip next to config.json. */
const exportConfig: Endpoint = {
  path: '/site-config/export',
  method: 'get',
  handler: async (req) => {
    if (!req.user) return unauthorized()
    const { payload, locales, fieldsOf } = setup(req)
    const used = new Map<string, string>() // filename -> url
    const toName = (m: any) => {
      if (!m || typeof m !== 'object') return null
      used.set(m.filename, m.url)
      return m.filename
    }
    // depth 1 populates every upload, so each reference arrives as a media document (with its file name)
    const read = async <T>(fn: (locale: string) => Promise<T>) =>
      Object.fromEntries(await Promise.all(locales.map(async (l) => [l, await fn(l)]))) as Record<string, T>

    const globals: Record<string, unknown> = {}
    for (const g of payload.config.globals) {
      const docs = await read((locale) => payload.findGlobal({ slug: g.slug as never, locale: locale as never, fallbackLocale: false, depth: 1 }))
      const fields = fieldsOf(g.slug, 'globals')
      const doc = merge(fields, docs as never, locales)
      mapMedia(fields, doc, toName)
      globals[g.slug] = doc
    }

    const out: Record<string, unknown[]> = {}
    for (const slug of Object.keys(collections) as Slug[]) {
      const fields = fieldsOf(slug, 'collections')
      const byLocale = await read(
        async (locale) =>
          (await payload.find({ collection: slug, locale: locale as never, fallbackLocale: false, depth: 1, pagination: false, sort: 'createdAt' })).docs as unknown as { id: number | string }[],
      )
      out[slug] = byLocale[locales[0]].map((base) => {
        // the same document in every locale (each locale lists the same rows)
        const docs = Object.fromEntries(locales.map((l) => [l, byLocale[l].find((d) => d.id === base.id)]))
        const doc = merge(fields, docs as never, locales)
        mapMedia(fields, doc, toName)
        return doc
      })
    }

    const names = [...used.keys()]
    const media = names.length
      ? await Promise.all(
          locales.map((locale) =>
            payload.find({ collection: 'media', where: { filename: { in: names } }, locale: locale as never, fallbackLocale: false, depth: 0, pagination: false }),
          ),
        )
      : []
    const mediaDocs = names.map((filename) => {
      const per = media.map((r) => r.docs.find((d) => d.filename === filename))
      return {
        filename,
        alt: Object.fromEntries(locales.map((l, i) => [l, per[i]?.alt]).filter(([, v]) => v)),
        ...(per[0]?.focalX != null ? { focalX: per[0].focalX, focalY: per[0].focalY } : {}),
      }
    })

    return Response.json({
      config: { format: FORMAT, version: 1, exportedAt: new Date().toISOString(), media: mediaDocs, globals, collections: out },
      files: [...used].map(([filename, url]) => ({ filename, url })),
    })
  },
}

/**
 * POST /api/site-config/import (body: config.json). Media files must already be in the library: the browser
 * uploads them first (a whole library does not fit in one request). Documents are matched by their key and
 * updated, or created; nothing is deleted.
 */
const importConfig: Endpoint = {
  path: '/site-config/import',
  method: 'post',
  handler: async (req) => {
    if (!req.user) return unauthorized()
    const { payload, locales, fieldsOf } = setup(req)
    const file = (await req.json?.()) as any
    if (file?.format !== FORMAT || file.version !== 1) {
      return Response.json({ error: 'Bu dosya bir site yapılandırma dosyası değil.' }, { status: 400 })
    }

    type Job = { slug: string; kind: 'globals' | 'collections'; fields: F[]; doc: Record<string, any> }
    const jobs: Job[] = []
    for (const g of payload.config.globals) {
      if (file.globals?.[g.slug]) jobs.push({ slug: g.slug, kind: 'globals', fields: fieldsOf(g.slug, 'globals'), doc: file.globals[g.slug] })
    }
    for (const slug of Object.keys(collections) as Slug[]) {
      for (const doc of file.collections?.[slug] ?? []) jobs.push({ slug, kind: 'collections', fields: fieldsOf(slug, 'collections'), doc })
    }

    // media file name -> id
    const names = new Set<string>()
    jobs.forEach((j) => mapMedia(j.fields, j.doc, (m) => (names.add(m), m)))
    const ids = new Map<string, number | string>()
    if (names.size) {
      const res = await payload.find({ collection: 'media', where: { filename: { in: [...names] } }, depth: 0, pagination: false, select: { filename: true } })
      res.docs.forEach((d) => ids.set(d.filename!, d.id))
    }
    const missingMedia = [...names].filter((n) => !ids.has(n))
    jobs.forEach((j) => mapMedia(j.fields, j.doc, (m) => ids.get(m) ?? null))

    const errors: string[] = []
    let written = 0
    for (const { slug, kind, fields, doc } of jobs) {
      const data = (l: string) => pick(fields, doc, l, l !== locales[0])
      try {
        if (kind === 'globals') {
          for (const l of locales) {
            const d = data(l)
            if (Object.keys(d).length) await payload.updateGlobal({ slug: slug as never, data: d as never, locale: l as never, depth: 0 })
          }
        } else {
          const first = data(locales[0])
          const key = collections[slug as Slug]
          if (first[key] == null) throw new Error(`"${key}" alanı boş`)
          const draft = first._status === 'draft' ? true : undefined
          const found = await payload.find({ collection: slug as never, where: { [key]: { equals: first[key] } }, locale: locales[0] as never, limit: 1, depth: 0, draft })
          let id = (found.docs[0] as { id: number | string } | undefined)?.id
          for (const l of locales) {
            const d = data(l)
            if (!Object.keys(d).length) continue // nothing written in this language
            const args = { collection: slug as never, data: d as never, locale: l as never, depth: 0, draft }
            if (id) await payload.update({ ...args, id })
            else id = ((await payload.create(args)) as { id: number | string }).id
          }
        }
        written++
      } catch (e) {
        errors.push(`${slug}${doc.slug ? ` / ${doc.slug}` : ''}: ${e instanceof Error ? e.message : String(e)}`)
      }
    }
    return Response.json({ written, errors, missingMedia })
  },
}

export const siteConfigEndpoints = [exportConfig, importConfig]
