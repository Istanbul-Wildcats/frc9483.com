/**
 * Pure helpers behind the site-config export/import (see site-config-endpoints.ts).
 * File shape: one document per entry with localized fields as { tr, en }, uploads as media file names.
 * The walkers follow Payload's flattenedFields, so new fields are picked up without touching this file.
 */

export type F = { name: string; type: string; localized?: boolean; hasMany?: boolean; relationTo?: unknown; flattenedFields?: F[] }
type Obj = Record<string, any>
const isObj = (v: unknown): v is Obj => Boolean(v) && typeof v === 'object' && !Array.isArray(v)

/** Rich text keeps media as `upload` nodes somewhere in its JSON tree. */
const mapRichText = (node: any, fn: (m: any) => any): void => {
  if (Array.isArray(node)) return node.forEach((n) => mapRichText(n, fn))
  if (!isObj(node)) return
  if (node.type === 'upload' && node.relationTo === 'media') node.value = fn(node.value)
  Object.values(node).forEach((n) => mapRichText(n, fn))
}

/** Replaces every media reference in `data` (in place) with fn(reference). */
export function mapMedia(fields: F[], data: Obj | undefined, fn: (m: any) => any): void {
  if (!data) return
  for (const f of fields) {
    const v = data[f.name]
    if (v == null) continue
    if (f.type === 'upload' && f.relationTo === 'media') data[f.name] = f.hasMany ? v.map(fn).filter((x: unknown) => x != null) : fn(v)
    else if (f.type === 'richText') mapRichText(v, fn)
    else if (f.type === 'group') mapMedia(f.flattenedFields!, v, fn)
    else if (f.type === 'array') v.forEach((row: Obj) => mapMedia(f.flattenedFields!, row, fn))
  }
}

/** Per-locale documents -> one document; localized fields become { locale: value } (empty locales left out). */
export function merge(fields: F[], docs: Record<string, Obj | undefined>, locales: string[]): Obj {
  const base = docs[locales[0]]
  const out: Obj = {}
  for (const f of fields) {
    if (f.name === 'createdAt' || f.name === 'updatedAt') continue // bookkeeping, set by Payload
    if (f.localized) {
      const byLocale = Object.fromEntries(locales.map((l) => [l, docs[l]?.[f.name]]).filter(([, v]) => v != null && v !== ''))
      if (Object.keys(byLocale).length) out[f.name] = byLocale
    } else if (f.type === 'group' && isObj(base?.[f.name])) {
      out[f.name] = merge(f.flattenedFields!, Object.fromEntries(locales.map((l) => [l, docs[l]?.[f.name]])), locales)
    } else if (f.type === 'array' && Array.isArray(base?.[f.name])) {
      out[f.name] = base![f.name].map((row: Obj, i: number) => ({
        id: row.id,
        ...merge(f.flattenedFields!, Object.fromEntries(locales.map((l) => [l, docs[l]?.[f.name]?.[i]])), locales),
      }))
    } else if (base?.[f.name] != null) out[f.name] = base[f.name]
  }
  return out
}

/**
 * Inverse of merge: the document as it is written for one locale. With `localizedOnly` (every locale after the
 * first) only that locale's own texts are kept; the result is empty when the file has none, so the locale is skipped.
 */
export function pick(fields: F[], doc: Obj, locale: string, localizedOnly = false): Obj {
  const out: Obj = {}
  for (const f of fields) {
    const v = doc[f.name]
    if (v === undefined) continue
    if (f.localized) {
      if (isObj(v) && v[locale] != null) out[f.name] = v[locale]
    } else if (f.type === 'group' && isObj(v)) {
      const g = pick(f.flattenedFields!, v, locale, localizedOnly)
      if (Object.keys(g).length) out[f.name] = g
    } else if (f.type === 'array' && Array.isArray(v)) {
      // rows are kept whole (leaving one out would delete it), but the array only when some row has a text here
      const rows = v.map((row: Obj) => ({ ...(row.id ? { id: row.id } : {}), ...pick(f.flattenedFields!, row, locale, localizedOnly) }))
      if (!localizedOnly || rows.some((r) => Object.keys(r).some((k) => k !== 'id'))) out[f.name] = rows
    } else if (!localizedOnly) out[f.name] = v
  }
  return out
}
