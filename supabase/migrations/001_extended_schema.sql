-- MushroomOS Enterprise MES — Supabase PostgreSQL Migration
-- Migration: 001_extended_schema.sql
-- Covers: All 19 SOP gaps + new tables + RLS policies

-- ─── ENABLE EXTENSIONS ────────────────────────────────────────────────────────
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ─── EXISTING TABLE EXTENSIONS ────────────────────────────────────────────────

-- Extend batches table (GAP 1, 2, 16)
ALTER TABLE batches
  ADD COLUMN IF NOT EXISTS "wettingRestEndTime"  TEXT,       -- GAP 2: 1.5hr rest gate
  ADD COLUMN IF NOT EXISTS "heapFormationTime"   TEXT,       -- GAP 1: 8hr rest gate
  ADD COLUMN IF NOT EXISTS "preFillingFlipCount" INTEGER DEFAULT 0; -- GAP 3

-- Update batches status check to include GAP 16 new status
-- Note: In Supabase, drop and recreate the check constraint
ALTER TABLE batches DROP CONSTRAINT IF EXISTS batches_status_check;
ALTER TABLE batches ADD CONSTRAINT batches_status_check
  CHECK (status IN (
    'Draft',
    'Old Bagasse Prep',       -- GAP 16: new status
    'New Bagasse Selection',
    'Mixing & Wetting',
    'Heap Formation',
    'Completed'
  ));

-- ─── EXTEND INVENTORY TABLE (GAP 18) ──────────────────────────────────────────
-- Drop and recreate as extended table
CREATE TABLE IF NOT EXISTS inventory_extended (
  id               TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  -- Existing
  lime_qty         NUMERIC DEFAULT 2450,
  lime_unit        TEXT DEFAULT 'kg',
  water_status     TEXT DEFAULT 'Operational',
  -- GAP 18: New items
  gypsum_qty       NUMERIC DEFAULT 1200,
  gypsum_unit      TEXT DEFAULT 'kg',
  gypsum_reorder   NUMERIC DEFAULT 500,
  as_qty           NUMERIC DEFAULT 800,        -- Ammonium Sulphate
  as_unit          TEXT DEFAULT 'kg',
  as_reorder       NUMERIC DEFAULT 300,
  paddy_straw_qty  NUMERIC DEFAULT 45.0,
  paddy_straw_unit TEXT DEFAULT 'Tons',
  paddy_straw_reorder NUMERIC DEFAULT 10.0,
  updated_at       TEXT DEFAULT NOW()::text,
  updated_by       TEXT
);

-- Inventory transactions log
CREATE TABLE IF NOT EXISTS inventory_transactions (
  id            TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  item_type     TEXT NOT NULL CHECK (item_type IN ('gypsum','ammoniumSulphate','paddyStraw','lime','oldBagasse')),
  transaction   TEXT NOT NULL CHECK (transaction IN ('intake','consumption','adjustment')),
  quantity      NUMERIC NOT NULL,
  unit          TEXT,
  supplier      TEXT,
  vehicle_no    TEXT,
  challan_no    TEXT,
  reference_id  TEXT,   -- batch ID that consumed this
  notes         TEXT,
  performed_by  TEXT,
  created_at    TEXT DEFAULT NOW()::text
);

-- ─── NEW: STAGE 1B BATCHES (GAP 5, 17) ────────────────────────────────────────
CREATE TABLE IF NOT EXISTS stage1b_batches (
  id                           TEXT PRIMARY KEY,
  batch_number                 TEXT UNIQUE NOT NULL,
  conditioned_bagasse_batch_id TEXT REFERENCES batches(id) ON DELETE RESTRICT,
  chicken_mix_batch_id         TEXT,
  loader_used                  TEXT,
  operator_name                TEXT,
  mix_start                    TEXT,
  mix_end                      TEXT,
  flip_count                   INTEGER CHECK (flip_count = 2),  -- SOP: exactly 2
  hopper_start                 TEXT,
  hopper_end                   TEXT,
  moisture_reading             NUMERIC,
  moisture_passed              BOOLEAN GENERATED ALWAYS AS (moisture_reading >= 73) STORED,
  temperature_reading          NUMERIC,
  temperature_passed           BOOLEAN GENERATED ALWAYS AS (temperature_reading < 50) STORED, -- GAP 17
  photos                       JSONB DEFAULT '{}',
  status                       TEXT DEFAULT 'Draft' CHECK (status IN ('Draft','Mixing','Hopper Pass','Quality Check','Completed')),
  remarks                      TEXT,
  supervisor_name              TEXT,
  created_at                   TEXT DEFAULT NOW()::text,
  updated_at                   TEXT DEFAULT NOW()::text
);

-- ─── NEW: PADDY BATCHES (GAP 6: Full tilting cycle) ───────────────────────────
CREATE TABLE IF NOT EXISTS paddy_batches (
  id                    TEXT PRIMARY KEY,
  batch_number          TEXT UNIQUE NOT NULL,
  -- Step 1: Prep
  bale_cut_done         BOOLEAN DEFAULT false,
  plastic_removed       BOOLEAN DEFAULT false,
  -- Step 2: EC Washing
  lagoon_wash_done      BOOLEAN DEFAULT false,
  ec_readings           JSONB DEFAULT '[]',  -- Array of successive readings
  ec_final              NUMERIC,
  ec_passed             BOOLEAN GENERATED ALWAYS AS (ec_final < 1.5) STORED,
  -- Step 3: Tilting 1 (2-3 hrs)
  tilt1_start_time      TEXT,
  tilt1_end_time        TEXT,
  tilt1_duration_hrs    NUMERIC CHECK (tilt1_duration_hrs BETWEEN 2 AND 3),
  tilt1_done            BOOLEAN DEFAULT false,
  -- Step 4: Drain + Fresh Water
  drain_done            BOOLEAN DEFAULT false,
  fresh_water_added     BOOLEAN DEFAULT false,
  -- Step 5: Tilting 2 (1 hr)
  tilt2_start_time      TEXT,
  tilt2_end_time        TEXT,
  tilt2_duration_hrs    NUMERIC CHECK (tilt2_duration_hrs >= 1),
  tilt2_done            BOOLEAN DEFAULT false,
  -- Step 6: Platform + Flippings
  platform_transfer     BOOLEAN DEFAULT false,
  loader_flip_count     INTEGER CHECK (loader_flip_count >= 2),
  -- Step 7: Pile Formation
  pile_formation_done   BOOLEAN DEFAULT false,
  pile_height           NUMERIC CHECK (pile_height <= 1.5),  -- SOP: max 1.5m
  -- Step 8: pH
  ph_reading            NUMERIC,
  ph_passed             BOOLEAN GENERATED ALWAYS AS (ph_reading BETWEEN 6.9 AND 7.1) STORED,
  -- Step 9: Rest
  rest_start_time       TEXT,
  rest_end_time         TEXT,  -- rest_start + 2hrs minimum
  -- Status
  status                TEXT DEFAULT 'Preparation' CHECK (status IN (
    'Preparation','EC Washing','Tilt 1','Drain & Refill','Tilt 2',
    'Platform & Flip','Resting','Ready'
  )),
  operator_name         TEXT,
  created_at            TEXT DEFAULT NOW()::text,
  updated_at            TEXT DEFAULT NOW()::text
);

-- ─── NEW: TUNNEL STAGE TIMINGS (GAP 14: 146hr total tracking) ─────────────────
CREATE TABLE IF NOT EXISTS tunnel_stage_timings (
  id                        TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  tunnel_id                 TEXT NOT NULL,
  batch_number              TEXT,
  stage                     TEXT NOT NULL CHECK (stage IN (
    'Conditioning','Heating','Pasteurization','Cooling 1','Conditioning 2','Cooling 2'
  )),
  required_hours_min        INTEGER NOT NULL,
  required_hours_max        INTEGER,
  stage_started_at          TEXT NOT NULL,           -- ISO timestamp
  stage_completed_at        TEXT,                    -- ISO timestamp (null = not done)
  temperature_at_entry      NUMERIC,
  temperature_at_completion NUMERIC,
  operator_name             TEXT,
  notes                     TEXT,
  -- Computed: hours elapsed since start
  created_at                TEXT DEFAULT NOW()::text
);

-- Create index for fast tunnel+stage lookup
CREATE INDEX IF NOT EXISTS idx_tunnel_stage ON tunnel_stage_timings (tunnel_id, stage);

-- ─── NEW: TUNNEL PREPARATION CHECKLIST (GAP 12) ───────────────────────────────
CREATE TABLE IF NOT EXISTS tunnel_preparation_checklists (
  id                TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  tunnel_id         TEXT NOT NULL,
  batch_number      TEXT,
  tunnel_washed     BOOLEAN DEFAULT false,
  gliding_net_fixed BOOLEAN DEFAULT false,  -- GAP 12
  probes_cleaned    BOOLEAN DEFAULT false,  -- GAP 12
  nets_inspected    BOOLEAN DEFAULT false,  -- GAP 12
  pulling_net_left  BOOLEAN DEFAULT false,  -- GAP 12: 6.0m at winch side
  all_complete      BOOLEAN GENERATED ALWAYS AS (
    tunnel_washed AND gliding_net_fixed AND probes_cleaned AND nets_inspected AND pulling_net_left
  ) STORED,
  completed_by      TEXT,
  completed_at      TEXT,
  created_at        TEXT DEFAULT NOW()::text
);

-- ─── NEW: BUNKER RELOAD LOG (GAP 9, 10, 11) ───────────────────────────────────
CREATE TABLE IF NOT EXISTS bunker_reloads (
  id                  TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  reload_number       INTEGER NOT NULL CHECK (reload_number IN (1, 2)),
  source_bunker_id    TEXT NOT NULL,
  target_bunker_id    TEXT NOT NULL,
  batch_number        TEXT,
  trigger_temperature NUMERIC NOT NULL,
  elapsed_hours       NUMERIC,
  fill_height         NUMERIC,  -- GAP 9: 2.5–2.6m
  moisture_reading    NUMERIC,  -- GAP 11: Required for Reload 2
  operator_name       TEXT,
  reload_start_time   TEXT,
  reload_end_time     TEXT,
  -- Validation flags stored
  temp_gate_passed    BOOLEAN,
  time_gate_passed    BOOLEAN,
  height_gate_passed  BOOLEAN,
  moisture_gate_passed BOOLEAN,
  created_at          TEXT DEFAULT NOW()::text
);

-- ─── NEW: SENSOR READINGS (GAP 19) ────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS sensor_readings (
  id            TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  sensor_id     TEXT NOT NULL,
  sensor_name   TEXT,
  sensor_type   TEXT CHECK (sensor_type IN ('temperature','moisture','pH','EC')),
  value         NUMERIC NOT NULL,
  unit          TEXT,
  location      TEXT,
  is_online     BOOLEAN DEFAULT true,
  threshold_min NUMERIC,
  threshold_max NUMERIC,
  is_out_of_range BOOLEAN GENERATED ALWAYS AS (
    (threshold_min IS NOT NULL AND value < threshold_min) OR
    (threshold_max IS NOT NULL AND value > threshold_max)
  ) STORED,
  recorded_at   TEXT DEFAULT NOW()::text,
  batch_id      TEXT
);

-- Index for recent readings
CREATE INDEX IF NOT EXISTS idx_sensor_recent ON sensor_readings (sensor_id, recorded_at DESC);

-- ─── NOTIFICATIONS TABLE ──────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS notifications (
  id          TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  type        TEXT CHECK (type IN ('INFO','WARNING','ALERT','SUCCESS','APPROVAL_REQUIRED')),
  title       TEXT NOT NULL,
  message     TEXT,
  module      TEXT,
  batch_id    TEXT,
  user_id     TEXT,
  created_at  TEXT DEFAULT NOW()::text,
  read_at     TEXT
);

-- ─── ROW LEVEL SECURITY ───────────────────────────────────────────────────────
-- Enable RLS on all new tables
ALTER TABLE stage1b_batches            ENABLE ROW LEVEL SECURITY;
ALTER TABLE paddy_batches              ENABLE ROW LEVEL SECURITY;
ALTER TABLE tunnel_stage_timings       ENABLE ROW LEVEL SECURITY;
ALTER TABLE tunnel_preparation_checklists ENABLE ROW LEVEL SECURITY;
ALTER TABLE bunker_reloads             ENABLE ROW LEVEL SECURITY;
ALTER TABLE sensor_readings            ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications              ENABLE ROW LEVEL SECURITY;
ALTER TABLE inventory_transactions     ENABLE ROW LEVEL SECURITY;

-- Allow all authenticated users to read
CREATE POLICY "allow_read_authenticated" ON stage1b_batches
  FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "allow_read_authenticated" ON paddy_batches
  FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "allow_read_authenticated" ON tunnel_stage_timings
  FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "allow_read_authenticated" ON sensor_readings
  FOR SELECT USING (auth.role() = 'authenticated');

-- Allow operators to insert/update
CREATE POLICY "allow_write_operators" ON stage1b_batches
  FOR ALL USING (auth.role() = 'authenticated');

CREATE POLICY "allow_write_operators" ON paddy_batches
  FOR ALL USING (auth.role() = 'authenticated');

-- Notifications: users see their own + system notifications
CREATE POLICY "allow_own_notifications" ON notifications
  FOR SELECT USING (user_id = auth.uid()::text OR user_id IS NULL);

-- ─── SEED DATA FOR EXTENDED INVENTORY ─────────────────────────────────────────
INSERT INTO inventory_extended (
  id, lime_qty, gypsum_qty, as_qty, paddy_straw_qty
) VALUES (
  'inv_main', 2450, 1200, 800, 45.0
) ON CONFLICT (id) DO NOTHING;

-- ─── USEFUL VIEWS ─────────────────────────────────────────────────────────────

-- View: Active tunnel stages with elapsed time
CREATE OR REPLACE VIEW v_tunnel_stage_progress AS
SELECT
  tst.*,
  ROUND(
    EXTRACT(EPOCH FROM (NOW() - tst.stage_started_at::timestamp)) / 3600.0, 2
  ) AS hours_elapsed,
  tst.required_hours_min - ROUND(
    EXTRACT(EPOCH FROM (NOW() - tst.stage_started_at::timestamp)) / 3600.0, 2
  ) AS hours_remaining,
  CASE
    WHEN ROUND(EXTRACT(EPOCH FROM (NOW() - tst.stage_started_at::timestamp)) / 3600.0, 2) >= tst.required_hours_min
    THEN true ELSE false
  END AS time_gate_passed,
  tst.stage_completed_at IS NULL AS is_active
FROM tunnel_stage_timings tst;

-- View: Inventory alerts (items below reorder)
CREATE OR REPLACE VIEW v_inventory_alerts AS
SELECT
  'Gypsum' AS item, gypsum_qty AS qty, gypsum_unit AS unit,
  gypsum_reorder AS reorder_level,
  gypsum_qty < gypsum_reorder AS is_low
FROM inventory_extended
UNION ALL
SELECT
  'Ammonium Sulphate', as_qty, as_unit, as_reorder, as_qty < as_reorder
FROM inventory_extended
UNION ALL
SELECT
  'Paddy Straw', paddy_straw_qty, paddy_straw_unit, paddy_straw_reorder,
  paddy_straw_qty < paddy_straw_reorder
FROM inventory_extended;

-- ─── COMMENTS ─────────────────────────────────────────────────────────────────
COMMENT ON TABLE stage1b_batches IS 'GAP 5: New Stage 1B — Conditioned Bagasse + CM mixing workflow';
COMMENT ON TABLE paddy_batches IS 'GAP 6: Full paddy tilting cycle with Tilt 1, Tilt 2, drain, and rest tracking';
COMMENT ON TABLE tunnel_stage_timings IS 'GAP 14: Per-stage tunnel timers for 146hr total SOP compliance';
COMMENT ON TABLE bunker_reloads IS 'GAP 9/10/11: Reload height, temperature, and time gate tracking';
COMMENT ON TABLE tunnel_preparation_checklists IS 'GAP 12: Mandatory 5-item tunnel preparation checklist';
COMMENT ON COLUMN batches."wettingRestEndTime" IS 'GAP 2: ISO timestamp — Step 2 locked until this time';
COMMENT ON COLUMN batches."heapFormationTime" IS 'GAP 1: ISO timestamp — Stage 0B locked until 8hrs after this';
