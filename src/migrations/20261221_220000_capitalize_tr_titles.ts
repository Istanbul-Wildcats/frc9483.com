import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

// "Regional şampiyonu" → "Regional Şampiyonu": these fields are titles, not sentences (the seed only runs on a fresh database).
const fields = [
  ['home_highlights_locales', 'title'],
  ['about_rankings_locales', 'result'],
  ['robots_events_locales', 'result'],
]

export async function up({ db }: MigrateUpArgs): Promise<void> {
  for (const [table, column] of fields)
    await db.execute(sql`UPDATE ${sql.identifier(table)} SET ${sql.identifier(column)} = replace(replace(${sql.identifier(column)}, 'şampiyonu', 'Şampiyonu'), 'finalisti', 'Finalisti') WHERE "_locale" = 'tr'`)
}

// capitalisation only: nothing to restore
export async function down(_: MigrateDownArgs): Promise<void> {}
