import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

// Playoff matches under each season-table event (robots.events.playoffs) and the three UI-text keys
// the table shows them with ('playoffs', 'won', 'lost').
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS "robots_events_playoffs" (
    	"_order" integer NOT NULL,
    	"_parent_id" varchar NOT NULL,
    	"id" varchar PRIMARY KEY NOT NULL,
    	"opponents" varchar NOT NULL,
    	"score_us" numeric NOT NULL,
    	"score_them" numeric NOT NULL
    );
    CREATE TABLE IF NOT EXISTS "robots_events_playoffs_locales" (
    	"round" varchar NOT NULL,
    	"id" serial PRIMARY KEY NOT NULL,
    	"_locale" "_locales" NOT NULL,
    	"_parent_id" varchar NOT NULL
    );
    DO $$ BEGIN
     ALTER TABLE "robots_events_playoffs" ADD CONSTRAINT "robots_events_playoffs_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."robots_events"("id") ON DELETE cascade ON UPDATE no action;
    EXCEPTION WHEN duplicate_object THEN null; END $$;
    DO $$ BEGIN
     ALTER TABLE "robots_events_playoffs_locales" ADD CONSTRAINT "robots_events_playoffs_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."robots_events_playoffs"("id") ON DELETE cascade ON UPDATE no action;
    EXCEPTION WHEN duplicate_object THEN null; END $$;
    CREATE INDEX IF NOT EXISTS "robots_events_playoffs_order_idx" ON "robots_events_playoffs" USING btree ("_order");
    CREATE INDEX IF NOT EXISTS "robots_events_playoffs_parent_id_idx" ON "robots_events_playoffs" USING btree ("_parent_id");
    CREATE UNIQUE INDEX IF NOT EXISTS "robots_events_playoffs_locales_locale_parent_id_unique" ON "robots_events_playoffs_locales" USING btree ("_locale","_parent_id");
    CREATE INDEX IF NOT EXISTS "robots_events_playoffs_locales_parent_id_idx" ON "robots_events_playoffs_locales" USING btree ("_parent_id");
    ALTER TABLE "ui_text_locales" ADD COLUMN IF NOT EXISTS "playoffs" varchar;
    ALTER TABLE "ui_text_locales" ADD COLUMN IF NOT EXISTS "won" varchar;
    ALTER TABLE "ui_text_locales" ADD COLUMN IF NOT EXISTS "lost" varchar;`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "ui_text_locales" DROP COLUMN IF EXISTS "playoffs";
    ALTER TABLE "ui_text_locales" DROP COLUMN IF EXISTS "won";
    ALTER TABLE "ui_text_locales" DROP COLUMN IF EXISTS "lost";
    DROP TABLE IF EXISTS "robots_events_playoffs_locales" CASCADE;
    DROP TABLE IF EXISTS "robots_events_playoffs" CASCADE;`)
}
