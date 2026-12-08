import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

// The season photos on the awards page are edited on the awards page itself (Sayfalar → Ödüller →
// Sezon fotoğrafları) instead of on each robot: copy robots.season_photo_id over, then drop it.
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TABLE IF NOT EXISTS "pages_season_photos" (
   	"_order" integer NOT NULL,
   	"_parent_id" integer NOT NULL,
   	"id" varchar PRIMARY KEY NOT NULL,
   	"season" numeric NOT NULL,
   	"image_id" integer NOT NULL
   );
   DO $$ BEGIN
    ALTER TABLE "pages_season_photos" ADD CONSTRAINT "pages_season_photos_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
   EXCEPTION WHEN duplicate_object THEN null; END $$;
   DO $$ BEGIN
    ALTER TABLE "pages_season_photos" ADD CONSTRAINT "pages_season_photos_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
   EXCEPTION WHEN duplicate_object THEN null; END $$;
   CREATE INDEX IF NOT EXISTS "pages_season_photos_order_idx" ON "pages_season_photos" USING btree ("_order");
   CREATE INDEX IF NOT EXISTS "pages_season_photos_parent_id_idx" ON "pages_season_photos" USING btree ("_parent_id");
   CREATE INDEX IF NOT EXISTS "pages_season_photos_image_idx" ON "pages_season_photos" USING btree ("image_id");
   INSERT INTO "pages_season_photos" ("_order", "_parent_id", "id", "season", "image_id")
    SELECT row_number() OVER (ORDER BY r."season" DESC), p."id", md5(random()::text || r."id")::varchar(24), r."season", r."season_photo_id"
    FROM "robots" r CROSS JOIN "pages" p
    WHERE p."slug" = 'awards' AND r."season_photo_id" IS NOT NULL
      AND NOT EXISTS (SELECT 1 FROM "pages_season_photos" x WHERE x."_parent_id" = p."id" AND x."season" = r."season");
   ALTER TABLE "robots" DROP CONSTRAINT IF EXISTS "robots_season_photo_id_media_id_fk";
   DROP INDEX IF EXISTS "robots_season_photo_idx";
   ALTER TABLE "robots" DROP COLUMN IF EXISTS "season_photo_id";`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "robots" ADD COLUMN IF NOT EXISTS "season_photo_id" integer;
   DO $$ BEGIN
    ALTER TABLE "robots" ADD CONSTRAINT "robots_season_photo_id_media_id_fk" FOREIGN KEY ("season_photo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
   EXCEPTION WHEN duplicate_object THEN null; END $$;
   CREATE INDEX IF NOT EXISTS "robots_season_photo_idx" ON "robots" USING btree ("season_photo_id");
   UPDATE "robots" r SET "season_photo_id" = x."image_id"
    FROM "pages_season_photos" x JOIN "pages" p ON p."id" = x."_parent_id"
    WHERE p."slug" = 'awards' AND x."season" = r."season";
   DROP TABLE IF EXISTS "pages_season_photos" CASCADE;`)
}
