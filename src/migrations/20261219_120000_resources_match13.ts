import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

// Adds Match13 to the resources page of the live site (the seed only runs on a fresh database).
// Skipped when the panel already has a Match13 link, so a hand-added one is kept.
const URL = 'https://www.match13.com/team/9483'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    INSERT INTO "resources_links" ("_order", "_parent_id", "id", "url")
    SELECT COALESCE((SELECT MAX("_order") FROM "resources_links"), 0) + 1, r."id", substr(md5(random()::text), 1, 24), ${URL}
    FROM "resources" r
    WHERE NOT EXISTS (SELECT 1 FROM "resources_links" WHERE "url" ILIKE '%match13.com%')
    ORDER BY r."id" LIMIT 1`)
  await db.execute(sql`
    INSERT INTO "resources_links_locales" ("_locale", "_parent_id", "label", "description")
    SELECT l.loc::"_locales", rl."id", 'Match13',
      CASE l.loc WHEN 'tr' THEN 'Takım performans analizi (xP, maç ve RP tahminleri).' ELSE 'Team performance analytics (xP, match and RP predictions).' END
    FROM "resources_links" rl, (VALUES ('tr'), ('en')) AS l(loc)
    WHERE rl."url" = ${URL}
      AND NOT EXISTS (SELECT 1 FROM "resources_links_locales" x WHERE x."_parent_id" = rl."id")`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`DELETE FROM "resources_links" WHERE "url" = ${URL}`)
}
