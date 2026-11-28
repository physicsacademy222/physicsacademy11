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
