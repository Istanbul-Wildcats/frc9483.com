import Link from 'next/link'

import type { Locale } from '@/i18n/config'
import { closedPaths, getT, global } from '@/lib/payload'
import { wordmarkFits } from '@/lib/text'

export async function SiteFooter({ locale }: { locale: Locale }) {
  const [s, nav, closed] = await Promise.all([global('site-settings', locale), global('navigation', locale), closedPaths()])
  const d = await getT(locale)
  return (
    <footer className="rule pt-20 pb-10">
      <div className="wrap flex flex-col gap-14">
        <div className="flex flex-wrap items-end justify-between gap-8">
          <span className="text-[clamp(40px,10vw,160px)] leading-[0.92] tracking-[0.01em]" style={{ fontFamily: wordmarkFits(s.footerTitle) ? 'var(--font-wordmark)' : 'var(--font-display)' }}>{s.footerTitle}</span>
          <span className="mono text-sm">{s.footerSubtitle}</span>
        </div>
        <div className="grid gap-10 sm:grid-cols-2">
          <div className="flex flex-col">
            <span className="mono mb-2">{d.team}</span>
            {nav.links?.filter((l) => !closed.has(l.href)).map((l) => (
              <Link key={l.id} href={`/${locale}${l.href}`} className="group inline-flex min-h-11 items-center self-start text-soft hover:text-white"><span className="link-u pb-0.5">{l.label}</span></Link>
            ))}
            {!nav.links?.some((l) => l.href === '/join') && <Link href={`/${locale}/join`} className="group inline-flex min-h-11 items-center self-start text-soft hover:text-white"><span className="link-u pb-0.5">{d.join}</span></Link>}
          </div>
          <div className="flex flex-col">
            <span className="mono mb-2">{d.contact}</span>
            {s.email && <a href={`mailto:${s.email}`} className="group inline-flex min-h-11 items-center self-start text-soft hover:text-white"><span className="link-u pb-0.5">{s.email}</span></a>}
            {s.socials?.map((x) => (
              <a key={x.id} href={x.url} target="_blank" rel="noopener" className="group inline-flex min-h-11 items-center self-start text-soft hover:text-white"><span className="link-u pb-0.5">{x.label}</span><span className="sr-only"> ({d.newTab})</span></a>
            ))}
          </div>
        </div>
        <div className="flex flex-wrap justify-between gap-4 border-t border-line pt-6">
          <span className="mono">© {new Date().getFullYear()} {s.siteName}</span>
        </div>
      </div>
    </footer>
  )
}
