import Link from 'next/link'

import { buttonVariants } from '@/components/ui/button'
import { wordmarkClass } from '@/lib/text'
import type { Robot } from '@/payload-types'

import { Pic } from './Pic'

/** The whole card is one link; the pill is only a visual cue. */
export function RobotCard({ robot: r, href, detail, heading: Heading, className = '' }: { robot: Robot; href: string; detail: string; heading: 'h2' | 'h3'; className?: string }) {
  return (
    <Link href={href} className={`card group lift flex flex-col items-center gap-5 text-center md:gap-7 ${className}`}>
      <div className="zoom stage h-[220px] w-full md:h-[400px]"><Pic media={r.image} contain sizes="(min-width: 1024px) 400px, (min-width: 640px) 50vw, 100vw" /></div>
      <div className="flex flex-col items-center gap-2.5">
        <span className="mono">{r.season}</span>
        {/* lang="en": robot names are English, so uppercasing must not turn i into a dotted İ */}
        <Heading lang="en" className={`h2 uppercase ${wordmarkClass(r.name)}`}>{r.name}</Heading>
      </div>
      <span className={`${buttonVariants({ variant: 'ghost' })} group-hover:bg-white group-hover:text-black`}>{detail}</span>
    </Link>
  )
}
