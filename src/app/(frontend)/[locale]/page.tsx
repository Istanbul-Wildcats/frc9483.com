import Link from 'next/link'

import { Pic } from '@/components/site/Pic'
import { RobotCard } from '@/components/site/RobotCard'
import { SponsorGrid } from '@/components/site/SponsorGrid'
import { buttonVariants } from '@/components/ui/button'
import { isLocale } from '@/i18n/config'
import { getPage, getT, global, list } from '@/lib/payload'
import { pageMetadata } from '@/lib/seo'
import { wordmarkClass, wordmarkFits } from '@/lib/text'

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  return pageMetadata(locale as 'tr' | 'en', 'home')
}

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: l } = await params
  if (!isLocale(l)) return null
  const d = await getT(l)
  const [home, pg, robots, sponsors] = await Promise.all([
    global('home', l),
    getPage('home', l),
    list('robots', l, { sort: '-season' }),
    list('sponsors', l, { where: { status: { not_equals: 'past' } }, sort: 'order' }),
  ])
  const pair = (home.pairImages ?? []).slice(0, 2)
  // main season robots only; off-season robots live on the robots page in their own section
  const seasonRobots = robots.filter((r) => !r.offSeason)
  // up to 5 robots side by side (page widens instead of shrinking cards); 6+ → two rows of 3
  const cols = seasonRobots.length >= 6 ? 3 : Math.max(1, seasonRobots.length)
  // newest first, like the robots
  const highlights = [...(home.highlights ?? [])].sort((a, b) => b.year.localeCompare(a.year))
  // hero darkness from the panel (0-100): heaviest where the title sits, so the photo stays visible up top
  const o = Math.min(100, Math.max(0, home.heroOverlay ?? 70)) / 100
  const scrim = `linear-gradient(to bottom, rgb(0 0 0 / ${o * 0.4}) 0%, rgb(0 0 0 / ${o * 0.25}) 35%, rgb(0 0 0 / ${o}) 70%, rgb(0 0 0 / ${Math.min(1, o * 1.35)}) 100%)`
  return (
    <>
      <section className="relative flex min-h-[560px] md:min-h-[720px] items-end overflow-hidden bg-black">
        <div className="absolute inset-0 animate-slow"><Pic media={home.heroImage} priority sizes="100vw" /></div>
        <div className="absolute inset-0" style={{ background: scrim }} />
        <div className="wrap relative z-10 pb-14">
          <span className={`${wordmarkClass(home.heroTag) || 'font-display'} block animate-fade text-[clamp(28px,4vw,52px)] leading-none text-white [animation-delay:0.15s] [text-shadow:0_2px_24px_rgb(0_0_0/0.55)]`}>{home.heroTag}</span>
          <h1 className={`h1 ${wordmarkFits(home.heroTitle) ? 'wordmark hero-wm' : 'text-[clamp(48px,10vw,160px)]'} my-4 mb-10 -ml-[0.1em] block overflow-hidden pb-[0.08em] pl-[0.1em] pr-[0.1em] [overflow-wrap:anywhere] [text-shadow:0_2px_32px_rgb(0_0_0/0.55)]`}>
            <span className="block animate-rise [animation-delay:0.05s]">{home.heroTitle}</span>
          </h1>
          <div className="flex animate-fade flex-wrap gap-3 [animation-delay:0.3s]">
            <Link href={`/${l}/join`} className={buttonVariants()}>{d.joinTeam}</Link>
            <Link href={`/${l}/robots`} className={buttonVariants({ variant: 'ghost' })}>{d.robotsTitle}</Link>
          </div>
        </div>
      </section>

      {pg.show('homeRobots') && <section
        className="wrap sec !pb-20"
        style={{ maxWidth: seasonRobots.length > 3 && seasonRobots.length < 6 ? cols * 450 + 88 : undefined } as React.CSSProperties}
      >
        <h2 className="sec-title mb-14">{d.robotsTitle}</h2>
        <div className="robot-grid gap-y-12" style={{ '--robot-cols': cols } as React.CSSProperties}>
          {seasonRobots.map((r) => <RobotCard key={r.id} robot={r} href={`/${l}/robots/${r.slug}`} detail={d.detail} heading="h3" />)}
        </div>
      </section>}

      {pg.show('homeAchievements') && <section className="rule wrap sec grid grid-cols-[repeat(auto-fit,minmax(min(320px,100%),1fr))] items-start gap-16">
        <div>
          <h2 className="sec-title mb-8">{d.achievements}</h2>
          {highlights.map((h) => (
            <div key={h.id} className="row grid-cols-[64px_1fr] md:grid-cols-[90px_1fr]"><span className="mono">{h.year}</span><h3 className="text-[clamp(20px,2vw,26px)] leading-tight">{h.title}</h3></div>
          ))}
          <Link href={`/${l}/awards`} className={`${buttonVariants({ variant: 'ghost' })} mt-8`}>{d.allAwards}</Link>
        </div>
        <div className="zoom h-[200px] md:h-[560px]"><Pic media={home.sideImage} /></div>
      </section>}

      {pair.length > 0 && pg.show('homePhotos') && (
        <section className="grid grid-cols-[repeat(auto-fit,minmax(min(420px,100%),1fr))] gap-2 pb-2">
          {pair.map((m, i) => <div key={i} className="zoom h-[220px] md:h-[560px]"><Pic media={m} /></div>)}
        </section>
      )}

      {sponsors.length > 0 && pg.show('homeSponsors') && (
        <section className="wrap sec !pb-20">
          <h2 className="sec-title mb-10">{d.sponsors}</h2>
          <SponsorGrid sponsors={sponsors} newTab={d.newTab} />
          <Link href={`/${l}/sponsors`} className={`${buttonVariants({ variant: 'ghost' })} mt-8`}>{d.allSponsors}</Link>
        </section>
      )}

      {pg.show('homeCta') && (
        <section className="rule wrap sec flex flex-wrap items-center justify-between gap-5">
          <h3 className="h2">{home.ctaText}</h3>
          <Link href={`/${l}/join`} className={buttonVariants({ size: 'lg' })}>{d.apply}</Link>
        </section>
      )}
    </>
  )
}
