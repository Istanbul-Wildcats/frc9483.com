'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

export function NavLinks({ links }: { links: { id?: string | null; href: string; label: string }[] }) {
  const pathname = usePathname()
  return links.map((l) => {
    const current = pathname === l.href || pathname.startsWith(`${l.href}/`)
    return (
      <Link key={l.id} href={l.href} aria-current={current ? 'page' : undefined} className="group inline-flex min-h-11 items-center text-sm tracking-[0.04em] text-soft transition-colors hover:text-white aria-[current=page]:text-white">
        <span className="link-u pb-0.5 group-aria-[current=page]:bg-[length:100%_1px]">{l.label}</span>
      </Link>
    )
  })
}
