-- ═══════════════════════════════════════════════════════════════════════════
-- Physics Academy — BARC Physics 2027 (OCES/DGFS) Test Series Schema
-- Stores each of the 10 test series independently with separated answer keys.
-- Run in Supabase SQL Editor when your active project is connected.
-- ═══════════════════════════════════════════════════════════════════════════

CREATE TABLE IF NOT EXISTS public.barc_ts_2027_tests (
  slot_id           TEXT PRIMARY KEY,              -- e.g. barc-physics-2027__test-01
  test_number       INTEGER UNIQUE NOT NULL CHECK (test_number BETWEEN 1 AND 10),
  title             TEXT NOT NULL,
  total_questions   INTEGER NOT NULL DEFAULT 100,
  max_marks         INTEGER NOT NULL DEFAULT 300,
  duration_minutes  INTEGER NOT NULL DEFAULT 120,
  positive_marks    INTEGER NOT NULL DEFAULT 3,
  negative_marks    INTEGER NOT NULL DEFAULT 1,
  level             TEXT NOT NULL DEFAULT 'M.Sc. Physics',
  status            TEXT NOT NULL DEFAULT 'coming_soon' CHECK (status IN ('coming_soon', 'draft', 'published')),
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Candidate-facing questions (NO correct_option or solution exposed publicly)
CREATE TABLE IF NOT EXISTS public.barc_ts_2027_questions (
  id                BIGSERIAL PRIMARY KEY,
  slot_id           TEXT NOT NULL REFERENCES public.barc_ts_2027_tests(slot_id) ON DELETE CASCADE,
  question_number   INTEGER NOT NULL CHECK (question_number BETWEEN 1 AND 100),
  subject           TEXT NOT NULL DEFAULT 'Physics',
  question_text     TEXT NOT NULL,
  option_a          TEXT NOT NULL,
  option_b          TEXT NOT NULL,
  option_c          TEXT NOT NULL,
  option_d          TEXT NOT NULL,
  marks             INTEGER NOT NULL DEFAULT 3,
  negative_marks    INTEGER NOT NULL DEFAULT 1,
  UNIQUE (slot_id, question_number)
);

-- Separated server-only answer keys & optional detailed solutions
CREATE TABLE IF NOT EXISTS public.barc_ts_2027_answer_keys (
  slot_id           TEXT NOT NULL,
  question_number   INTEGER NOT NULL,
  correct_option    TEXT NOT NULL CHECK (correct_option IN ('A', 'B', 'C', 'D')),
  solution          TEXT,
  PRIMARY KEY (slot_id, question_number),
  FOREIGN KEY (slot_id, question_number) REFERENCES public.barc_ts_2027_questions(slot_id, question_number) ON DELETE CASCADE
);

ALTER TABLE public.barc_ts_2027_tests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.barc_ts_2027_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.barc_ts_2027_answer_keys ENABLE ROW LEVEL SECURITY;

-- Public can read test metadata only; questions & answer keys are served via backend APIs
CREATE POLICY "Public read BARC test metadata"
  ON public.barc_ts_2027_tests FOR SELECT USING (true);

-- Seed 10 test slots (01–03 live, 04–10 coming soon until manually uploaded)
INSERT INTO public.barc_ts_2027_tests (slot_id, test_number, title, status) VALUES
  ('barc-physics-2027__test-01', 1,  'BARC Physics 2027 – Test Series 01', 'published'),
  ('barc-physics-2027__test-02', 2,  'BARC Physics 2027 – Test Series 02', 'published'),
  ('barc-physics-2027__test-03', 3,  'BARC Physics 2027 – Test Series 03', 'published'),
  ('barc-physics-2027__test-04', 4,  'BARC Physics 2027 – Test Series 04', 'coming_soon'),
  ('barc-physics-2027__test-05', 5,  'BARC Physics 2027 – Test Series 05', 'coming_soon'),
  ('barc-physics-2027__test-06', 6,  'BARC Physics 2027 – Test Series 06', 'coming_soon'),
  ('barc-physics-2027__test-07', 7,  'BARC Physics 2027 – Test Series 07', 'coming_soon'),
  ('barc-physics-2027__test-08', 8,  'BARC Physics 2027 – Test Series 08', 'coming_soon'),
  ('barc-physics-2027__test-09', 9,  'BARC Physics 2027 – Test Series 09', 'coming_soon'),
  ('barc-physics-2027__test-10', 10, 'BARC Physics 2027 – Test Series 10', 'coming_soon')
ON CONFLICT (slot_id) DO NOTHING;
