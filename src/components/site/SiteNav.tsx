import Link from 'next/link'

import { buttonVariants } from '@/components/ui/button'
import type { Locale } from '@/i18n/config'
import { closedPaths, getT, global } from '@/lib/payload'

import { LocaleSwitch } from './LocaleSwitch'
import { MobileMenu } from './MobileMenu'
import { HideOnHome, NavLinks } from './NavLinks'

export async function SiteNav({ locale }: { locale: Locale }) {
  const [nav, d, closed] = await Promise.all([global('navigation', locale), getT(locale), closedPaths()])
  const links = (nav.links ?? []).filter((l) => !closed.has(l.href)).map((l) => ({ id: l.id, label: l.label, href: `/${locale}${l.href}` }))
  const join = (
    <HideOnHome home={`/${locale}`}>
      <Link href={`/${locale}/join`} className={`${buttonVariants({ size: 'sm' })} whitespace-nowrap max-sm:px-4 max-sm:text-sm`}>
        {d.join}
      </Link>
    </HideOnHome>
  )
  return (
    <header className="relative">
      <div className="wrap flex items-center justify-between gap-3 py-4 sm:gap-6">
        {/* wordmark instead of a bitmap logo: always sharp, same white as the old logo */}
        <Link href={`/${locale}`} aria-label="Overcharge 9483" className="wordmark text-[clamp(32px,9vw,40px)] sm:text-[clamp(40px,5vw,56px)] leading-none text-white transition-opacity hover:opacity-80">
          9483
        </Link>
        <nav aria-label="Main" className="hidden flex-wrap items-center justify-end gap-x-7 xl:flex">
          <NavLinks links={links} />
          <LocaleSwitch locale={locale} />
          {join}
        </nav>
        <div className="flex items-center gap-2 sm:gap-3 xl:hidden">
          {join}
          <MobileMenu links={links} labels={{ open: d.menu, close: d.closeMenu }}>
            <LocaleSwitch locale={locale} />
          </MobileMenu>
        </div>
      </div>
    </header>
  )
}
