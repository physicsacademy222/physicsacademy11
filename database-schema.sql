# Physics Academy — Database Schema (Supabase / PostgreSQL)
# Run these SQL queries in Supabase SQL Editor to set up the database

-- ══════════════════════════════════════════
-- Enable necessary extensions
-- ══════════════════════════════════════════
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm"; -- for full-text search

-- ══════════════════════════════════════════
-- USER PROFILES
-- ══════════════════════════════════════════
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT,
  email TEXT UNIQUE,
  role TEXT DEFAULT 'student' CHECK (role IN ('student', 'admin', 'instructor')),
  exam_preference TEXT,
  avatar_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- RLS: Students can only read their own profile
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own profile" ON profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Admins can view all profiles" ON profiles FOR ALL USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
);

-- ══════════════════════════════════════════
-- EXAMINATIONS
-- ══════════════════════════════════════════
CREATE TABLE examinations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  code TEXT UNIQUE NOT NULL, -- e.g., 'CSIR-NET', 'GATE-PH'
  name TEXT NOT NULL,
  full_name TEXT,
  description TEXT,
  conducting_body TEXT,
  official_website TEXT,
  color_primary TEXT,
  color_secondary TEXT,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ══════════════════════════════════════════
-- SUBJECTS
-- ══════════════════════════════════════════
CREATE TABLE subjects (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  description TEXT,
  icon TEXT,
  color TEXT,
  sort_order INTEGER DEFAULT 0,
  is_active BOOLEAN DEFAULT TRUE
);

-- ══════════════════════════════════════════
-- CHAPTERS
-- ══════════════════════════════════════════
CREATE TABLE chapters (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  subject_id UUID REFERENCES subjects(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  sort_order INTEGER DEFAULT 0,
  is_active BOOLEAN DEFAULT TRUE
);

-- ══════════════════════════════════════════
-- QUESTIONS
-- ══════════════════════════════════════════
CREATE TABLE questions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  examination_id UUID REFERENCES examinations(id),
  subject_id UUID REFERENCES subjects(id),
  chapter_id UUID REFERENCES chapters(id),
  year INTEGER,
  question_type TEXT CHECK (question_type IN ('MCQ', 'MSQ', 'NAT')),
  question_text TEXT NOT NULL,
  option_a TEXT,
  option_b TEXT,
  option_c TEXT,
  option_d TEXT,
  correct_answer TEXT, -- 'A', 'B', 'C', 'D', or numeric for NAT
  solution_text TEXT,
  formulas_used TEXT,
  difficulty TEXT CHECK (difficulty IN ('Easy', 'Medium', 'Hard')),
  marks DECIMAL(5,2) DEFAULT 2,
  negative_marks DECIMAL(5,2) DEFAULT 0,
  source_type TEXT CHECK (source_type IN ('verified_pyq', 'memory_based', 'original', 'practice')),
  diagram_url TEXT,
  is_active BOOLEAN DEFAULT TRUE,
  created_by UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Students can only read active questions
ALTER TABLE questions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Students can view active questions" ON questions FOR SELECT USING (is_active = TRUE);
CREATE POLICY "Admins can manage questions" ON questions FOR ALL USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
);

-- Full-text search index
CREATE INDEX questions_search_idx ON questions USING gin(to_tsvector('english', question_text));

-- ══════════════════════════════════════════
-- PDF BOOKS
-- ══════════════════════════════════════════
CREATE TABLE pdf_books (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  description TEXT,
  examination_id UUID REFERENCES examinations(id),
  subject_id UUID REFERENCES subjects(id),
  book_type TEXT, -- 'theory', 'formula', 'notes', 'revision', 'numerical', 'pyq', 'practice'
  access_type TEXT DEFAULT 'free' CHECK (access_type IN ('free', 'premium')),
  cover_url TEXT,
  pdf_url TEXT,
  pdf_storage_path TEXT,
  page_count INTEGER,
  is_published BOOLEAN DEFAULT FALSE,
  created_by UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE pdf_books ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can view free published books" ON pdf_books FOR SELECT USING (
  is_published = TRUE AND (access_type = 'free' OR EXISTS (
    SELECT 1 FROM subscriptions WHERE user_id = auth.uid() AND is_active = TRUE
  ))
);
CREATE POLICY "Admins can manage books" ON pdf_books FOR ALL USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
);

-- ══════════════════════════════════════════
-- TEST SERIES
-- ══════════════════════════════════════════
CREATE TABLE test_series (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  description TEXT,
  examination_id UUID REFERENCES examinations(id),
  subject_id UUID REFERENCES subjects(id),
  series_type TEXT, -- 'chapter', 'topic', 'subject', 'full-syllabus', 'pyq'
  total_questions INTEGER,
  total_marks DECIMAL(8,2),
  duration_minutes INTEGER,
  difficulty TEXT,
  access_type TEXT DEFAULT 'free' CHECK (access_type IN ('free', 'premium')),
  is_published BOOLEAN DEFAULT FALSE,
  created_by UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ══════════════════════════════════════════
-- TEST QUESTIONS (junction)
-- ══════════════════════════════════════════
CREATE TABLE test_questions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  test_series_id UUID REFERENCES test_series(id) ON DELETE CASCADE,
  question_id UUID REFERENCES questions(id) ON DELETE CASCADE,
  sort_order INTEGER DEFAULT 0
);

-- ══════════════════════════════════════════
-- EXAM ATTEMPTS
-- ══════════════════════════════════════════
CREATE TABLE exam_attempts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  test_series_id UUID REFERENCES test_series(id),
  started_at TIMESTAMPTZ DEFAULT NOW(),
  submitted_at TIMESTAMPTZ,
  total_attempted INTEGER DEFAULT 0,
  total_correct INTEGER DEFAULT 0,
  total_incorrect INTEGER DEFAULT 0,
  marks_obtained DECIMAL(8,2) DEFAULT 0,
  time_taken_seconds INTEGER,
  -- Server-side score validation
  score_validated BOOLEAN DEFAULT FALSE
);

-- Only the user can see their own attempts
ALTER TABLE exam_attempts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own attempts" ON exam_attempts FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own attempts" ON exam_attempts FOR INSERT WITH CHECK (auth.uid() = user_id);

-- ══════════════════════════════════════════
-- SUBSCRIPTIONS
-- ══════════════════════════════════════════
CREATE TABLE subscriptions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  plan_type TEXT, -- 'premium', 'exam-prep', 'all-exams'
  examination_id UUID REFERENCES examinations(id), -- NULL for all-exams
  amount_paid DECIMAL(10,2),
  currency TEXT DEFAULT 'INR',
  razorpay_order_id TEXT,
  razorpay_payment_id TEXT,
  started_at TIMESTAMPTZ DEFAULT NOW(),
  expires_at TIMESTAMPTZ,
  is_active BOOLEAN DEFAULT TRUE
);

-- ══════════════════════════════════════════
-- BOOKMARKS
-- ══════════════════════════════════════════
CREATE TABLE bookmarks (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  question_id UUID REFERENCES questions(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, question_id)
);

ALTER TABLE bookmarks ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can manage own bookmarks" ON bookmarks FOR ALL USING (auth.uid() = user_id);

-- ══════════════════════════════════════════
-- NOTIFICATIONS
-- ══════════════════════════════════════════
CREATE TABLE notifications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  content TEXT,
  examination_id UUID REFERENCES examinations(id),
  notification_type TEXT, -- 'exam_date', 'result', 'admit_card', 'general'
  source_url TEXT, -- official source URL
  is_published BOOLEAN DEFAULT FALSE,
  published_at TIMESTAMPTZ,
  created_by UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Public can read published notifications
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can view published notifications" ON notifications FOR SELECT USING (is_published = TRUE);
CREATE POLICY "Admins can manage notifications" ON notifications FOR ALL USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
);

-- ══════════════════════════════════════════
-- SEED: Insert default examinations
-- ══════════════════════════════════════════
INSERT INTO examinations (code, name, full_name, conducting_body, official_website, color_primary, color_secondary) VALUES
  ('CSIR-NET', 'CSIR NET Physics', 'Joint CSIR-UGC National Eligibility Test for Physical Sciences', 'CSIR / NTA', 'csirnet.nta.ac.in', '#2563EB', '#7C3AED'),
  ('TIFR', 'TIFR Physics', 'TIFR Graduate School Admissions in Physics', 'TIFR Mumbai', 'univ.tifr.res.in', '#10B981', '#06B6D4'),
  ('JEST', 'JEST Physics', 'Joint Entrance Screening Test for Physics', 'JEST Committee', 'jest.org.in', '#7C3AED', '#EC4899'),
  ('GATE-PH', 'GATE Physics', 'Graduate Aptitude Test in Engineering – Physics', 'IITs / IISc', 'gate.iitb.ac.in', '#F97316', '#FBBF24'),
  ('IIT-JAM', 'IIT JAM Physics', 'Joint Admission Test for MSc in Physics', 'IITs', 'jam.iitd.ac.in', '#0EA5E9', '#06B6D4'),
  ('BARC', 'BARC Physics', 'BARC Scientific Officer Examination in Physics', 'BARC Mumbai', 'barc.gov.in', '#EF4444', '#F97316'),
  ('CUET-PG', 'CUET PG Physics', 'Common University Entrance Test PG in Physics', 'NTA', 'cuet.nta.nic.in', '#0D9488', '#10B981'),
  ('SET', 'SET Physics', 'State Eligibility Test for Lectureship in Physics', 'State Agencies', '#', '#4F46E5', '#7C3AED');

-- ══════════════════════════════════════════
-- TEST SERIES 2026-2027 PACKAGES & SLOTS EXTENSION
-- ══════════════════════════════════════════
CREATE TABLE IF NOT EXISTS test_series_packages (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  slug TEXT UNIQUE NOT NULL,
  title TEXT NOT NULL,
  examination_name TEXT NOT NULL,
  subject_name TEXT NOT NULL,
  session_label TEXT NOT NULL,
  total_tests INTEGER NOT NULL CHECK (total_tests > 0),
  price_inr DECIMAL(10,2) NOT NULL DEFAULT 99.00,
  test_pattern TEXT NOT NULL,
  difficulty_label TEXT DEFAULT 'Examination-oriented',
  mode TEXT DEFAULT 'Online CBT',
  question_types TEXT DEFAULT 'MCQ',
  coverage_summary TEXT,
  validity_rule TEXT DEFAULT 'Until the corresponding examination, subject to administrator configuration',
  theme_key TEXT NOT NULL,
  syllabus_json JSONB DEFAULT '[]'::jsonb,
  features_json JSONB DEFAULT '[]'::jsonb,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS test_series_slots (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  package_id UUID NOT NULL REFERENCES test_series_packages(id) ON DELETE CASCADE,
  slot_number INTEGER NOT NULL CHECK (slot_number > 0),
  title TEXT NOT NULL,
  test_category TEXT DEFAULT 'topic' CHECK (test_category IN ('topic', 'unit', 'mixed', 'half', 'full')),
  sections_json JSONB DEFAULT '[{"name":"Physics","questionCount":0,"positiveMarks":4,"negativeMarks":1}]'::jsonb,
  duration_minutes INTEGER DEFAULT 90,
  max_marks DECIMAL(8,2) DEFAULT 0,
  positive_marks DECIMAL(6,2) DEFAULT 4.00,
  negative_marks DECIMAL(6,2) DEFAULT 1.00,
  difficulty TEXT DEFAULT 'Examination-oriented' CHECK (difficulty IN ('Foundation', 'Moderate', 'Examination-oriented', 'Conceptual & Advanced')),
  attempt_limit INTEGER DEFAULT 3,
  status TEXT DEFAULT 'coming_soon' CHECK (status IN ('coming_soon', 'scheduled', 'draft', 'published')),
  scheduled_at TIMESTAMPTZ,
  instructions_md TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(package_id, slot_number)
);

CREATE TABLE IF NOT EXISTS test_series_questions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  slot_id UUID NOT NULL REFERENCES test_series_slots(id) ON DELETE CASCADE,
  question_number INTEGER NOT NULL,
  section_name TEXT DEFAULT 'Physics',
  subject_name TEXT NOT NULL,
  topic_name TEXT NOT NULL,
  question_type TEXT NOT NULL CHECK (question_type IN ('MCQ', 'MSQ', 'NAT')),
  difficulty TEXT DEFAULT 'Moderate',
  marks_positive DECIMAL(6,2) NOT NULL DEFAULT 4.00,
  marks_negative DECIMAL(6,2) NOT NULL DEFAULT 1.00,
  statement_md TEXT NOT NULL,
  question_image_url TEXT,
  options_json JSONB DEFAULT '[]'::jsonb,
  input_unit_label TEXT,
  sort_order INTEGER DEFAULT 0,
  is_published BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(slot_id, question_number)
);

-- Answer keys & detailed mathematical solutions isolated behind strict RLS until submission
CREATE TABLE IF NOT EXISTS test_series_question_keys (
  question_id UUID PRIMARY KEY REFERENCES test_series_questions(id) ON DELETE CASCADE,
  slot_id UUID NOT NULL REFERENCES test_series_slots(id) ON DELETE CASCADE,
  correct_option_index INTEGER,
  correct_option_indices INTEGER[],
  correct_nat_value DECIMAL(14,6),
  nat_tolerance DECIMAL(10,6) DEFAULT 0.01,
  nat_range_min DECIMAL(14,6),
  nat_range_max DECIMAL(14,6),
  conceptual_explanation_md TEXT,
  relevant_formulas_md TEXT,
  stepwise_solution_md TEXT,
  solution_diagram_url TEXT,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS payment_orders (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  package_id UUID NOT NULL REFERENCES test_series_packages(id) ON DELETE CASCADE,
  amount_paise INTEGER NOT NULL CHECK (amount_paise = 9900),
  currency TEXT NOT NULL DEFAULT 'INR',
  razorpay_order_id TEXT UNIQUE NOT NULL,
  razorpay_payment_id TEXT UNIQUE,
  razorpay_signature TEXT,
  payment_method TEXT,
  status TEXT NOT NULL DEFAULT 'created' CHECK (status IN ('created', 'verified', 'failed')),
  verified_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS test_series_enrollments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  package_id UUID NOT NULL REFERENCES test_series_packages(id) ON DELETE CASCADE,
  payment_order_id UUID REFERENCES payment_orders(id),
  amount_paid_inr DECIMAL(10,2) NOT NULL DEFAULT 99.00,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'expired', 'revoked')),
  enrolled_at TIMESTAMPTZ DEFAULT NOW(),
  expires_at TIMESTAMPTZ,
  granted_by_admin UUID REFERENCES profiles(id),
  UNIQUE(user_id, package_id)
);

CREATE TABLE IF NOT EXISTS test_series_attempts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  package_id UUID NOT NULL REFERENCES test_series_packages(id) ON DELETE CASCADE,
  slot_id UUID NOT NULL REFERENCES test_series_slots(id) ON DELETE CASCADE,
  attempt_number INTEGER NOT NULL DEFAULT 1,
  started_at TIMESTAMPTZ DEFAULT NOW(),
  submitted_at TIMESTAMPTZ,
  total_questions INTEGER DEFAULT 0,
  total_attempted INTEGER DEFAULT 0,
  total_correct INTEGER DEFAULT 0,
  total_incorrect INTEGER DEFAULT 0,
  total_unattempted INTEGER DEFAULT 0,
  positive_marks DECIMAL(8,2) DEFAULT 0,
  negative_marks DECIMAL(8,2) DEFAULT 0,
  marks_obtained DECIMAL(8,2) DEFAULT 0,
  max_marks DECIMAL(8,2) DEFAULT 0,
  accuracy_pct DECIMAL(6,2) DEFAULT 0,
  time_taken_seconds INTEGER DEFAULT 0,
  per_question_times_json JSONB DEFAULT '{}'::jsonb,
  responses_json JSONB DEFAULT '{}'::jsonb,
  section_breakdown_json JSONB DEFAULT '[]'::jsonb,
  topic_breakdown_json JSONB DEFAULT '[]'::jsonb,
  difficulty_breakdown_json JSONB DEFAULT '[]'::jsonb,
  score_validated BOOLEAN DEFAULT FALSE
);

-- Row Level Security for server-verified enrollments & hidden answer keys
ALTER TABLE test_series_packages ENABLE ROW LEVEL SECURITY;
ALTER TABLE test_series_slots ENABLE ROW LEVEL SECURITY;
ALTER TABLE test_series_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE test_series_question_keys ENABLE ROW LEVEL SECURITY;
ALTER TABLE payment_orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE test_series_enrollments ENABLE ROW LEVEL SECURITY;
ALTER TABLE test_series_attempts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public view active test series packages" ON test_series_packages FOR SELECT USING (is_active = TRUE);
CREATE POLICY "Admins manage test series packages" ON test_series_packages FOR ALL USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'));

CREATE POLICY "Public view scheduled/published slot metadata" ON test_series_slots FOR SELECT USING (status IN ('coming_soon', 'scheduled', 'published'));
CREATE POLICY "Admins manage test series slots" ON test_series_slots FOR ALL USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'));

CREATE POLICY "Enrolled students view published test questions" ON test_series_questions FOR SELECT USING (
  is_published = TRUE AND EXISTS (
    SELECT 1 FROM test_series_slots s
    JOIN test_series_enrollments e ON e.package_id = s.package_id
    WHERE s.id = test_series_questions.slot_id AND s.status = 'published' AND e.user_id = auth.uid() AND e.status = 'active'
  )
);
CREATE POLICY "Admins manage test questions" ON test_series_questions FOR ALL USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'));

CREATE POLICY "Submitted students view solution keys" ON test_series_question_keys FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM test_series_attempts a
    WHERE a.slot_id = test_series_question_keys.slot_id AND a.user_id = auth.uid() AND a.submitted_at IS NOT NULL
  )
);
CREATE POLICY "Admins manage question keys" ON test_series_question_keys FOR ALL USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'));

CREATE POLICY "Users view own payment orders" ON payment_orders FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users view own test series enrollments" ON test_series_enrollments FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Admins manage enrollments" ON test_series_enrollments FOR ALL USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'));
CREATE POLICY "Users manage own test attempts" ON test_series_attempts FOR ALL USING (auth.uid() = user_id);

-- Seed the 5 official Test Series 2026-2027 packages (70 Total Tests at Rs 99 each)
INSERT INTO test_series_packages (slug, title, examination_name, subject_name, session_label, total_tests, price_inr, test_pattern, difficulty_label, question_types, coverage_summary, theme_key) VALUES
  ('csir-net-physics-dec-2026', 'CSIR NET Physics December 2026', 'CSIR-UGC NET', 'Physical Sciences', 'December 2026', 10, 99.00, 'Part A, Part B and Part C', 'Examination-oriented', 'MCQ', 'Complete Physical Sciences syllabus', 'royal-violet'),
  ('csir-net-ga-dec-2026', 'CSIR NET General Aptitude December 2026', 'CSIR-UGC NET', 'General Aptitude – Part A', 'December 2026', 20, 99.00, 'Part A General Aptitude', 'Examination-oriented', 'MCQ', 'Complete Part A syllabus', 'cyan-teal'),
  ('tifr-physics-2027', 'TIFR Physics 2027', 'TIFR Graduate School Entrance Examination', 'Physics', '2027', 10, 99.00, 'Section A & Section B', 'Conceptual & Advanced', 'MCQ, NAT', 'Complete relevant TIFR Physics syllabus', 'deep-indigo'),
  ('gate-ga-2027', 'GATE General Aptitude 2027', 'GATE', 'General Aptitude', '2027', 20, 99.00, 'Verbal, Quantitative, Analytical & Spatial Aptitude', 'Examination-oriented', 'MCQ', 'Complete GATE General Aptitude syllabus', 'orange-amber'),
  ('iit-jam-physics-2027', 'IIT JAM Physics 2027', 'IIT JAM', 'Physics', '2027', 10, 99.00, 'Section A (MCQ), Section B (MSQ), Section C (NAT)', 'Examination-oriented', 'MCQ, MSQ, NAT', 'Complete relevant IIT JAM Physics syllabus', 'emerald-teal')
ON CONFLICT (slug) DO NOTHING;

-- Seed 70 configurable slots (Test 01..Test 10 or Test 20) initially in Coming Soon state
INSERT INTO test_series_slots (package_id, slot_number, title, status)
SELECT p.id, gs.n, 'Test ' || LPAD(gs.n::text, 2, '0'), 'coming_soon'
FROM test_series_packages p
CROSS JOIN LATERAL generate_series(1, p.total_tests) AS gs(n)
ON CONFLICT (package_id, slot_number) DO NOTHING;

-- ════════════════════════════════════════════════════════
-- FULL-LENGTH MOCK TEST SERIES 2026-2027 (SEPARATE FROM TEST SERIES)
-- ════════════════════════════════════════════════════════
CREATE TABLE IF NOT EXISTS mock_test_packages (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  slug TEXT UNIQUE NOT NULL,
  title TEXT NOT NULL,
  subtitle TEXT,
  examination_name TEXT NOT NULL,
  subject_name TEXT NOT NULL,
  session_label TEXT NOT NULL,
  total_tests INTEGER NOT NULL DEFAULT 10 CHECK (total_tests > 0),
  price_inr DECIMAL(10,2) NOT NULL DEFAULT 99.00,
  test_pattern TEXT NOT NULL,
  difficulty_label TEXT DEFAULT 'Actual examination-oriented',
  mode TEXT DEFAULT 'Online CBT',
  question_types TEXT DEFAULT 'MCQ',
  coverage_summary TEXT,
  validity_rule TEXT DEFAULT 'Until the corresponding 2026-2027 examination, subject to administrator configuration',
  theme_key TEXT NOT NULL,
  is_aptitude_package BOOLEAN DEFAULT FALSE,
  combined_test_series_slug TEXT, -- NULL unless admin explicitly configures a combined bundle
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS mock_test_slots (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  package_id UUID NOT NULL REFERENCES mock_test_packages(id) ON DELETE CASCADE,
  slot_number INTEGER NOT NULL CHECK (slot_number > 0),
  title TEXT NOT NULL,
  sections_json JSONB DEFAULT '[]'::jsonb, -- includes maxAttemptableQuestions per section
  duration_minutes INTEGER DEFAULT 180,
  max_marks DECIMAL(8,2) DEFAULT 0,
  positive_marks DECIMAL(6,2) DEFAULT 3.50,
  negative_marks DECIMAL(6,2) DEFAULT 0.875,
  difficulty TEXT DEFAULT 'Actual examination-oriented',
  attempt_limit INTEGER DEFAULT 3,
  status TEXT DEFAULT 'coming_soon' CHECK (status IN ('coming_soon', 'scheduled', 'draft', 'published')),
  scheduled_at TIMESTAMPTZ,
  published_at TIMESTAMPTZ,
  instructions_md TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(package_id, slot_number)
);

CREATE TABLE IF NOT EXISTS mock_test_questions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  slot_id UUID NOT NULL REFERENCES mock_test_slots(id) ON DELETE CASCADE,
  question_number INTEGER NOT NULL,
  section_name TEXT DEFAULT 'Physics',
  subject_name TEXT NOT NULL,
  topic_name TEXT NOT NULL,
  question_type TEXT NOT NULL CHECK (question_type IN ('MCQ', 'MSQ', 'NAT')),
  difficulty TEXT DEFAULT 'Moderate',
  marks_positive DECIMAL(6,2) NOT NULL DEFAULT 4.00,
  marks_negative DECIMAL(6,2) NOT NULL DEFAULT 1.00,
  statement_md TEXT NOT NULL,
  question_image_url TEXT,
  options_json JSONB DEFAULT '[]'::jsonb,
  input_unit_label TEXT,
  sort_order INTEGER DEFAULT 0,
  is_published BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(slot_id, question_number)
);

CREATE TABLE IF NOT EXISTS mock_test_question_keys (
  question_id UUID PRIMARY KEY REFERENCES mock_test_questions(id) ON DELETE CASCADE,
  slot_id UUID NOT NULL REFERENCES mock_test_slots(id) ON DELETE CASCADE,
  correct_option_index INTEGER,
  correct_option_indices INTEGER[],
  correct_nat_value DECIMAL(14,6),
  nat_tolerance DECIMAL(10,6) DEFAULT 0.01,
  nat_range_min DECIMAL(14,6),
  nat_range_max DECIMAL(14,6),
  conceptual_explanation_md TEXT,
  relevant_formulas_md TEXT,
  stepwise_solution_md TEXT,
  solution_diagram_url TEXT,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS mock_test_payment_orders (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  package_id UUID NOT NULL REFERENCES mock_test_packages(id) ON DELETE CASCADE,
  amount_paise INTEGER NOT NULL CHECK (amount_paise = 9900),
  currency TEXT NOT NULL DEFAULT 'INR',
  razorpay_order_id TEXT UNIQUE NOT NULL,
  razorpay_payment_id TEXT UNIQUE,
  razorpay_signature TEXT,
  payment_method TEXT,
  status TEXT NOT NULL DEFAULT 'created' CHECK (status IN ('created', 'verified', 'failed')),
  verified_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS mock_test_enrollments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  package_id UUID NOT NULL REFERENCES mock_test_packages(id) ON DELETE CASCADE,
  payment_order_id UUID REFERENCES mock_test_payment_orders(id),
  amount_paid_inr DECIMAL(10,2) NOT NULL DEFAULT 99.00,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'expired', 'revoked')),
  enrolled_at TIMESTAMPTZ DEFAULT NOW(),
  expires_at TIMESTAMPTZ,
  granted_by_admin UUID REFERENCES profiles(id),
  UNIQUE(user_id, package_id)
);

CREATE TABLE IF NOT EXISTS mock_test_attempts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  package_id UUID NOT NULL REFERENCES mock_test_packages(id) ON DELETE CASCADE,
  slot_id UUID NOT NULL REFERENCES mock_test_slots(id) ON DELETE CASCADE,
  attempt_number INTEGER NOT NULL DEFAULT 1,
  started_at TIMESTAMPTZ DEFAULT NOW(),
  submitted_at TIMESTAMPTZ,
  total_questions INTEGER DEFAULT 0,
  total_attempted INTEGER DEFAULT 0,
  total_correct INTEGER DEFAULT 0,
  total_incorrect INTEGER DEFAULT 0,
  total_unattempted INTEGER DEFAULT 0,
  positive_marks DECIMAL(8,2) DEFAULT 0,
  negative_marks DECIMAL(8,2) DEFAULT 0,
  marks_obtained DECIMAL(8,2) DEFAULT 0,
  max_marks DECIMAL(8,2) DEFAULT 0,
  percentage DECIMAL(6,2) DEFAULT 0,
  accuracy_pct DECIMAL(6,2) DEFAULT 0,
  time_taken_seconds INTEGER DEFAULT 0,
  per_question_times_json JSONB DEFAULT '{}'::jsonb,
  responses_json JSONB DEFAULT '{}'::jsonb,
  section_breakdown_json JSONB DEFAULT '[]'::jsonb,
  topic_breakdown_json JSONB DEFAULT '[]'::jsonb,
  difficulty_breakdown_json JSONB DEFAULT '[]'::jsonb,
  score_validated BOOLEAN DEFAULT FALSE
);

ALTER TABLE mock_test_packages ENABLE ROW LEVEL SECURITY;
ALTER TABLE mock_test_slots ENABLE ROW LEVEL SECURITY;
ALTER TABLE mock_test_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE mock_test_question_keys ENABLE ROW LEVEL SECURITY;
ALTER TABLE mock_test_payment_orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE mock_test_enrollments ENABLE ROW LEVEL SECURITY;
ALTER TABLE mock_test_attempts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public view active mock test packages" ON mock_test_packages FOR SELECT USING (is_active = TRUE);
CREATE POLICY "Admins manage mock test packages" ON mock_test_packages FOR ALL USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'));

CREATE POLICY "Public view scheduled/published mock slots" ON mock_test_slots FOR SELECT USING (status IN ('coming_soon', 'scheduled', 'published'));
CREATE POLICY "Admins manage mock test slots" ON mock_test_slots FOR ALL USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'));

CREATE POLICY "Enrolled students view published mock questions" ON mock_test_questions FOR SELECT USING (
  is_published = TRUE AND EXISTS (
    SELECT 1 FROM mock_test_slots s
    JOIN mock_test_enrollments e ON e.package_id = s.package_id
    WHERE s.id = mock_test_questions.slot_id AND s.status = 'published' AND e.user_id = auth.uid() AND e.status = 'active'
  )
);
CREATE POLICY "Admins manage mock questions" ON mock_test_questions FOR ALL USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'));

CREATE POLICY "Submitted students view mock solution keys" ON mock_test_question_keys FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM mock_test_attempts a
    WHERE a.slot_id = mock_test_question_keys.slot_id AND a.user_id = auth.uid() AND a.submitted_at IS NOT NULL
  )
);
CREATE POLICY "Admins manage mock question keys" ON mock_test_question_keys FOR ALL USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'));

CREATE POLICY "Users view own mock payment orders" ON mock_test_payment_orders FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users view own mock enrollments" ON mock_test_enrollments FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Admins manage mock enrollments" ON mock_test_enrollments FOR ALL USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'));
CREATE POLICY "Users manage own mock attempts" ON mock_test_attempts FOR ALL USING (auth.uid() = user_id);

-- Seed the 5 official Full-Length Mock Test Packages (5 x 10 = 50 Mock Tests at Rs 99 each)
INSERT INTO mock_test_packages (slug, title, subtitle, examination_name, subject_name, session_label, total_tests, price_inr, test_pattern, difficulty_label, mode, question_types, coverage_summary, theme_key, is_aptitude_package) VALUES
  ('csir-net-physics-mock-dec-2026', 'CSIR NET Physics December 2026', 'Physical Sciences – Full-Length Mock Test Series', 'CSIR-UGC NET', 'Physical Sciences', 'December 2026', 10, 99.00, 'CSIR NET examination pattern (Part A, Part B and Part C)', 'Actual examination-oriented', 'Online CBT', 'MCQ (Section Attempt Limits)', 'Complete Physical Sciences syllabus', 'navy-royal-gold', FALSE),
  ('csir-net-ga-mock-dec-2026', 'CSIR NET General Aptitude December 2026', 'Part A – Full-Length General Aptitude Mock Tests', 'CSIR-UGC NET', 'General Aptitude – Part A', 'December 2026', 10, 99.00, 'Part A General Aptitude Simulation', 'Actual examination-oriented', 'Online CBT', 'MCQ', 'Complete General Aptitude Part A syllabus', 'cyan-teal-white', TRUE),
  ('tifr-physics-mock-2027', 'TIFR Physics 2027', 'Graduate School Entrance Examination – Full-Length Mock Test Series', 'TIFR GS Physics', 'Physics', '2027', 10, 99.00, 'Section A & Section B Simulation', 'Conceptual and Advanced', 'Online CBT Simulation', 'MCQ, NAT', 'Complete relevant TIFR Physics syllabus', 'indigo-violet-deep', FALSE),
  ('gate-ga-mock-2027', 'GATE General Aptitude 2027', 'Full-Length General Aptitude Mock Test Series', 'GATE', 'General Aptitude', '2027', 10, 99.00, '1-Mark & 2-Mark General Aptitude Simulation', 'Actual examination-oriented', 'Online CBT', 'MCQ', 'Complete GATE General Aptitude syllabus', 'amber-orange-navy', TRUE),
  ('iit-jam-physics-mock-2027', 'IIT JAM Physics 2027', 'Full-Length Physics Mock Test Series', 'IIT JAM', 'Physics', '2027', 10, 99.00, 'Section A (MCQ), Section B (MSQ) and Section C (NAT)', 'Actual examination-oriented', 'Online CBT', 'MCQ, MSQ and NAT', 'Complete relevant IIT JAM Physics syllabus', 'emerald-teal-blue', FALSE)
ON CONFLICT (slug) DO NOTHING;

-- Seed 50 configurable Mock Test slots (10 per package) with proper naming rule & Coming Soon default
INSERT INTO mock_test_slots (package_id, slot_number, title, status)
SELECT p.id, gs.n,
  CASE WHEN p.is_aptitude_package THEN 'General Aptitude Mock Test ' || LPAD(gs.n::text, 2, '0')
       ELSE 'Full-Length Mock Test ' || LPAD(gs.n::text, 2, '0') END,
  'coming_soon'
FROM mock_test_packages p
CROSS JOIN LATERAL generate_series(1, p.total_tests) AS gs(n)
ON CONFLICT (package_id, slot_number) DO NOTHING;
