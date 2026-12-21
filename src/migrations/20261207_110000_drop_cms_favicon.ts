import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

// Favicons now ship as files (src/app/icon.svg, favicon.ico, apple-icon.png), so Site Settings no longer holds them.
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "site_settings" DROP COLUMN IF EXISTS "favicon_id";
   ALTER TABLE "site_settings" DROP COLUMN IF EXISTS "favicon_light_id";`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "site_settings" ADD COLUMN IF NOT EXISTS "favicon_id" integer;
   ALTER TABLE "site_settings" ADD COLUMN IF NOT EXISTS "favicon_light_id" integer;
   ALTER TABLE "site_settings" ADD CONSTRAINT "site_settings_favicon_id_media_id_fk" FOREIGN KEY ("favicon_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
   ALTER TABLE "site_settings" ADD CONSTRAINT "site_settings_favicon_light_id_media_id_fk" FOREIGN KEY ("favicon_light_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
   CREATE INDEX IF NOT EXISTS "site_settings_favicon_idx" ON "site_settings" USING btree ("favicon_id");
   CREATE INDEX IF NOT EXISTS "site_settings_favicon_light_idx" ON "site_settings" USING btree ("favicon_light_id");`)
}
