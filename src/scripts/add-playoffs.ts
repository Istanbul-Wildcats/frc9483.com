/** One-off: write the playoff match results researched from The Blue Alliance (thebluealliance.com/team/9483/<season>) under each robot's season-table event. Run: npx tsx --env-file=.env.local src/scripts/add-playoffs.ts (for the live site use .env.prod, after the event_playoffs migration has run). */
import config from '@payload-config'
import { getPayload } from 'payload'

import type { Robot } from '@/payload-types'

type Match = { round: { tr: string; en: string }; opponents: string; scoreUs: number; scoreThem: number }

/** Robot slug → season-table event name → playoff matches (scoreUs is 9483's score). */
const PLAYOFFS: Record<string, Record<string, Match[]>> = {
  snapfire: {
    'Bosphorus Regional': [
      { round: { tr: 'Yarı final', en: 'Semifinal' }, opponents: '8127 · 9024 · 7576', scoreUs: 88, scoreThem: 48 },
      { round: { tr: 'Yarı final', en: 'Semifinal' }, opponents: '6941 · 7551 · 6985', scoreUs: 95, scoreThem: 54 },
      { round: { tr: 'Yarı final', en: 'Semifinal' }, opponents: '8058 · 8570 · 6459', scoreUs: 103, scoreThem: 94 },
      { round: { tr: 'Final', en: 'Final' }, opponents: '8058 · 8570 · 6459', scoreUs: 78, scoreThem: 64 },
      { round: { tr: 'Final', en: 'Final' }, opponents: '8058 · 8570 · 6459', scoreUs: 112, scoreThem: 74 },
    ],
    'Marmara Regional': [
      { round: { tr: 'Yarı final', en: 'Semifinal' }, opponents: '8561 · 8166 · 9020', scoreUs: 98, scoreThem: 13 },
      { round: { tr: 'Yarı final', en: 'Semifinal' }, opponents: '6417 · 8159 · 5665', scoreUs: 129, scoreThem: 91 },
      { round: { tr: 'Yarı final', en: 'Semifinal' }, opponents: '7522 · 8500 · 9232', scoreUs: 110, scoreThem: 46 },
      { round: { tr: 'Final', en: 'Final' }, opponents: '6940 · 7576 · 8054', scoreUs: 111, scoreThem: 50 },
      { round: { tr: 'Final', en: 'Final' }, opponents: '6940 · 7576 · 8054', scoreUs: 107, scoreThem: 40 },
    ],
    'Milstein Division': [
      { round: { tr: 'Yarı final', en: 'Semifinal' }, opponents: '9535 · 179 · 2614', scoreUs: 144, scoreThem: 88 },
      { round: { tr: 'Yarı final', en: 'Semifinal' }, opponents: '1318 · 7457 · 1391', scoreUs: 136, scoreThem: 104 },
      { round: { tr: 'Yarı final', en: 'Semifinal' }, opponents: '6329 · 8033 · 2713', scoreUs: 127, scoreThem: 104 },
      { round: { tr: 'Final', en: 'Final' }, opponents: '6329 · 8033 · 2713', scoreUs: 141, scoreThem: 135 },
      { round: { tr: 'Final', en: 'Final' }, opponents: '6329 · 2713 · 8033', scoreUs: 151, scoreThem: 82 },
      { round: { tr: 'Einstein yarı final', en: 'Einstein semifinal' }, opponents: '2590 · 7028 · 4476', scoreUs: 148, scoreThem: 138 },
      { round: { tr: 'Einstein yarı final', en: 'Einstein semifinal' }, opponents: '1690 · 4522 · 321', scoreUs: 71, scoreThem: 105 },
      { round: { tr: 'Einstein yarı final', en: 'Einstein semifinal' }, opponents: '1678 · 4206 · 4613', scoreUs: 153, scoreThem: 192 },
    ],
  },
  tidehunter: {
    'Bosphorus Regional': [
      { round: { tr: 'Yarı final', en: 'Semifinal' }, opponents: '8058 · 9025 · 9510', scoreUs: 173, scoreThem: 40 },
      { round: { tr: 'Yarı final', en: 'Semifinal' }, opponents: '10428 · 7611 · 6431', scoreUs: 201, scoreThem: 120 },
      { round: { tr: 'Yarı final', en: 'Semifinal' }, opponents: '6459 · 9635 · 9591', scoreUs: 203, scoreThem: 143 },
      { round: { tr: 'Final', en: 'Final' }, opponents: '6459 · 9635 · 9591', scoreUs: 195, scoreThem: 120 },
      { round: { tr: 'Final', en: 'Final' }, opponents: '6459 · 9635 · 9591', scoreUs: 183, scoreThem: 116 },
    ],
    'Marmara Regional': [
      { round: { tr: 'Yarı final', en: 'Semifinal' }, opponents: '10598 · 8264 · 9232', scoreUs: 129, scoreThem: 40 },
      { round: { tr: 'Yarı final', en: 'Semifinal' }, opponents: '10428 · 6025 · 9264', scoreUs: 105, scoreThem: 74 },
      { round: { tr: 'Yarı final', en: 'Semifinal' }, opponents: '6038 · 8159 · 9609', scoreUs: 112, scoreThem: 140 },
      { round: { tr: 'Yarı final', en: 'Semifinal' }, opponents: '5655 · 8153 · 7576', scoreUs: 164, scoreThem: 76 },
      { round: { tr: 'Final', en: 'Final' }, opponents: '6038 · 8159 · 9609', scoreUs: 145, scoreThem: 134 },
      { round: { tr: 'Final', en: 'Final' }, opponents: '10502 · 8159 · 9609', scoreUs: 143, scoreThem: 156 },
      { round: { tr: 'Final', en: 'Final' }, opponents: '10502 · 8159 · 9609', scoreUs: 105, scoreThem: 172 },
    ],
    'Galileo Division': [
      { round: { tr: 'Yarı final', en: 'Semifinal' }, opponents: '2230 · 5847 · 2530', scoreUs: 221, scoreThem: 207 },
      { round: { tr: 'Yarı final', en: 'Semifinal' }, opponents: '4522 · 7558 · 4039', scoreUs: 244, scoreThem: 204 },
      { round: { tr: 'Yarı final', en: 'Semifinal' }, opponents: '180 · 16 · 4946', scoreUs: 245, scoreThem: 274 },
      { round: { tr: 'Yarı final', en: 'Semifinal' }, opponents: '971 · 9785 · 4476', scoreUs: 219, scoreThem: 245 },
    ],
  },
  enigma: {
    'Istanbul Regional': [
      { round: { tr: 'Yarı final', en: 'Semifinal' }, opponents: '11000 · 11036 · 6064', scoreUs: 582, scoreThem: 45 },
      { round: { tr: 'Yarı final', en: 'Semifinal' }, opponents: '11281 · 10308 · 5883', scoreUs: 581, scoreThem: 73 },
      { round: { tr: 'Yarı final', en: 'Semifinal' }, opponents: '8242 · 4481 · 9029', scoreUs: 551, scoreThem: 258 },
      { round: { tr: 'Final', en: 'Final' }, opponents: '11416 · 4481 · 9029', scoreUs: 564, scoreThem: 312 },
      { round: { tr: 'Final', en: 'Final' }, opponents: '11416 · 4481 · 9029', scoreUs: 311, scoreThem: 275 },
    ],
    'Avrasya Regional': [
      { round: { tr: 'Yarı final', en: 'Semifinal' }, opponents: '9694 · 11303 · 9264', scoreUs: 640, scoreThem: 50 },
      { round: { tr: 'Yarı final', en: 'Semifinal' }, opponents: '10234 · 10604 · 9024', scoreUs: 769, scoreThem: 142 },
      { round: { tr: 'Yarı final', en: 'Semifinal' }, opponents: '11382 · 10131 · 9692', scoreUs: 672, scoreThem: 266 },
      { round: { tr: 'Final', en: 'Final' }, opponents: '11382 · 10131 · 9692', scoreUs: 587, scoreThem: 33 },
      { round: { tr: 'Final', en: 'Final' }, opponents: '11382 · 10131 · 9692', scoreUs: 633, scoreThem: 42 },
    ],
    'Johnson Division': [
      { round: { tr: 'Yarı final', en: 'Semifinal' }, opponents: '1002 · 190 · 118', scoreUs: 601, scoreThem: 630 },
      { round: { tr: 'Yarı final', en: 'Semifinal' }, opponents: '6766 · 7558 · 4522', scoreUs: 652, scoreThem: 633 },
      { round: { tr: 'Yarı final', en: 'Semifinal' }, opponents: '179 · 1792 · 498', scoreUs: 579, scoreThem: 585 },
    ],
  },
}

const payload = await getPayload({ config })
const locales = ['tr', 'en'] as const
const read = async (slug: string, locale: (typeof locales)[number]) => {
  const { docs } = await payload.find({ collection: 'robots', where: { slug: { equals: slug } }, locale, depth: 0, limit: 1 })
  if (!docs[0]) throw new Error(`robot ${slug} not found`)
  return docs[0]
}
const text = (r: Robot) => (r.events ?? []).map((e) => `${e.event} · ${e.result}`).join('|')

for (const [slug, byEvent] of Object.entries(PLAYOFFS)) {
  const before = { tr: text(await read(slug, 'tr')), en: text(await read(slug, 'en')) }
  for (const locale of locales) {
    const r = await read(slug, locale)
    await payload.update({
      collection: 'robots',
      id: r.id,
      locale,
      // Re-sends the rows just read in this locale with only the playoff matches changed.
      data: {
        events: (r.events ?? []).map((e) => {
          const matches = byEvent[e.event]
          // Pass 2 (en) reuses the rows written by pass 1 (tr) through their ids, so each pass adds its own round name instead of replacing the rows.
          return matches ? { ...e, playoffs: matches.map((m, i) => ({ ...m, round: m.round[locale], id: e.playoffs?.[i]?.id })) } : e
        }),
      },
    })
  }
  // Self-check: the event texts are untouched and every match is stored with its round name in both languages.
  for (const locale of locales) {
    const r = await read(slug, locale)
    if (text(r) !== before[locale]) throw new Error(`${slug}: ${locale} event text changed`)
    for (const e of r.events ?? []) {
      const rounds = (e.playoffs ?? []).map((m) => m.round)
      const expected = (byEvent[e.event] ?? []).map((m) => m.round[locale])
      if (rounds.join('|') !== expected.join('|')) throw new Error(`${slug}: ${e.event} playoff rounds in ${locale}: ${rounds.join('|')}`)
    }
  }
  console.log(`${slug}: ${Object.values(byEvent).reduce((n, m) => n + m.length, 0)} playoff matches written`)
}
process.exit(0)
