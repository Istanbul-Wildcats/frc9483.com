import { locales, type Locale } from '@/i18n/config'
import { closedPaths, global, list } from '@/lib/payload'
import { SITE_URL } from '@/lib/seo'

// Static so crawlers (and Lighthouse) get an instant answer; refreshed hourly because the admin's revalidatePath
// does not reach route handlers.
export const dynamic = 'force-static'
export const revalidate = 3600

const labels: Record<Locale, { home: string; pages: string; robots: string; posts: string }> = {
  tr: { home: 'Ana sayfa', pages: 'Sayfalar', robots: 'Robotlar', posts: 'Blog' },
  en: { home: 'Home', pages: 'Pages', robots: 'Robots', posts: 'Blog' },
}

const link = (title: string, path: string, note?: string | null) =>
  `- [${title}](${SITE_URL}${path})${note ? `: ${note.replace(/\s+/g, ' ').trim()}` : ''}`

async function section(locale: Locale) {
  const [nav, robots, posts, closed] = await Promise.all([
    global('navigation', locale),
    list('robots', locale, { sort: '-season' }),
    list('posts', locale, { sort: '-date', limit: 20 }),
    closedPaths(),
  ])
  const t = labels[locale]
  const lines = [
    `## ${t.pages} (${locale})`,
    link(t.home, `/${locale}`),
    ...(nav.links ?? []).filter((l) => !closed.has(l.href)).map((l) => link(l.label, `/${locale}${l.href}`)),
    `\n## ${t.robots} (${locale})`,
    ...robots.map((r) => link(`${r.name} (${r.season})`, `/${locale}/robots/${r.slug}`, r.game)),
  ]
  if (posts.length) lines.push(`\n## ${t.posts} (${locale})`, ...posts.map((p) => link(p.title, `/${locale}/blog/${p.slug}`, p.excerpt)))
  return lines.join('\n')
}

// Format: https://llmstxt.org — Markdown with an H1, a blockquote summary, then link sections.
export async function GET() {
  const s = await global('site-settings', 'en')
  const sections = await Promise.all(locales.map(section))
  const body = [
    `# ${s.siteName}`,
    `> ${s.description?.replace(/\s+/g, ' ').trim() || `${s.teamName}: FIRST Robotics Competition team 9483 from Istanbul.`}`,
    `${s.teamName} is a FIRST Robotics Competition team. The site is available in Turkish (/tr) and English (/en).`,
    ...sections,
    `## Optional\n- [Sitemap](${SITE_URL}/sitemap.xml)`,
  ].join('\n\n')
  return new Response(body + '\n', { headers: { 'Content-Type': 'text/markdown; charset=utf-8' } })
}
