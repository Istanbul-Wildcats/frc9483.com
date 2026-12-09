import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

// The sponsors menu link and page heading read "Sponsorlarımız" / "Our sponsors" (they were "Sponsorlar" / "Sponsors").
// Only values still holding the old text change, so a label edited in the panel is kept.
// One statement per execute: Postgres refuses several commands in a parameterised query.
async function swap(db: MigrateUpArgs['db'], fromTr: string, toTr: string, fromEn: string, toEn: string) {
  await db.execute(sql`
    UPDATE "navigation_links_locales" l SET "label" = CASE l."_locale" WHEN 'tr' THEN ${toTr} ELSE ${toEn} END
    FROM "navigation_links" n
    WHERE l."_parent_id" = n."id" AND n."href" = '/sponsors'
      AND ((l."_locale" = 'tr' AND l."label" = ${fromTr}) OR (l."_locale" = 'en' AND l."label" = ${fromEn}))`)
  await db.execute(sql`
    UPDATE "pages_locales" pl SET "heading" = CASE pl."_locale" WHEN 'tr' THEN ${toTr} ELSE ${toEn} END
    FROM "pages" p
    WHERE pl."_parent_id" = p."id" AND p."slug" = 'sponsors'
      AND ((pl."_locale" = 'tr' AND pl."heading" = ${fromTr}) OR (pl."_locale" = 'en' AND pl."heading" = ${fromEn}))`)
  await db.execute(sql`
    UPDATE "pages_locales" pl SET "title" = CASE pl."_locale" WHEN 'tr' THEN ${toTr} ELSE ${toEn} END
    FROM "pages" p
    WHERE pl."_parent_id" = p."id" AND p."slug" = 'sponsors'
      AND ((pl."_locale" = 'tr' AND pl."title" = ${fromTr}) OR (pl."_locale" = 'en' AND pl."title" = ${fromEn}))`)
}

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await swap(db, 'Sponsorlar', 'Sponsorlarımız', 'Sponsors', 'Our sponsors')
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await swap(db, 'Sponsorlarımız', 'Sponsorlar', 'Our sponsors', 'Sponsors')
}
