import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

// Fixes the English award texts and the closed-season note of the live site (the seed only runs on a fresh database).
// Only the exact old wording is replaced, so anything edited in the panel is kept.
const highlights = [
  ['İstanbul Regional winners', 'Istanbul Regional Winners'],
  ['Avrasya Regional winners', 'Avrasya Regional Winners'],
  ['Bosphorus Regional winners', 'Bosphorus Regional Winners'],
  ['Marmara Regional winners', 'Marmara Regional Winners'],
  ['Milstein Division champions', 'Milstein Division Winners'],
]
const rankings = [
  ['Milstein Division winner', 'Milstein Division Winner'],
  ['İstanbul and Avrasya winners, Johnson Division', 'Istanbul and Avrasya Regional Winners, Johnson Division'],
]
const stats = [['Winner titles (5 Regional, 1 Division)', 'Titles won (5 Regional, 1 Division)']]
const closed = [
  ['tr', 'Başvurular şu anda kapalı. Soruların için bize yazabilirsin.', 'Bu sezonun başvuruları kapandı. Soruların için bize yazabilirsin.'],
  ['en', 'Applications are currently closed. Write to us with any questions.', 'Applications for this season are closed. Write to us with any questions.'],
]

export async function up({ db }: MigrateUpArgs): Promise<void> {
  for (const [from, to] of highlights)
    await db.execute(sql`UPDATE "home_highlights_locales" SET "title" = ${to} WHERE "_locale" = 'en' AND "title" = ${from}`)
  for (const [from, to] of rankings)
    await db.execute(sql`UPDATE "about_rankings_locales" SET "result" = ${to} WHERE "_locale" = 'en' AND "result" = ${from}`)
  for (const [from, to] of stats)
    await db.execute(sql`UPDATE "about_stats_locales" SET "label" = ${to} WHERE "_locale" = 'en' AND "label" = ${from}`)
  for (const [locale, from, to] of closed)
    await db.execute(sql`UPDATE "ui_text_locales" SET "join_closed" = ${to} WHERE "_locale" = ${locale} AND "join_closed" = ${from}`)
}

// wording only: nothing to restore
export async function down(_: MigrateDownArgs): Promise<void> {}
