import type { Sponsor } from '@/payload-types'

import { SponsorTile } from './SponsorTile'

export function SponsorGrid({ sponsors, newTab }: { sponsors: Sponsor[]; newTab: string }) {
  // 5 columns when 4 would leave one tile alone on the last row
  const lg = sponsors.length % 4 === 1 ? 'lg:grid-cols-5' : 'lg:grid-cols-4'
  return (
    <div className={`grid grid-cols-2 gap-2 sm:gap-y-6 md:grid-cols-3 ${lg}`}>
      {sponsors.map((s) => <SponsorTile key={s.id} sponsor={s} newTab={newTab} />)}
    </div>
  )
}
