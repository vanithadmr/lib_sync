-- ============================================
-- AI Twin Wizard - Database Schema (PostgreSQL)
-- ============================================

-- Enable UUID generation
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ----------------------------
-- Users (basic placeholder)
-- ----------------------------
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT UNIQUE NOT NULL,
  name TEXT,
  created_at TIMESTAMP DEFAULT now()
);

-- ----------------------------
-- AI Twins (Step 1 - Step 6 master record)
-- ----------------------------
CREATE TABLE IF NOT EXISTS ai_twins (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,

  -- Step 1: Basic Info
  name TEXT,
  description TEXT,

  -- Step 2: Appearance
  appearance_image_url TEXT,

  -- Step 3: Voice
  voice_id TEXT,
  voice_name TEXT,

  -- Step 5: Train AI
  training_status TEXT DEFAULT 'not_started', -- not_started, training, trained, failed
  training_data JSONB,

  -- Overall wizard status
  status TEXT DEFAULT 'draft', -- draft, in_progress, ready

  created_at TIMESTAMP DEFAULT now(),
  updated_at TIMESTAMP DEFAULT now()
);

-- ----------------------------
-- Lip Sync Jobs (Step 4)
-- ----------------------------
CREATE TABLE IF NOT EXISTS lipsync_jobs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  twin_id UUID REFERENCES ai_twins(id) ON DELETE CASCADE,

  script_text TEXT NOT NULL,
  status TEXT DEFAULT 'pending', -- pending, processing, completed, failed

  output_video_url TEXT,
  provider_job_id TEXT,
  error_message TEXT,

  created_at TIMESTAMP DEFAULT now(),
  updated_at TIMESTAMP DEFAULT now()
);

-- Index to quickly find jobs for a twin
CREATE INDEX IF NOT EXISTS idx_lipsync_jobs_twin_id ON lipsync_jobs(twin_id);

-- ----------------------------
-- Trigger to auto-update updated_at columns
-- ----------------------------
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_ai_twins_updated_at ON ai_twins;
CREATE TRIGGER trg_ai_twins_updated_at
BEFORE UPDATE ON ai_twins
FOR EACH ROW EXECUTE FUNCTION set_updated_at();

DROP TRIGGER IF EXISTS trg_lipsync_jobs_updated_at ON lipsync_jobs;
CREATE TRIGGER trg_lipsync_jobs_updated_at
BEFORE UPDATE ON lipsync_jobs
FOR EACH ROW EXECUTE FUNCTION set_updated_at();
