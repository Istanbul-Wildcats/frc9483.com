import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

// Adds Match13 to the footer of the live site (the seed only runs on a fresh database).
// Skipped when the panel already has a Match13 link there, so a hand-added one is kept.
const URL = 'https://www.match13.com/team/9483'
// the build runs migrations in parallel: a fixed id makes the second insert a no-op
const ID = 'footer-match13'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    INSERT INTO "site_settings_socials" ("_order", "_parent_id", "id", "label", "url")
    SELECT COALESCE((SELECT MAX("_order") FROM "site_settings_socials"), 0) + 1, s."id", ${ID}, 'Match13', ${URL}
    FROM "site_settings" s
    WHERE NOT EXISTS (SELECT 1 FROM "site_settings_socials" WHERE "url" ILIKE '%match13.com%')
    ORDER BY s."id" LIMIT 1
    ON CONFLICT ("id") DO NOTHING`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`DELETE FROM "site_settings_socials" WHERE "url" = ${URL}`)
}
