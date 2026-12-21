import { PageHeading } from '@/components/site/PageHeading'
import { buttonVariants } from '@/components/ui/button'
import { isLocale } from '@/i18n/config'
import { formClosed } from '@/lib/join'
import { getPage, getT, global } from '@/lib/payload'
import { pageMetadata } from '@/lib/seo'

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  return pageMetadata(locale as 'tr' | 'en', 'join')
}

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: l } = await params
  if (!isLocale(l)) return null
  const d = await getT(l)
  const pg = await getPage('join', l)
  const s = await global('site-settings', l)
  const form = s.forms?.joinUrl
  // no form button once the season's form is closed
  const url = form && !(await formClosed(form)) ? form : null
  return (
    <>
      <PageHeading>{pg.heading}</PageHeading>
      <section className="wrap sec flex flex-col items-start gap-8 !pt-0">
        {url ? (
          <>
            <p className="h2 max-w-[720px]">{pg.intro || d.joinIntro}</p>
            <a href={url} target="_blank" rel="noopener" className={buttonVariants()}>
              {d.openForm}<span className="sr-only"> ({d.newTab})</span>
            </a>
            <span className="mono">{d.formHint}</span>
          </>
        ) : (
          // closed or no form: never show "fill the form" copy without the button
          <p className="h2 max-w-[720px] text-soft">{d.joinClosed}</p>
        )}
      </section>
    </>
  )
}
