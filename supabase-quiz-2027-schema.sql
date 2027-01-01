-- ═══════════════════════════════════════════════════════════════════════════
-- Physics Academy — New Year Physics Quiz 2027
-- Supabase / PostgreSQL Schema, Strict Row Level Security (RLS) & Seed Data
-- Run this file once in the Supabase SQL Editor for your existing project.
-- Does NOT modify or delete any existing Physics Academy tables.
-- ═══════════════════════════════════════════════════════════════════════════

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. Registrations
CREATE TABLE IF NOT EXISTS public.quiz_2027_registrations (
  registration_id   TEXT PRIMARY KEY,
  full_name         TEXT NOT NULL CHECK (char_length(full_name) BETWEEN 2 AND 120),
  email             TEXT,
  qualification     TEXT NOT NULL CHECK (qualification IN (
    'High School Student',
    'Undergraduate (UG) – Pursuing',
    'Undergraduate (UG) – Completed',
    'Postgraduate (PG) – Pursuing',
    'Postgraduate (PG) – Completed',
    'Physics Aspirant',
    'Others'
  )),
  institution       TEXT NOT NULL DEFAULT 'Not Applicable',
  amount_paise      INTEGER NOT NULL DEFAULT 4900 CHECK (amount_paise IN (500, 4900)),
  currency          TEXT NOT NULL DEFAULT 'INR' CHECK (currency = 'INR'),
  payment_status    TEXT NOT NULL DEFAULT 'pending' CHECK (payment_status IN ('pending', 'payment_successful', 'failed', 'cancelled')),
  access_token_hash TEXT,
  user_id           UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Razorpay Payment Records
CREATE TABLE IF NOT EXISTS public.quiz_2027_payments (
  id                  UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  registration_id     TEXT NOT NULL REFERENCES public.quiz_2027_registrations(registration_id) ON DELETE CASCADE,
  razorpay_order_id   TEXT UNIQUE NOT NULL,
  razorpay_payment_id TEXT UNIQUE,
  razorpay_signature  TEXT,
  amount_paise        INTEGER NOT NULL DEFAULT 4900,
  currency            TEXT NOT NULL DEFAULT 'INR',
  status              TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'payment_successful', 'failed', 'cancelled')),
  raw_status          TEXT,
  paid_at             TIMESTAMPTZ,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Examination Questions (Q1–Q40, NO answer keys here)
CREATE TABLE IF NOT EXISTS public.quiz_2027_questions (
  question_number INTEGER PRIMARY KEY CHECK (question_number BETWEEN 1 AND 40),
  subject         TEXT NOT NULL,
  question_text   TEXT NOT NULL,
  option_a        TEXT NOT NULL,
  option_b        TEXT NOT NULL,
  option_c        TEXT NOT NULL,
  option_d        TEXT NOT NULL,
  marks           INTEGER NOT NULL DEFAULT 3,
  negative_marks  INTEGER NOT NULL DEFAULT 0,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Secure Answer Keys (Strictly locked down — NO public SELECT)
CREATE TABLE IF NOT EXISTS public.quiz_2027_answer_keys (
  question_number INTEGER PRIMARY KEY REFERENCES public.quiz_2027_questions(question_number) ON DELETE CASCADE,
  correct_option  CHAR(1) NOT NULL CHECK (correct_option IN ('A', 'B', 'C', 'D'))
);

-- 5. Examination Attempts (UNIQUE registration_id guarantees 1 attempt per paid registration)
CREATE TABLE IF NOT EXISTS public.quiz_2027_attempts (
  attempt_id      UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  registration_id TEXT UNIQUE NOT NULL REFERENCES public.quiz_2027_registrations(registration_id) ON DELETE CASCADE,
  started_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  expires_at      TIMESTAMPTZ NOT NULL,
  submitted_at    TIMESTAMPTZ,
  status          TEXT NOT NULL DEFAULT 'in_progress' CHECK (status IN ('in_progress', 'submitted', 'auto_submitted')),
  time_taken_sec  INTEGER,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. Candidate Responses (Auto-saved)
CREATE TABLE IF NOT EXISTS public.quiz_2027_responses (
  attempt_id        UUID NOT NULL REFERENCES public.quiz_2027_attempts(attempt_id) ON DELETE CASCADE,
  question_number   INTEGER NOT NULL REFERENCES public.quiz_2027_questions(question_number) ON DELETE CASCADE,
  selected_option   CHAR(1) CHECK (selected_option IN ('A', 'B', 'C', 'D')),
  marked_for_review BOOLEAN NOT NULL DEFAULT FALSE,
  visited           BOOLEAN NOT NULL DEFAULT FALSE,
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (attempt_id, question_number)
);

-- 7. Examination Results
CREATE TABLE IF NOT EXISTS public.quiz_2027_results (
  result_id             UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  registration_id       TEXT UNIQUE NOT NULL REFERENCES public.quiz_2027_registrations(registration_id) ON DELETE CASCADE,
  attempt_id            UUID UNIQUE NOT NULL REFERENCES public.quiz_2027_attempts(attempt_id) ON DELETE CASCADE,
  total_questions       INTEGER NOT NULL DEFAULT 40,
  attempted_questions   INTEGER NOT NULL DEFAULT 0,
  unattempted_questions INTEGER NOT NULL DEFAULT 40,
  correct_answers       INTEGER NOT NULL DEFAULT 0,
  incorrect_answers     INTEGER NOT NULL DEFAULT 0,
  total_marks           INTEGER NOT NULL DEFAULT 0 CHECK (total_marks BETWEEN 0 AND 120),
  max_marks             INTEGER NOT NULL DEFAULT 120,
  percentage            NUMERIC(5,2) NOT NULL DEFAULT 0,
  time_taken_sec        INTEGER NOT NULL DEFAULT 0,
  certificate_eligible  BOOLEAN NOT NULL DEFAULT FALSE,
  exam_date             TEXT NOT NULL,
  evaluated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8. Certificates of Excellence (Only rows with score >= 30 / 120)
CREATE TABLE IF NOT EXISTS public.quiz_2027_certificates (
  certificate_id  TEXT PRIMARY KEY,
  registration_id TEXT UNIQUE NOT NULL REFERENCES public.quiz_2027_registrations(registration_id) ON DELETE CASCADE,
  result_id       UUID UNIQUE NOT NULL REFERENCES public.quiz_2027_results(result_id) ON DELETE CASCADE,
  candidate_name  TEXT NOT NULL,
  score           INTEGER NOT NULL CHECK (score >= 30 AND score <= 120),
  issue_date      TEXT NOT NULL,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 9. Scorecards (Every completed candidate)
CREATE TABLE IF NOT EXISTS public.quiz_2027_scorecards (
  scorecard_id    TEXT PRIMARY KEY,
  registration_id TEXT UNIQUE NOT NULL REFERENCES public.quiz_2027_registrations(registration_id) ON DELETE CASCADE,
  result_id       UUID UNIQUE NOT NULL REFERENCES public.quiz_2027_results(result_id) ON DELETE CASCADE,
  issued_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_q27_reg_status ON public.quiz_2027_registrations(payment_status);
CREATE INDEX IF NOT EXISTS idx_q27_pay_reg ON public.quiz_2027_payments(registration_id);
CREATE INDEX IF NOT EXISTS idx_q27_res_score ON public.quiz_2027_results(total_marks DESC);

-- ═══════════════════════════════════════════════════════════════════════════
-- ROW LEVEL SECURITY (RLS)
-- Backend Vercel serverless functions use SUPABASE_SERVICE_KEY (service_role),
-- which bypasses RLS after verifying Razorpay signatures and HMAC session tokens.
-- Direct anon/student clients CANNOT read answer keys or other candidates' data.
-- ═══════════════════════════════════════════════════════════════════════════
ALTER TABLE public.quiz_2027_registrations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quiz_2027_payments      ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quiz_2027_questions     ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quiz_2027_answer_keys   ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quiz_2027_attempts      ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quiz_2027_responses     ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quiz_2027_results       ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quiz_2027_certificates  ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quiz_2027_scorecards    ENABLE ROW LEVEL SECURITY;

-- Admin-only full read/manage policies (via profiles.role = 'admin')
CREATE POLICY "q27_admin_registrations" ON public.quiz_2027_registrations FOR ALL
  USING (EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'));
CREATE POLICY "q27_admin_payments" ON public.quiz_2027_payments FOR ALL
  USING (EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'));
CREATE POLICY "q27_admin_questions" ON public.quiz_2027_questions FOR ALL
  USING (EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'));
CREATE POLICY "q27_admin_answer_keys" ON public.quiz_2027_answer_keys FOR ALL
  USING (EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'));
CREATE POLICY "q27_admin_attempts" ON public.quiz_2027_attempts FOR ALL
  USING (EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'));
CREATE POLICY "q27_admin_responses" ON public.quiz_2027_responses FOR ALL
  USING (EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'));
CREATE POLICY "q27_admin_results" ON public.quiz_2027_results FOR ALL
  USING (EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'));
CREATE POLICY "q27_admin_certificates" ON public.quiz_2027_certificates FOR ALL
  USING (EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'));
CREATE POLICY "q27_admin_scorecards" ON public.quiz_2027_scorecards FOR ALL
  USING (EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'));

-- Authenticated owner-scoped read policies (only when user_id is linked)
CREATE POLICY "q27_own_registration" ON public.quiz_2027_registrations FOR SELECT
  USING (auth.uid() IS NOT NULL AND user_id = auth.uid());
CREATE POLICY "q27_own_payments" ON public.quiz_2027_payments FOR SELECT
  USING (EXISTS (SELECT 1 FROM public.quiz_2027_registrations r WHERE r.registration_id = quiz_2027_payments.registration_id AND r.user_id = auth.uid()));
CREATE POLICY "q27_own_attempts" ON public.quiz_2027_attempts FOR SELECT
  USING (EXISTS (SELECT 1 FROM public.quiz_2027_registrations r WHERE r.registration_id = quiz_2027_attempts.registration_id AND r.user_id = auth.uid()));
CREATE POLICY "q27_own_responses" ON public.quiz_2027_responses FOR SELECT
  USING (EXISTS (SELECT 1 FROM public.quiz_2027_attempts a JOIN public.quiz_2027_registrations r ON r.registration_id = a.registration_id WHERE a.attempt_id = quiz_2027_responses.attempt_id AND r.user_id = auth.uid()));
CREATE POLICY "q27_own_results" ON public.quiz_2027_results FOR SELECT
  USING (EXISTS (SELECT 1 FROM public.quiz_2027_registrations r WHERE r.registration_id = quiz_2027_results.registration_id AND r.user_id = auth.uid()));
CREATE POLICY "q27_own_certificates" ON public.quiz_2027_certificates FOR SELECT
  USING (EXISTS (SELECT 1 FROM public.quiz_2027_registrations r WHERE r.registration_id = quiz_2027_certificates.registration_id AND r.user_id = auth.uid()));
CREATE POLICY "q27_own_scorecards" ON public.quiz_2027_scorecards FOR SELECT
  USING (EXISTS (SELECT 1 FROM public.quiz_2027_registrations r WHERE r.registration_id = quiz_2027_scorecards.registration_id AND r.user_id = auth.uid()));

-- ═══════════════════════════════════════════════════════════════════════════
-- SEED: ALL 40 QUESTIONS & ANSWER KEYS (Q1–Q40)
-- ═══════════════════════════════════════════════════════════════════════════
INSERT INTO public.quiz_2027_questions (question_number, subject, question_text, option_a, option_b, option_c, option_d, marks, negative_marks) VALUES (1, 'Mathematical Physics', 'One card is drawn from each of two decks of playing cards. The probability that at least one of them will be a queen is', '\(\dfrac{1}{13}\)', '\(\dfrac{2}{13}\)', '\(\dfrac{1}{69}\)', '\(\dfrac{25}{169}\)', 3, 0) ON CONFLICT (question_number) DO UPDATE SET subject=EXCLUDED.subject, question_text=EXCLUDED.question_text, option_a=EXCLUDED.option_a, option_b=EXCLUDED.option_b, option_c=EXCLUDED.option_c, option_d=EXCLUDED.option_d;
INSERT INTO public.quiz_2027_answer_keys (question_number, correct_option) VALUES (1, 'D') ON CONFLICT (question_number) DO UPDATE SET correct_option=EXCLUDED.correct_option;
INSERT INTO public.quiz_2027_questions (question_number, subject, question_text, option_a, option_b, option_c, option_d, marks, negative_marks) VALUES (2, 'Mathematical Physics', 'If \(\vec{a}\) is a constant vector and

\[ \vec{r}=x\hat{i}+y\hat{j}+z\hat{k}, \]

then \(\
abla(\vec{a}\cdot\vec{r})\) is equal to', '\(|\vec{a}|\)', '\(0\)', '\(r\vec{a}\)', '\(\vec{a}\)', 3, 0) ON CONFLICT (question_number) DO UPDATE SET subject=EXCLUDED.subject, question_text=EXCLUDED.question_text, option_a=EXCLUDED.option_a, option_b=EXCLUDED.option_b, option_c=EXCLUDED.option_c, option_d=EXCLUDED.option_d;
INSERT INTO public.quiz_2027_answer_keys (question_number, correct_option) VALUES (2, 'D') ON CONFLICT (question_number) DO UPDATE SET correct_option=EXCLUDED.correct_option;
INSERT INTO public.quiz_2027_questions (question_number, subject, question_text, option_a, option_b, option_c, option_d, marks, negative_marks) VALUES (3, 'Mathematical Physics', 'A real matrix \(A\) satisfies the condition \(A=A^T\). Its eigenvalues are', 'Real numbers', 'Purely imaginary numbers', 'Complex numbers with nonzero imaginary parts', 'Always zero', 3, 0) ON CONFLICT (question_number) DO UPDATE SET subject=EXCLUDED.subject, question_text=EXCLUDED.question_text, option_a=EXCLUDED.option_a, option_b=EXCLUDED.option_b, option_c=EXCLUDED.option_c, option_d=EXCLUDED.option_d;
INSERT INTO public.quiz_2027_answer_keys (question_number, correct_option) VALUES (3, 'A') ON CONFLICT (question_number) DO UPDATE SET correct_option=EXCLUDED.correct_option;
INSERT INTO public.quiz_2027_questions (question_number, subject, question_text, option_a, option_b, option_c, option_d, marks, negative_marks) VALUES (4, 'Mathematical Physics', 'The value of the contour integral

\[ I=\frac{1}{2i}\oint_C\frac{dz}{z-3} \]

where \(C\) is the unit circle \(|z|=1\), is', '\(1\)', '\(\dfrac{1}{2}\)', '\(2\)', '\(0\)', 3, 0) ON CONFLICT (question_number) DO UPDATE SET subject=EXCLUDED.subject, question_text=EXCLUDED.question_text, option_a=EXCLUDED.option_a, option_b=EXCLUDED.option_b, option_c=EXCLUDED.option_c, option_d=EXCLUDED.option_d;
INSERT INTO public.quiz_2027_answer_keys (question_number, correct_option) VALUES (4, 'D') ON CONFLICT (question_number) DO UPDATE SET correct_option=EXCLUDED.correct_option;
INSERT INTO public.quiz_2027_questions (question_number, subject, question_text, option_a, option_b, option_c, option_d, marks, negative_marks) VALUES (5, 'Mathematical Physics', 'Consider the function

\[ f(t)=|\sin\omega t|. \]

Its Fourier series contains', 'Sine, cosine and constant terms', 'Only sine terms', 'Only cosine terms and a constant term', 'Only cosine terms without a constant term', 3, 0) ON CONFLICT (question_number) DO UPDATE SET subject=EXCLUDED.subject, question_text=EXCLUDED.question_text, option_a=EXCLUDED.option_a, option_b=EXCLUDED.option_b, option_c=EXCLUDED.option_c, option_d=EXCLUDED.option_d;
INSERT INTO public.quiz_2027_answer_keys (question_number, correct_option) VALUES (5, 'C') ON CONFLICT (question_number) DO UPDATE SET correct_option=EXCLUDED.correct_option;
INSERT INTO public.quiz_2027_questions (question_number, subject, question_text, option_a, option_b, option_c, option_d, marks, negative_marks) VALUES (6, 'Mathematical Physics', 'The value of the vector expression

\[ \vec{A}\times(\vec{B}\times\vec{C}) +\vec{B}\times(\vec{C}\times\vec{A}) +\vec{C}\times(\vec{A}\times\vec{B}) \]

is', '\(\vec{A}+\vec{B}+\vec{C}\)', 'Zero', '\((\vec{A}\times\vec{B})\times\vec{C}\)', '\(\vec{A}\cdot\vec{B}+\vec{B}\cdot\vec{C}+\vec{C}\cdot\vec{A}\)', 3, 0) ON CONFLICT (question_number) DO UPDATE SET subject=EXCLUDED.subject, question_text=EXCLUDED.question_text, option_a=EXCLUDED.option_a, option_b=EXCLUDED.option_b, option_c=EXCLUDED.option_c, option_d=EXCLUDED.option_d;
INSERT INTO public.quiz_2027_answer_keys (question_number, correct_option) VALUES (6, 'B') ON CONFLICT (question_number) DO UPDATE SET correct_option=EXCLUDED.correct_option;
INSERT INTO public.quiz_2027_questions (question_number, subject, question_text, option_a, option_b, option_c, option_d, marks, negative_marks) VALUES (7, 'Mathematical Physics', 'If \(S\) denotes the closed surface of a cube of side \(L\), then the surface integral

\[ \oiint_S\vec{r}\cdot d\vec{S} \]

is equal to', '\(0\)', '\(3L^3\)', '\(6L^2\)', '\(\infty\)', 3, 0) ON CONFLICT (question_number) DO UPDATE SET subject=EXCLUDED.subject, question_text=EXCLUDED.question_text, option_a=EXCLUDED.option_a, option_b=EXCLUDED.option_b, option_c=EXCLUDED.option_c, option_d=EXCLUDED.option_d;
INSERT INTO public.quiz_2027_answer_keys (question_number, correct_option) VALUES (7, 'B') ON CONFLICT (question_number) DO UPDATE SET correct_option=EXCLUDED.correct_option;
INSERT INTO public.quiz_2027_questions (question_number, subject, question_text, option_a, option_b, option_c, option_d, marks, negative_marks) VALUES (8, 'Mathematical Physics', 'The range of the function

\[ f(x)=\frac{x}{1+x^2} \]

for real \(x\) is', '\((-2,2)\)', '\([-2,2]\)', '\(\left(-\dfrac{1}{2},\dfrac{1}{2}\right)\)', '\(\left[-\dfrac{1}{2},\dfrac{1}{2}\right]\)', 3, 0) ON CONFLICT (question_number) DO UPDATE SET subject=EXCLUDED.subject, question_text=EXCLUDED.question_text, option_a=EXCLUDED.option_a, option_b=EXCLUDED.option_b, option_c=EXCLUDED.option_c, option_d=EXCLUDED.option_d;
INSERT INTO public.quiz_2027_answer_keys (question_number, correct_option) VALUES (8, 'D') ON CONFLICT (question_number) DO UPDATE SET correct_option=EXCLUDED.correct_option;
INSERT INTO public.quiz_2027_questions (question_number, subject, question_text, option_a, option_b, option_c, option_d, marks, negative_marks) VALUES (9, 'Classical Mechanics', 'A particle performs small harmonic oscillations about the equilibrium point \(x=x_0\). The potential energy \(V(x)\) satisfies', '\(\displaystyle V''(x_0)=0,\quad V''''(x_0)<0\)', '\(\displaystyle V''(x_0)=0,\quad V''''(x_0)>0\)', '\(\displaystyle V''(x_0)=0,\quad V''''(x_0)=0\)', '\(\displaystyle V''(x_0)\
eq 0,\quad V''''(x_0)\
eq 0\)', 3, 0) ON CONFLICT (question_number) DO UPDATE SET subject=EXCLUDED.subject, question_text=EXCLUDED.question_text, option_a=EXCLUDED.option_a, option_b=EXCLUDED.option_b, option_c=EXCLUDED.option_c, option_d=EXCLUDED.option_d;
INSERT INTO public.quiz_2027_answer_keys (question_number, correct_option) VALUES (9, 'B') ON CONFLICT (question_number) DO UPDATE SET correct_option=EXCLUDED.correct_option;
INSERT INTO public.quiz_2027_questions (question_number, subject, question_text, option_a, option_b, option_c, option_d, marks, negative_marks) VALUES (10, 'Classical Mechanics', 'Newton''s laws of classical mechanics are covariant under', 'Both Lorentz and Galilean transformations', 'Lorentz transformations only', 'Galilean transformations', 'Lorentz transformations but not Galilean transformations', 3, 0) ON CONFLICT (question_number) DO UPDATE SET subject=EXCLUDED.subject, question_text=EXCLUDED.question_text, option_a=EXCLUDED.option_a, option_b=EXCLUDED.option_b, option_c=EXCLUDED.option_c, option_d=EXCLUDED.option_d;
INSERT INTO public.quiz_2027_answer_keys (question_number, correct_option) VALUES (10, 'C') ON CONFLICT (question_number) DO UPDATE SET correct_option=EXCLUDED.correct_option;
INSERT INTO public.quiz_2027_questions (question_number, subject, question_text, option_a, option_b, option_c, option_d, marks, negative_marks) VALUES (11, 'Classical Mechanics', 'Consider a projectile moving under uniform gravity. If the vertical coordinate is \(y\), the Hamiltonian of the system is', '\(\dfrac{p_x^2+p_y^2}{2m}-mgx-mgy\)', '\(\dfrac{p_x^2+p_y^2}{2m}+mg(x+y)\)', '\(\dfrac{p_x^2+p_y^2}{2m}+mgy\)', '\(\dfrac{p_x^2}{2m}+mgy\)', 3, 0) ON CONFLICT (question_number) DO UPDATE SET subject=EXCLUDED.subject, question_text=EXCLUDED.question_text, option_a=EXCLUDED.option_a, option_b=EXCLUDED.option_b, option_c=EXCLUDED.option_c, option_d=EXCLUDED.option_d;
INSERT INTO public.quiz_2027_answer_keys (question_number, correct_option) VALUES (11, 'C') ON CONFLICT (question_number) DO UPDATE SET correct_option=EXCLUDED.correct_option;
INSERT INTO public.quiz_2027_questions (question_number, subject, question_text, option_a, option_b, option_c, option_d, marks, negative_marks) VALUES (12, 'Classical Mechanics', 'A projectile is launched at an angle \(\alpha\) to the horizontal. In the absence of air resistance, its trajectory is', 'Elliptical', 'Parabolic', 'Hyperbolic', 'Circular', 3, 0) ON CONFLICT (question_number) DO UPDATE SET subject=EXCLUDED.subject, question_text=EXCLUDED.question_text, option_a=EXCLUDED.option_a, option_b=EXCLUDED.option_b, option_c=EXCLUDED.option_c, option_d=EXCLUDED.option_d;
INSERT INTO public.quiz_2027_answer_keys (question_number, correct_option) VALUES (12, 'B') ON CONFLICT (question_number) DO UPDATE SET correct_option=EXCLUDED.correct_option;
INSERT INTO public.quiz_2027_questions (question_number, subject, question_text, option_a, option_b, option_c, option_d, marks, negative_marks) VALUES (13, 'Classical Mechanics', 'A classical particle of mass \(m\) moves back and forth inside a one-dimensional box of length \(L\). If its kinetic energy is doubled, its original time period \(T\) becomes', '\(2T\)', '\(\dfrac{T}{2}\)', '\(\dfrac{T}{\sqrt{2}}\)', '\(\sqrt{2}\,T\)', 3, 0) ON CONFLICT (question_number) DO UPDATE SET subject=EXCLUDED.subject, question_text=EXCLUDED.question_text, option_a=EXCLUDED.option_a, option_b=EXCLUDED.option_b, option_c=EXCLUDED.option_c, option_d=EXCLUDED.option_d;
INSERT INTO public.quiz_2027_answer_keys (question_number, correct_option) VALUES (13, 'C') ON CONFLICT (question_number) DO UPDATE SET correct_option=EXCLUDED.correct_option;
INSERT INTO public.quiz_2027_questions (question_number, subject, question_text, option_a, option_b, option_c, option_d, marks, negative_marks) VALUES (14, 'Classical Mechanics', 'A simple pendulum consists of a mass \(m\) suspended by a string of length \(L\). If the mass is reduced to half its original value, without changing the length, its small-oscillation frequency', 'Doubles', 'Remains unchanged', 'Becomes half', 'Becomes zero', 3, 0) ON CONFLICT (question_number) DO UPDATE SET subject=EXCLUDED.subject, question_text=EXCLUDED.question_text, option_a=EXCLUDED.option_a, option_b=EXCLUDED.option_b, option_c=EXCLUDED.option_c, option_d=EXCLUDED.option_d;
INSERT INTO public.quiz_2027_answer_keys (question_number, correct_option) VALUES (14, 'B') ON CONFLICT (question_number) DO UPDATE SET correct_option=EXCLUDED.correct_option;
INSERT INTO public.quiz_2027_questions (question_number, subject, question_text, option_a, option_b, option_c, option_d, marks, negative_marks) VALUES (15, 'Classical Mechanics', 'A system having two generalized coordinates \(x\) and \(y\) is described by the Lagrangian

\[ L=\frac{1}{2}m(\dot{x}^2+\dot{y}^2)-ky. \]

Which generalized momentum is conserved?', '\(m\dot{x}\)', '\(m\dot{y}\)', '\(m(\dot{x}+\dot{y})\)', '\(m(\dot{x}-\dot{y})\)', 3, 0) ON CONFLICT (question_number) DO UPDATE SET subject=EXCLUDED.subject, question_text=EXCLUDED.question_text, option_a=EXCLUDED.option_a, option_b=EXCLUDED.option_b, option_c=EXCLUDED.option_c, option_d=EXCLUDED.option_d;
INSERT INTO public.quiz_2027_answer_keys (question_number, correct_option) VALUES (15, 'A') ON CONFLICT (question_number) DO UPDATE SET correct_option=EXCLUDED.correct_option;
INSERT INTO public.quiz_2027_questions (question_number, subject, question_text, option_a, option_b, option_c, option_d, marks, negative_marks) VALUES (16, 'Electromagnetic Theory and Optics', 'Gauss''s law of electrostatics is a consequence of', 'Ampere''s law', 'Faraday''s law', 'Lenz''s law', 'Coulomb''s law', 3, 0) ON CONFLICT (question_number) DO UPDATE SET subject=EXCLUDED.subject, question_text=EXCLUDED.question_text, option_a=EXCLUDED.option_a, option_b=EXCLUDED.option_b, option_c=EXCLUDED.option_c, option_d=EXCLUDED.option_d;
INSERT INTO public.quiz_2027_answer_keys (question_number, correct_option) VALUES (16, 'D') ON CONFLICT (question_number) DO UPDATE SET correct_option=EXCLUDED.correct_option;
INSERT INTO public.quiz_2027_questions (question_number, subject, question_text, option_a, option_b, option_c, option_d, marks, negative_marks) VALUES (17, 'Electromagnetic Theory and Optics', 'Three charges \(q\), \(q\) and \(-2q\) are placed at the corners of an equilateral triangle. In the multipole expansion of the electrostatic potential at a distant point, the leading nonzero term is', 'Monopole', 'Dipole', 'Quadrupole', 'Octupole', 3, 0) ON CONFLICT (question_number) DO UPDATE SET subject=EXCLUDED.subject, question_text=EXCLUDED.question_text, option_a=EXCLUDED.option_a, option_b=EXCLUDED.option_b, option_c=EXCLUDED.option_c, option_d=EXCLUDED.option_d;
INSERT INTO public.quiz_2027_answer_keys (question_number, correct_option) VALUES (17, 'B') ON CONFLICT (question_number) DO UPDATE SET correct_option=EXCLUDED.correct_option;
INSERT INTO public.quiz_2027_questions (question_number, subject, question_text, option_a, option_b, option_c, option_d, marks, negative_marks) VALUES (18, 'Electromagnetic Theory and Optics', 'The skin depth in a good conducting medium of conductivity \(\sigma\) at angular frequency \(\omega\), for fixed permeability, is proportional to', '\(\dfrac{1}{\sqrt{\omega\sigma}}\)', '\(\sqrt{\dfrac{\omega}{\sigma}}\)', '\(\sqrt{\dfrac{\sigma}{\omega}}\)', '\(\sqrt{\omega\sigma}\)', 3, 0) ON CONFLICT (question_number) DO UPDATE SET subject=EXCLUDED.subject, question_text=EXCLUDED.question_text, option_a=EXCLUDED.option_a, option_b=EXCLUDED.option_b, option_c=EXCLUDED.option_c, option_d=EXCLUDED.option_d;
INSERT INTO public.quiz_2027_answer_keys (question_number, correct_option) VALUES (18, 'A') ON CONFLICT (question_number) DO UPDATE SET correct_option=EXCLUDED.correct_option;
INSERT INTO public.quiz_2027_questions (question_number, subject, question_text, option_a, option_b, option_c, option_d, marks, negative_marks) VALUES (19, 'Electromagnetic Theory and Optics', 'The resolving power of a plane diffraction grating having \(N\) illuminated lines in the \(n^{\text{th}}\) order of diffraction is', '\(Nn\)', '\(\dfrac{1}{Nn}\)', '\(\dfrac{n}{N}\)', '\(\dfrac{N}{n}\)', 3, 0) ON CONFLICT (question_number) DO UPDATE SET subject=EXCLUDED.subject, question_text=EXCLUDED.question_text, option_a=EXCLUDED.option_a, option_b=EXCLUDED.option_b, option_c=EXCLUDED.option_c, option_d=EXCLUDED.option_d;
INSERT INTO public.quiz_2027_answer_keys (question_number, correct_option) VALUES (19, 'A') ON CONFLICT (question_number) DO UPDATE SET correct_option=EXCLUDED.correct_option;
INSERT INTO public.quiz_2027_questions (question_number, subject, question_text, option_a, option_b, option_c, option_d, marks, negative_marks) VALUES (20, 'Electromagnetic Theory and Optics', 'The total power radiated by an oscillating electric dipole of fixed dipole-moment amplitude is proportional to \(\lambda^n\), where \(\lambda\) is the wavelength. The value of \(n\) is', '\(4\)', '\(2\)', '\(-4\)', '\(-2\)', 3, 0) ON CONFLICT (question_number) DO UPDATE SET subject=EXCLUDED.subject, question_text=EXCLUDED.question_text, option_a=EXCLUDED.option_a, option_b=EXCLUDED.option_b, option_c=EXCLUDED.option_c, option_d=EXCLUDED.option_d;
INSERT INTO public.quiz_2027_answer_keys (question_number, correct_option) VALUES (20, 'C') ON CONFLICT (question_number) DO UPDATE SET correct_option=EXCLUDED.correct_option;
INSERT INTO public.quiz_2027_questions (question_number, subject, question_text, option_a, option_b, option_c, option_d, marks, negative_marks) VALUES (21, 'Electromagnetic Theory and Optics', 'Let \(E_0\) and \(B_0\) denote the amplitudes of the electric and magnetic fields associated with a plane electromagnetic wave propagating in free space. Which relation is correct?', '\(E_0B_0=c\)', '\(E_0B_0=c^2\)', '\(\dfrac{E_0}{B_0}=c\)', '\(\dfrac{B_0}{E_0}=c\)', 3, 0) ON CONFLICT (question_number) DO UPDATE SET subject=EXCLUDED.subject, question_text=EXCLUDED.question_text, option_a=EXCLUDED.option_a, option_b=EXCLUDED.option_b, option_c=EXCLUDED.option_c, option_d=EXCLUDED.option_d;
INSERT INTO public.quiz_2027_answer_keys (question_number, correct_option) VALUES (21, 'C') ON CONFLICT (question_number) DO UPDATE SET correct_option=EXCLUDED.correct_option;
INSERT INTO public.quiz_2027_questions (question_number, subject, question_text, option_a, option_b, option_c, option_d, marks, negative_marks) VALUES (22, 'Electromagnetic Theory and Optics', 'The electric field intensity at a distance \(r\) varies as \(1/r\) for', 'A point charge', 'An infinitely long line charge with uniform charge density', 'An infinite plane with uniform surface charge density', 'An ideal electric dipole', 3, 0) ON CONFLICT (question_number) DO UPDATE SET subject=EXCLUDED.subject, question_text=EXCLUDED.question_text, option_a=EXCLUDED.option_a, option_b=EXCLUDED.option_b, option_c=EXCLUDED.option_c, option_d=EXCLUDED.option_d;
INSERT INTO public.quiz_2027_answer_keys (question_number, correct_option) VALUES (22, 'B') ON CONFLICT (question_number) DO UPDATE SET correct_option=EXCLUDED.correct_option;
INSERT INTO public.quiz_2027_questions (question_number, subject, question_text, option_a, option_b, option_c, option_d, marks, negative_marks) VALUES (23, 'Electromagnetic Theory and Optics', 'Two particles \(X\) and \(Y\) having equal charges are accelerated from rest through the same potential difference. They enter a uniform magnetic field perpendicularly and describe circular paths of radii \(R_1\) and \(R_2\), respectively. In the nonrelativistic limit, the ratio of their masses is', '\(\sqrt{\dfrac{R_1}{R_2}}\)', '\(\sqrt{\dfrac{R_2}{R_1}}\)', '\(\dfrac{R_1}{R_2}\)', '\(\left(\dfrac{R_1}{R_2}\right)^2\)', 3, 0) ON CONFLICT (question_number) DO UPDATE SET subject=EXCLUDED.subject, question_text=EXCLUDED.question_text, option_a=EXCLUDED.option_a, option_b=EXCLUDED.option_b, option_c=EXCLUDED.option_c, option_d=EXCLUDED.option_d;
INSERT INTO public.quiz_2027_answer_keys (question_number, correct_option) VALUES (23, 'D') ON CONFLICT (question_number) DO UPDATE SET correct_option=EXCLUDED.correct_option;
INSERT INTO public.quiz_2027_questions (question_number, subject, question_text, option_a, option_b, option_c, option_d, marks, negative_marks) VALUES (24, 'Quantum Mechanics and Atomic Physics', 'The de Broglie wavelength of an electron having a kinetic energy of \(1000\,\text{eV}\) is approximately', '\(3.9\,\text{\AA}\)', '\(0.39\,\text{\AA}\)', '\(0.0039\,\text{\AA}\)', '\(3.9\,\text{cm}\)', 3, 0) ON CONFLICT (question_number) DO UPDATE SET subject=EXCLUDED.subject, question_text=EXCLUDED.question_text, option_a=EXCLUDED.option_a, option_b=EXCLUDED.option_b, option_c=EXCLUDED.option_c, option_d=EXCLUDED.option_d;
INSERT INTO public.quiz_2027_answer_keys (question_number, correct_option) VALUES (24, 'B') ON CONFLICT (question_number) DO UPDATE SET correct_option=EXCLUDED.correct_option;
INSERT INTO public.quiz_2027_questions (question_number, subject, question_text, option_a, option_b, option_c, option_d, marks, negative_marks) VALUES (25, 'Quantum Mechanics and Atomic Physics', 'The parity of the spherical harmonic \(Y_l^m(\theta,\phi)\) is', '\((-1)^m\)', '\((-1)^l\)', '\((-1)^{l+m}\)', '\((-1)^{l-m}\)', 3, 0) ON CONFLICT (question_number) DO UPDATE SET subject=EXCLUDED.subject, question_text=EXCLUDED.question_text, option_a=EXCLUDED.option_a, option_b=EXCLUDED.option_b, option_c=EXCLUDED.option_c, option_d=EXCLUDED.option_d;
INSERT INTO public.quiz_2027_answer_keys (question_number, correct_option) VALUES (25, 'B') ON CONFLICT (question_number) DO UPDATE SET correct_option=EXCLUDED.correct_option;
INSERT INTO public.quiz_2027_questions (question_number, subject, question_text, option_a, option_b, option_c, option_d, marks, negative_marks) VALUES (26, 'Quantum Mechanics and Atomic Physics', 'The selection rule for the orbital angular momentum quantum number \(l\) in an electric dipole transition is', '\(\Delta l=0\)', '\(\Delta l=0,\pm 1\)', '\(\Delta l=\pm 1\)', '\(\Delta l=1\) only', 3, 0) ON CONFLICT (question_number) DO UPDATE SET subject=EXCLUDED.subject, question_text=EXCLUDED.question_text, option_a=EXCLUDED.option_a, option_b=EXCLUDED.option_b, option_c=EXCLUDED.option_c, option_d=EXCLUDED.option_d;
INSERT INTO public.quiz_2027_answer_keys (question_number, correct_option) VALUES (26, 'C') ON CONFLICT (question_number) DO UPDATE SET correct_option=EXCLUDED.correct_option;
INSERT INTO public.quiz_2027_questions (question_number, subject, question_text, option_a, option_b, option_c, option_d, marks, negative_marks) VALUES (27, 'Quantum Mechanics and Atomic Physics', 'The wave functions of a particle moving in a periodic potential are known as', 'Dirac functions', 'Einstein functions', 'Fermi functions', 'Bloch functions', 3, 0) ON CONFLICT (question_number) DO UPDATE SET subject=EXCLUDED.subject, question_text=EXCLUDED.question_text, option_a=EXCLUDED.option_a, option_b=EXCLUDED.option_b, option_c=EXCLUDED.option_c, option_d=EXCLUDED.option_d;
INSERT INTO public.quiz_2027_answer_keys (question_number, correct_option) VALUES (27, 'D') ON CONFLICT (question_number) DO UPDATE SET correct_option=EXCLUDED.correct_option;
INSERT INTO public.quiz_2027_questions (question_number, subject, question_text, option_a, option_b, option_c, option_d, marks, negative_marks) VALUES (28, 'Quantum Mechanics and Atomic Physics', 'A quantum mechanical particle of mass \(m\) is confined in a one-dimensional infinite potential box of length \(L\). The particle is initially in its ground state. If the length of the box is slowly reduced to \(L/2\), its energy', 'Remains unchanged', 'Becomes twice its original value', 'Becomes half its original value', 'Becomes four times its original value', 3, 0) ON CONFLICT (question_number) DO UPDATE SET subject=EXCLUDED.subject, question_text=EXCLUDED.question_text, option_a=EXCLUDED.option_a, option_b=EXCLUDED.option_b, option_c=EXCLUDED.option_c, option_d=EXCLUDED.option_d;
INSERT INTO public.quiz_2027_answer_keys (question_number, correct_option) VALUES (28, 'D') ON CONFLICT (question_number) DO UPDATE SET correct_option=EXCLUDED.correct_option;
INSERT INTO public.quiz_2027_questions (question_number, subject, question_text, option_a, option_b, option_c, option_d, marks, negative_marks) VALUES (29, 'Quantum Mechanics and Atomic Physics', 'The ground-state energy of a particle in a one-dimensional infinite potential box is \(0.25\,\text{eV}\). The energy of the particle in its second excited state is', '\(0.25\,\text{eV}\)', '\(1\,\text{eV}\)', '\(2.25\,\text{eV}\)', '\(79.8\,\text{eV}\)', 3, 0) ON CONFLICT (question_number) DO UPDATE SET subject=EXCLUDED.subject, question_text=EXCLUDED.question_text, option_a=EXCLUDED.option_a, option_b=EXCLUDED.option_b, option_c=EXCLUDED.option_c, option_d=EXCLUDED.option_d;
INSERT INTO public.quiz_2027_answer_keys (question_number, correct_option) VALUES (29, 'C') ON CONFLICT (question_number) DO UPDATE SET correct_option=EXCLUDED.correct_option;
INSERT INTO public.quiz_2027_questions (question_number, subject, question_text, option_a, option_b, option_c, option_d, marks, negative_marks) VALUES (30, 'Quantum Mechanics and Atomic Physics', 'The first ionization energy of helium is \(24.6\,\text{eV}\). The total energy required to remove both electrons from a helium atom in its ground state is approximately', '\(49.2\,\text{eV}\)', '\(51.8\,\text{eV}\)', '\(38.2\,\text{eV}\)', '\(78.8\,\text{eV}\)', 3, 0) ON CONFLICT (question_number) DO UPDATE SET subject=EXCLUDED.subject, question_text=EXCLUDED.question_text, option_a=EXCLUDED.option_a, option_b=EXCLUDED.option_b, option_c=EXCLUDED.option_c, option_d=EXCLUDED.option_d;
INSERT INTO public.quiz_2027_answer_keys (question_number, correct_option) VALUES (30, 'D') ON CONFLICT (question_number) DO UPDATE SET correct_option=EXCLUDED.correct_option;
INSERT INTO public.quiz_2027_questions (question_number, subject, question_text, option_a, option_b, option_c, option_d, marks, negative_marks) VALUES (31, 'Thermodynamics and Statistical Mechanics', 'Microscopic particles having integral spin do not obey', 'Fermi–Dirac statistics', 'Bose–Einstein statistics', 'Maxwell–Boltzmann statistics in the classical limit', 'Classical statistics in the high-temperature limit', 3, 0) ON CONFLICT (question_number) DO UPDATE SET subject=EXCLUDED.subject, question_text=EXCLUDED.question_text, option_a=EXCLUDED.option_a, option_b=EXCLUDED.option_b, option_c=EXCLUDED.option_c, option_d=EXCLUDED.option_d;
INSERT INTO public.quiz_2027_answer_keys (question_number, correct_option) VALUES (31, 'A') ON CONFLICT (question_number) DO UPDATE SET correct_option=EXCLUDED.correct_option;
INSERT INTO public.quiz_2027_questions (question_number, subject, question_text, option_a, option_b, option_c, option_d, marks, negative_marks) VALUES (32, 'Thermodynamics and Statistical Mechanics', 'The heat capacity at constant volume of a photon gas in a blackbody enclosure is proportional to', '\(T^2\)', '\(T\)', '\(T^4\)', '\(T^3\)', 3, 0) ON CONFLICT (question_number) DO UPDATE SET subject=EXCLUDED.subject, question_text=EXCLUDED.question_text, option_a=EXCLUDED.option_a, option_b=EXCLUDED.option_b, option_c=EXCLUDED.option_c, option_d=EXCLUDED.option_d;
INSERT INTO public.quiz_2027_answer_keys (question_number, correct_option) VALUES (32, 'D') ON CONFLICT (question_number) DO UPDATE SET correct_option=EXCLUDED.correct_option;
INSERT INTO public.quiz_2027_questions (question_number, subject, question_text, option_a, option_b, option_c, option_d, marks, negative_marks) VALUES (33, 'Thermodynamics and Statistical Mechanics', 'The Fermi wave vector \(k_F\) of a three-dimensional free electron gas of number density \(n\) at absolute zero temperature is proportional to', '\(n^{1/2}\)', '\(n^{2/3}\)', '\(n^{1/3}\)', '\(n\)', 3, 0) ON CONFLICT (question_number) DO UPDATE SET subject=EXCLUDED.subject, question_text=EXCLUDED.question_text, option_a=EXCLUDED.option_a, option_b=EXCLUDED.option_b, option_c=EXCLUDED.option_c, option_d=EXCLUDED.option_d;
INSERT INTO public.quiz_2027_answer_keys (question_number, correct_option) VALUES (33, 'C') ON CONFLICT (question_number) DO UPDATE SET correct_option=EXCLUDED.correct_option;
INSERT INTO public.quiz_2027_questions (question_number, subject, question_text, option_a, option_b, option_c, option_d, marks, negative_marks) VALUES (34, 'Thermodynamics and Statistical Mechanics', 'A system consisting of two particles confined to a one-dimensional box has a phase-space dimension of', '\(2\)', '\(4\)', '\(6\)', '\(12\)', 3, 0) ON CONFLICT (question_number) DO UPDATE SET subject=EXCLUDED.subject, question_text=EXCLUDED.question_text, option_a=EXCLUDED.option_a, option_b=EXCLUDED.option_b, option_c=EXCLUDED.option_c, option_d=EXCLUDED.option_d;
INSERT INTO public.quiz_2027_answer_keys (question_number, correct_option) VALUES (34, 'B') ON CONFLICT (question_number) DO UPDATE SET correct_option=EXCLUDED.correct_option;
INSERT INTO public.quiz_2027_questions (question_number, subject, question_text, option_a, option_b, option_c, option_d, marks, negative_marks) VALUES (35, 'Thermodynamics and Statistical Mechanics', 'The temperature of a blackbody enclosure of fixed volume is doubled. The total number of photons inside the enclosure increases by a factor of', '\(2\)', '\(4\)', '\(8\)', '\(16\)', 3, 0) ON CONFLICT (question_number) DO UPDATE SET subject=EXCLUDED.subject, question_text=EXCLUDED.question_text, option_a=EXCLUDED.option_a, option_b=EXCLUDED.option_b, option_c=EXCLUDED.option_c, option_d=EXCLUDED.option_d;
INSERT INTO public.quiz_2027_answer_keys (question_number, correct_option) VALUES (35, 'C') ON CONFLICT (question_number) DO UPDATE SET correct_option=EXCLUDED.correct_option;
INSERT INTO public.quiz_2027_questions (question_number, subject, question_text, option_a, option_b, option_c, option_d, marks, negative_marks) VALUES (36, 'Thermodynamics and Statistical Mechanics', 'The efficiency of a Carnot engine operating between absolute temperatures \(T_1\) and \(T_2\), where \(T_1>T_2\), is', '\(1+\dfrac{T_2}{T_1}\)', '\(1+\dfrac{T_1}{T_2}\)', '\(1-\dfrac{T_1}{T_2}\)', '\(1-\dfrac{T_2}{T_1}\)', 3, 0) ON CONFLICT (question_number) DO UPDATE SET subject=EXCLUDED.subject, question_text=EXCLUDED.question_text, option_a=EXCLUDED.option_a, option_b=EXCLUDED.option_b, option_c=EXCLUDED.option_c, option_d=EXCLUDED.option_d;
INSERT INTO public.quiz_2027_answer_keys (question_number, correct_option) VALUES (36, 'D') ON CONFLICT (question_number) DO UPDATE SET correct_option=EXCLUDED.correct_option;
INSERT INTO public.quiz_2027_questions (question_number, subject, question_text, option_a, option_b, option_c, option_d, marks, negative_marks) VALUES (37, 'Electronics, Experimental Physics and Solid State Physics', 'The magnitude of the roll-off of a first-order low-pass filter is', '\(20\,\text{dB/decade}\)', '\(40\,\text{dB/decade}\)', '\(60\,\text{dB/decade}\)', '\(80\,\text{dB/decade}\)', 3, 0) ON CONFLICT (question_number) DO UPDATE SET subject=EXCLUDED.subject, question_text=EXCLUDED.question_text, option_a=EXCLUDED.option_a, option_b=EXCLUDED.option_b, option_c=EXCLUDED.option_c, option_d=EXCLUDED.option_d;
INSERT INTO public.quiz_2027_answer_keys (question_number, correct_option) VALUES (37, 'A') ON CONFLICT (question_number) DO UPDATE SET correct_option=EXCLUDED.correct_option;
INSERT INTO public.quiz_2027_questions (question_number, subject, question_text, option_a, option_b, option_c, option_d, marks, negative_marks) VALUES (38, 'Electronics, Experimental Physics and Solid State Physics', 'X-rays are', 'Electromagnetic radiation of high frequency', 'Electromagnetic radiation of low frequency', 'Beams of electrons', 'Beams of positive ions', 3, 0) ON CONFLICT (question_number) DO UPDATE SET subject=EXCLUDED.subject, question_text=EXCLUDED.question_text, option_a=EXCLUDED.option_a, option_b=EXCLUDED.option_b, option_c=EXCLUDED.option_c, option_d=EXCLUDED.option_d;
INSERT INTO public.quiz_2027_answer_keys (question_number, correct_option) VALUES (38, 'A') ON CONFLICT (question_number) DO UPDATE SET correct_option=EXCLUDED.correct_option;
INSERT INTO public.quiz_2027_questions (question_number, subject, question_text, option_a, option_b, option_c, option_d, marks, negative_marks) VALUES (39, 'Electronics, Experimental Physics and Solid State Physics', 'Maximum power is transferred from a resistive source to a resistive load when', 'The source resistance is twice the load resistance', 'The source resistance is equal to the load resistance', 'The source resistance is half the load resistance', 'The source resistance is negligible compared with the load resistance', 3, 0) ON CONFLICT (question_number) DO UPDATE SET subject=EXCLUDED.subject, question_text=EXCLUDED.question_text, option_a=EXCLUDED.option_a, option_b=EXCLUDED.option_b, option_c=EXCLUDED.option_c, option_d=EXCLUDED.option_d;
INSERT INTO public.quiz_2027_answer_keys (question_number, correct_option) VALUES (39, 'B') ON CONFLICT (question_number) DO UPDATE SET correct_option=EXCLUDED.correct_option;
INSERT INTO public.quiz_2027_questions (question_number, subject, question_text, option_a, option_b, option_c, option_d, marks, negative_marks) VALUES (40, 'Electronics, Experimental Physics and Solid State Physics', 'Metallic tungsten has a body-centred cubic (BCC) crystal structure. Its X-ray diffraction pattern does not contain the Bragg peak corresponding to', '\((111)\)', '\((200)\)', '\((110)\)', '\((222)\)', 3, 0) ON CONFLICT (question_number) DO UPDATE SET subject=EXCLUDED.subject, question_text=EXCLUDED.question_text, option_a=EXCLUDED.option_a, option_b=EXCLUDED.option_b, option_c=EXCLUDED.option_c, option_d=EXCLUDED.option_d;
INSERT INTO public.quiz_2027_answer_keys (question_number, correct_option) VALUES (40, 'A') ON CONFLICT (question_number) DO UPDATE SET correct_option=EXCLUDED.correct_option;
