import * as migration_20261121_212104_baseline from './20261121_212104_baseline';
import * as migration_20261122_151926_add_cad_image from './20261122_151926_add_cad_image';
import * as migration_20261122_201022_add_off_season from './20261122_201022_add_off_season';
import * as migration_20261122_204500_add_offseason_ui_text from './20261122_204500_add_offseason_ui_text';
import * as migration_20261122_155900_add_chief_delphi from './20261122_155900_add_chief_delphi';
import * as migration_20261122_161200_backfill_drift from './20261122_161200_backfill_drift';
import * as migration_20261122_230000_panel_controls from './20261122_230000_panel_controls';
import * as migration_20261122_233000_robots_title from './20261122_233000_robots_title';
import * as migration_20261207_110000_drop_cms_favicon from './20261207_110000_drop_cms_favicon';
import * as migration_20261207_140000_awards_season_photos from './20261207_140000_awards_season_photos';
import * as migration_20261208_233000_event_playoffs from './20261208_233000_event_playoffs';
import * as migration_20261209_220000_sponsors_labels from './20261209_220000_sponsors_labels';
import * as migration_20261219_120000_resources_match13 from './20261219_120000_resources_match13';
import * as migration_20261221_120000_award_and_join_texts from './20261221_120000_award_and_join_texts';
import * as migration_20261221_220000_capitalize_tr_titles from './20261221_220000_capitalize_tr_titles';
import * as migration_20261221_230000_footer_match13 from './20261221_230000_footer_match13';

export const migrations = [
  {
    up: migration_20261121_212104_baseline.up,
    down: migration_20261121_212104_baseline.down,
    name: '20261121_212104_baseline',
  },
  {
    up: migration_20261122_151926_add_cad_image.up,
    down: migration_20261122_151926_add_cad_image.down,
    name: '20261122_151926_add_cad_image'
  },
  {
    up: migration_20261122_155900_add_chief_delphi.up,
    down: migration_20261122_155900_add_chief_delphi.down,
    name: '20261122_155900_add_chief_delphi'
  },
  {
    up: migration_20261122_161200_backfill_drift.up,
    down: migration_20261122_161200_backfill_drift.down,
    name: '20261122_161200_backfill_drift'
  },
  {
    up: migration_20261122_201022_add_off_season.up,
    down: migration_20261122_201022_add_off_season.down,
    name: '20261122_201022_add_off_season'
  },
  {
    up: migration_20261122_204500_add_offseason_ui_text.up,
    down: migration_20261122_204500_add_offseason_ui_text.down,
    name: '20261122_204500_add_offseason_ui_text'
  },
  {
    up: migration_20261122_230000_panel_controls.up,
    down: migration_20261122_230000_panel_controls.down,
    name: '20261122_230000_panel_controls'
  },
  {
    up: migration_20261122_233000_robots_title.up,
    down: migration_20261122_233000_robots_title.down,
    name: '20261122_233000_robots_title'
  },
  {
    up: migration_20261207_110000_drop_cms_favicon.up,
    down: migration_20261207_110000_drop_cms_favicon.down,
    name: '20261207_110000_drop_cms_favicon'
  },
  {
    up: migration_20261207_140000_awards_season_photos.up,
    down: migration_20261207_140000_awards_season_photos.down,
    name: '20261207_140000_awards_season_photos'
  },
  {
    up: migration_20261208_233000_event_playoffs.up,
    down: migration_20261208_233000_event_playoffs.down,
    name: '20261208_233000_event_playoffs'
  },
  {
    up: migration_20261209_220000_sponsors_labels.up,
    down: migration_20261209_220000_sponsors_labels.down,
    name: '20261209_220000_sponsors_labels'
  },
  {
    up: migration_20261219_120000_resources_match13.up,
    down: migration_20261219_120000_resources_match13.down,
    name: '20261219_120000_resources_match13'
  },
  {
    up: migration_20261221_120000_award_and_join_texts.up,
    down: migration_20261221_120000_award_and_join_texts.down,
    name: '20261221_120000_award_and_join_texts',
  },
  {
    up: migration_20261221_220000_capitalize_tr_titles.up,
    down: migration_20261221_220000_capitalize_tr_titles.down,
    name: '20261221_220000_capitalize_tr_titles',
  },
  {
    up: migration_20261221_230000_footer_match13.up,
    down: migration_20261221_230000_footer_match13.down,
    name: '20261221_230000_footer_match13',
  },
];
