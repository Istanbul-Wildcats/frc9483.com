'use client'

import { Button, toast } from '@payloadcms/ui'
import { strFromU8, strToU8, unzipSync, zipSync, type Zippable } from 'fflate'
import { useState } from 'react'

type MediaEntry = { filename: string; alt?: Record<string, string>; focalX?: number; focalY?: number }
type Config = { media?: MediaEntry[] }

const mime: Record<string, string> = { png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', webp: 'image/webp', avif: 'image/avif', gif: 'image/gif', svg: 'image/svg+xml' }

const api = async (path: string, init?: RequestInit) => {
  const res = await fetch(`/api${path}`, { credentials: 'include', ...init })
  const body = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(body?.error ?? body?.errors?.[0]?.message ?? `${path}: ${res.status}`)
  return body
}

/** Dashboard panel: the whole site (content, settings, images) as one zip, and back. */
export function SiteConfigPanel() {
  const [busy, setBusy] = useState(false)
  const [log, setLog] = useState<string[]>([])
  const say = (line: string) => setLog((l) => [...l, line])

  const run = (job: () => Promise<void>) => async () => {
    setBusy(true)
    setLog([])
    try {
      await job()
    } catch (e) {
      toast.error(e instanceof Error ? e.message : String(e))
      say(`Hata: ${e instanceof Error ? e.message : String(e)}`)
    } finally {
      setBusy(false)
    }
  }

  const exportZip = run(async () => {
    say('İçerik okunuyor…')
    const { config, files } = await api('/site-config/export')
    const zip: Zippable = { 'config.json': strToU8(JSON.stringify(config, null, 2)) }
    for (const [i, f] of (files as { filename: string; url: string }[]).entries()) {
      say(`Görsel ${i + 1}/${files.length}: ${f.filename}`)
      const res = await fetch(f.url)
      if (!res.ok) throw new Error(`${f.filename} indirilemedi (${res.status})`)
      zip[`media/${f.filename}`] = [new Uint8Array(await res.arrayBuffer()), { level: 0 }] // images are already compressed
    }
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([zipSync(zip) as BlobPart], { type: 'application/zip' }))
    a.download = `frc9483-site-${new Date().toISOString().slice(0, 10)}.zip`
    a.click()
    URL.revokeObjectURL(a.href)
    say(`Hazır: config.json + ${files.length} görsel.`)
    toast.success('Yapılandırma indirildi.')
  })

  const importFile = (file: File) =>
    run(async () => {
      if (!window.confirm('Dosyadaki içerik sitedeki aynı kayıtların üzerine yazılır (hiçbir şey silinmez). Devam edilsin mi?')) return
      const bytes = new Uint8Array(await file.arrayBuffer())
      const zipped = file.name.toLowerCase().endsWith('.zip')
      const entries = zipped ? unzipSync(bytes) : {}
      const json = zipped ? entries['config.json'] : bytes
      if (!json) throw new Error('Zip içinde config.json yok.')
      const config = JSON.parse(strFromU8(json)) as Config

      const have = new Set<string>((await api('/media?limit=0&depth=0&select[filename]=true')).docs.map((d: { filename: string }) => d.filename))
      const todo = (config.media ?? []).filter((m) => !have.has(m.filename) && entries[`media/${m.filename}`])
      for (const [i, m] of todo.entries()) {
        say(`Görsel yükleniyor ${i + 1}/${todo.length}: ${m.filename}`)
        const [first, ...rest] = Object.entries(m.alt ?? {})
        const form = new FormData()
        form.append('file', new File([entries[`media/${m.filename}`] as BlobPart], m.filename, { type: mime[m.filename.split('.').pop()!.toLowerCase()] ?? '' }))
        form.append('_payload', JSON.stringify({ alt: first?.[1] ?? m.filename, ...(m.focalX != null ? { focalX: m.focalX, focalY: m.focalY } : {}) }))
        const { doc } = await api(`/media?locale=${first?.[0] ?? 'tr'}`, { method: 'POST', body: form })
        for (const [locale, alt] of rest) {
          await api(`/media/${doc.id}?locale=${locale}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ alt }) })
        }
      }

      say('İçerik yazılıyor…')
      const res = await api('/site-config/import', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(config) })
      say(`${res.written} kayıt yazıldı${todo.length ? `, ${todo.length} görsel yüklendi` : ''}.`)
      if (res.missingMedia.length) say(`Eksik görseller (dosyada yok, kütüphanede de yok): ${res.missingMedia.join(', ')}`)
      res.errors.forEach((e: string) => say(`Hata: ${e}`))
      if (res.errors.length) toast.error(`${res.errors.length} kayıt yazılamadı.`)
      else toast.success('Yapılandırma içe aktarıldı.')
    })()

  return (
    <section style={{ border: '1px solid var(--theme-elevation-150)', borderRadius: 4, padding: 'calc(var(--base) * 1)', marginBottom: 'calc(var(--base) * 1.5)' }}>
      <h3 style={{ marginTop: 0 }}>Site yapılandırması</h3>
      <p style={{ marginTop: 0 }}>
        Tüm içerik, ayarlar ve görseller tek bir zip dosyasında (içinde <code>config.json</code> ve <code>media/</code>). İndir, düzenle, geri yükle.
        Mesajlar ve kullanıcılar dosyaya girmez.
      </p>
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
        <Button onClick={exportZip} disabled={busy}>
          İndir (.zip)
        </Button>
        <label>
          <input
            type="file"
            accept=".zip,.json"
            disabled={busy}
            onChange={(e) => {
              const f = e.target.files?.[0]
              e.target.value = ''
              if (f) void importFile(f)
            }}
          />
        </label>
      </div>
      {log.length > 0 && (
        <pre style={{ marginBottom: 0, whiteSpace: 'pre-wrap' }} aria-live="polite">
          {log.join('\n')}
        </pre>
      )}
    </section>
  )
}
