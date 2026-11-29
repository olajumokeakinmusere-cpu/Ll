-- =============================================================================
-- LinguaLearn Supabase PostgreSQL Schema, Triggers, RPCs, RLS & Storage
-- =============================================================================
-- Idempotent, non-destructive schema script designed for Supabase SQL Editor.
-- Does NOT contain DROP TABLE, DROP SCHEMA, or TRUNCATE statements.
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 1. CORE TABLES, CONSTRAINTS & FOREIGN KEYS
-- -----------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.learning_levels (
  id text PRIMARY KEY CHECK (id IN ('beginner', 'intermediate', 'advanced')),
  title text NOT NULL CHECK (length(trim(title)) >= 2),
  cefr text NOT NULL CHECK (length(trim(cefr)) >= 2),
  description text NOT NULL,
  is_active boolean NOT NULL DEFAULT true,
  sort_order integer NOT NULL CHECK (sort_order >= 1),
  updated_at timestamptz NOT NULL DEFAULT pg_catalog.now()
);

INSERT INTO public.learning_levels (id, title, cefr, description, is_active, sort_order)
VALUES
  (
    'beginner',
    'Beginner',
    'A1 – A2',
    'Build a clear foundation in everyday English vocabulary, sentence structure, and essential communication.',
    true,
    1
  ),
  (
    'intermediate',
    'Intermediate',
    'B1 – B2',
    'Strengthen grammatical accuracy, reading fluency, and confident expression for academic and workplace settings.',
    true,
    2
  ),
  (
    'advanced',
    'Advanced',
    'C1 – C2',
    'Master nuanced rhetoric, formal writing, idioms, and executive-level English proficiency.',
    true,
    3
  )
ON CONFLICT (id) DO NOTHING;

-- Profiles preserve user identity and historical auditability even if an
-- auth.users record is removed (auth_user_id becomes NULL; status becomes DEACTIVATED).
CREATE TABLE IF NOT EXISTS public.profiles (
  id uuid PRIMARY KEY,
  auth_user_id uuid UNIQUE REFERENCES auth.users(id) ON DELETE SET NULL,
  full_name text NOT NULL CHECK (length(trim(full_name)) >= 2),
  email text NOT NULL UNIQUE,
  role text NOT NULL DEFAULT 'STUDENT' CHECK (role IN ('STUDENT', 'INSTRUCTOR', 'ADMINISTRATOR')),
  status text NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'SUSPENDED', 'DEACTIVATED')),
  learning_level text NOT NULL DEFAULT 'beginner' REFERENCES public.learning_levels(id) ON DELETE RESTRICT,
  bio text NOT NULL DEFAULT '' CHECK (length(bio) <= 400),
  avatar_url text NOT NULL DEFAULT '',
  avatar_path text,
  badges text[] NOT NULL DEFAULT '{}'::text[],
  completed_lesson_ids text[] NOT NULL DEFAULT '{}'::text[],
  deactivated_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT pg_catalog.now(),
  updated_at timestamptz NOT NULL DEFAULT pg_catalog.now()
);

CREATE TABLE IF NOT EXISTS public.courses (
  id text PRIMARY KEY,
  title text NOT NULL CHECK (length(trim(title)) >= 2),
  level_id text NOT NULL REFERENCES public.learning_levels(id) ON DELETE RESTRICT,
  description text NOT NULL,
  instructor_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  instructor_name text NOT NULL,
  thumbnail_url text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'PUBLISHED' CHECK (status IN ('PUBLISHED', 'DRAFT', 'ARCHIVED')),
  estimated_hours text NOT NULL DEFAULT '6 hours',
  created_at timestamptz NOT NULL DEFAULT pg_catalog.now(),
  updated_at timestamptz NOT NULL DEFAULT pg_catalog.now()
);

CREATE TABLE IF NOT EXISTS public.course_instructors (
  course_id text NOT NULL REFERENCES public.courses(id) ON DELETE RESTRICT,
  instructor_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  assigned_by uuid REFERENCES public.profiles(id) ON DELETE RESTRICT,
  assigned_at timestamptz NOT NULL DEFAULT pg_catalog.now(),
  PRIMARY KEY (course_id, instructor_id)
);

CREATE TABLE IF NOT EXISTS public.lessons (
  id text PRIMARY KEY,
  course_id text NOT NULL REFERENCES public.courses(id) ON DELETE RESTRICT,
  level_id text NOT NULL REFERENCES public.learning_levels(id) ON DELETE RESTRICT,
  number text NOT NULL,
  sort_order integer NOT NULL DEFAULT 1,
  title text NOT NULL CHECK (length(trim(title)) >= 2),
  duration text NOT NULL DEFAULT '15 min',
  focus text NOT NULL DEFAULT 'Core Skill',
  summary text NOT NULL,
  lesson_notes text NOT NULL DEFAULT '',
  grammar_point text NOT NULL DEFAULT '',
  pattern text NOT NULL DEFAULT '',
  video_url text NOT NULL DEFAULT '',
  video_storage_path text,
  examples jsonb NOT NULL DEFAULT '[]'::jsonb,
  practice_questions jsonb NOT NULL DEFAULT '[]'::jsonb,
  instructor_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  created_at timestamptz NOT NULL DEFAULT pg_catalog.now(),
  updated_at timestamptz NOT NULL DEFAULT pg_catalog.now()
);

CREATE TABLE IF NOT EXISTS public.materials (
  id text PRIMARY KEY,
  course_id text NOT NULL REFERENCES public.courses(id) ON DELETE RESTRICT,
  lesson_id text REFERENCES public.lessons(id) ON DELETE SET NULL,
  level_id text NOT NULL REFERENCES public.learning_levels(id) ON DELETE RESTRICT,
  title text NOT NULL CHECK (length(trim(title)) >= 2),
  description text NOT NULL DEFAULT '',
  file_name text NOT NULL,
  file_type text NOT NULL,
  file_size_bytes bigint NOT NULL CHECK (file_size_bytes > 0 AND file_size_bytes <= 5242880),
  storage_path text,
  resource_url text NOT NULL DEFAULT '',
  uploaded_by uuid NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  uploaded_by_name text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT pg_catalog.now()
);

-- Publicly readable assessment metadata for enrolled students (NO correctIndex stored here)
CREATE TABLE IF NOT EXISTS public.assessments (
  id text PRIMARY KEY,
  course_id text NOT NULL REFERENCES public.courses(id) ON DELETE RESTRICT,
  lesson_id text REFERENCES public.lessons(id) ON DELETE SET NULL,
  level_id text NOT NULL REFERENCES public.learning_levels(id) ON DELETE RESTRICT,
  title text NOT NULL CHECK (length(trim(title)) >= 2),
  type text NOT NULL CHECK (type IN ('QUIZ', 'ASSIGNMENT')),
  instructions text NOT NULL,
  due_date text,
  max_score integer NOT NULL CHECK (max_score > 0 AND max_score <= 1000),
  questions jsonb NOT NULL DEFAULT '[]'::jsonb,
  instructor_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  created_at timestamptz NOT NULL DEFAULT pg_catalog.now(),
  updated_at timestamptz NOT NULL DEFAULT pg_catalog.now()
);

-- Separated quiz answer keys: strictly hidden from students via RLS
CREATE TABLE IF NOT EXISTS public.assessment_answer_keys (
  assessment_id text PRIMARY KEY REFERENCES public.assessments(id) ON DELETE RESTRICT,
  course_id text NOT NULL REFERENCES public.courses(id) ON DELETE RESTRICT,
  correct_answers jsonb NOT NULL DEFAULT '[]'::jsonb,
  updated_at timestamptz NOT NULL DEFAULT pg_catalog.now()
);

CREATE TABLE IF NOT EXISTS public.enrollments (
  id text PRIMARY KEY,
  student_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  student_name text NOT NULL,
  course_id text NOT NULL REFERENCES public.courses(id) ON DELETE RESTRICT,
  level_id text NOT NULL REFERENCES public.learning_levels(id) ON DELETE RESTRICT,
  status text NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'COMPLETED', 'DROPPED')),
  progress_percent integer NOT NULL DEFAULT 0 CHECK (progress_percent >= 0 AND progress_percent <= 100),
  last_accessed_at timestamptz NOT NULL DEFAULT pg_catalog.now(),
  enrolled_at timestamptz NOT NULL DEFAULT pg_catalog.now(),
  updated_at timestamptz NOT NULL DEFAULT pg_catalog.now(),
  UNIQUE (student_id, course_id)
);

CREATE TABLE IF NOT EXISTS public.lesson_completions (
  id uuid PRIMARY KEY DEFAULT pg_catalog.gen_random_uuid(),
  student_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  course_id text NOT NULL REFERENCES public.courses(id) ON DELETE RESTRICT,
  lesson_id text NOT NULL REFERENCES public.lessons(id) ON DELETE RESTRICT,
  completed_at timestamptz NOT NULL DEFAULT pg_catalog.now(),
  UNIQUE (student_id, lesson_id)
);

CREATE TABLE IF NOT EXISTS public.submissions (
  id text PRIMARY KEY,
  assessment_id text NOT NULL REFERENCES public.assessments(id) ON DELETE RESTRICT,
  assessment_title text NOT NULL,
  assessment_type text NOT NULL CHECK (assessment_type IN ('QUIZ', 'ASSIGNMENT')),
  course_id text NOT NULL REFERENCES public.courses(id) ON DELETE RESTRICT,
  level_id text NOT NULL REFERENCES public.learning_levels(id) ON DELETE RESTRICT,
  student_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  student_name text NOT NULL,
  written_response text NOT NULL DEFAULT '',
  answers jsonb NOT NULL DEFAULT '[]'::jsonb,
  question_responses jsonb NOT NULL DEFAULT '[]'::jsonb,
  attachment_path text,
  attachment_name text NOT NULL DEFAULT '',
  attachment_type text NOT NULL DEFAULT '',
  score numeric(7,2) NOT NULL DEFAULT 0 CHECK (score >= 0),
  max_score integer NOT NULL CHECK (max_score > 0),
  status text NOT NULL DEFAULT 'SUBMITTED' CHECK (status IN ('SUBMITTED', 'GRADED')),
  feedback text NOT NULL DEFAULT '',
  graded_by text NOT NULL DEFAULT '',
  graded_by_id uuid REFERENCES public.profiles(id) ON DELETE RESTRICT,
  submitted_at timestamptz NOT NULL DEFAULT pg_catalog.now(),
  graded_at timestamptz,
  CONSTRAINT submissions_score_lte_max CHECK (score <= max_score),
  UNIQUE (student_id, assessment_id)
);

CREATE TABLE IF NOT EXISTS public.certificates (
  id text PRIMARY KEY,
  student_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  student_name text NOT NULL,
  course_id text NOT NULL REFERENCES public.courses(id) ON DELETE RESTRICT,
  course_title text NOT NULL,
  level_id text NOT NULL REFERENCES public.learning_levels(id) ON DELETE RESTRICT,
  verification_code text NOT NULL UNIQUE,
  status text NOT NULL DEFAULT 'VALID' CHECK (status IN ('VALID', 'REVOKED')),
  issued_at timestamptz NOT NULL DEFAULT pg_catalog.now(),
  revoked_at timestamptz,
  revoked_by uuid REFERENCES public.profiles(id) ON DELETE RESTRICT,
  revocation_reason text,
  CONSTRAINT certificates_revocation_integrity CHECK (
    (status = 'VALID' AND revoked_at IS NULL AND revoked_by IS NULL AND revocation_reason IS NULL)
    OR
    (status = 'REVOKED' AND revoked_at IS NOT NULL AND revoked_by IS NOT NULL AND length(trim(coalesce(revocation_reason, ''))) >= 5)
  )
);

-- Immutable administrative audit trail
CREATE TABLE IF NOT EXISTS public.admin_audit_log (
  id uuid PRIMARY KEY DEFAULT pg_catalog.gen_random_uuid(),
  actor_id uuid REFERENCES public.profiles(id) ON DELETE RESTRICT,
  actor_role text NOT NULL,
  action text NOT NULL,
  entity_type text NOT NULL,
  entity_id text NOT NULL,
  target_user_id uuid REFERENCES public.profiles(id) ON DELETE RESTRICT,
  details jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT pg_catalog.now()
);

-- Admin-only staging table to preserve historical Firebase user metadata safely
CREATE TABLE IF NOT EXISTS public.legacy_firebase_migrations (
  id uuid PRIMARY KEY DEFAULT pg_catalog.gen_random_uuid(),
  firebase_uid text NOT NULL UNIQUE,
  email text NOT NULL,
  full_name text NOT NULL,
  legacy_role text NOT NULL CHECK (legacy_role IN ('STUDENT', 'INSTRUCTOR', 'ADMINISTRATOR')),
  legacy_status text NOT NULL CHECK (legacy_status IN ('ACTIVE', 'SUSPENDED')),
  learning_level text NOT NULL DEFAULT 'beginner' REFERENCES public.learning_levels(id) ON DELETE RESTRICT,
  bio text NOT NULL DEFAULT '',
  badges text[] NOT NULL DEFAULT '{}'::text[],
  completed_lesson_ids text[] NOT NULL DEFAULT '{}'::text[],
  migrated_profile_id uuid REFERENCES public.profiles(id) ON DELETE RESTRICT,
  legacy_snapshot jsonb NOT NULL DEFAULT '{}'::jsonb,
  imported_by uuid REFERENCES public.profiles(id) ON DELETE RESTRICT,
  imported_at timestamptz NOT NULL DEFAULT pg_catalog.now(),
  claimed_at timestamptz
);

-- Additive idempotent column upgrades for pre-existing installations
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS avatar_url text NOT NULL DEFAULT '';
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS avatar_path text;

ALTER TABLE public.courses ADD COLUMN IF NOT EXISTS thumbnail_url text NOT NULL DEFAULT '';

ALTER TABLE public.lessons ADD COLUMN IF NOT EXISTS sort_order integer NOT NULL DEFAULT 1;
ALTER TABLE public.lessons ADD COLUMN IF NOT EXISTS lesson_notes text NOT NULL DEFAULT '';
ALTER TABLE public.lessons ADD COLUMN IF NOT EXISTS video_url text NOT NULL DEFAULT '';
ALTER TABLE public.lessons ADD COLUMN IF NOT EXISTS video_storage_path text;
ALTER TABLE public.lessons ADD COLUMN IF NOT EXISTS practice_questions jsonb NOT NULL DEFAULT '[]'::jsonb;

ALTER TABLE public.materials ADD COLUMN IF NOT EXISTS lesson_id text REFERENCES public.lessons(id) ON DELETE SET NULL;
ALTER TABLE public.assessments ADD COLUMN IF NOT EXISTS lesson_id text REFERENCES public.lessons(id) ON DELETE SET NULL;

ALTER TABLE public.enrollments ADD COLUMN IF NOT EXISTS status text NOT NULL DEFAULT 'ACTIVE';
ALTER TABLE public.enrollments ADD COLUMN IF NOT EXISTS last_accessed_at timestamptz NOT NULL DEFAULT pg_catalog.now();

ALTER TABLE public.submissions ADD COLUMN IF NOT EXISTS question_responses jsonb NOT NULL DEFAULT '[]'::jsonb;
ALTER TABLE public.submissions ADD COLUMN IF NOT EXISTS attachment_path text;
ALTER TABLE public.submissions ADD COLUMN IF NOT EXISTS attachment_name text NOT NULL DEFAULT '';
ALTER TABLE public.submissions ADD COLUMN IF NOT EXISTS attachment_type text NOT NULL DEFAULT '';

-- -----------------------------------------------------------------------------
-- 2. INDEXES FOR INTEGRITY & QUERY PERFORMANCE
-- -----------------------------------------------------------------------------

CREATE INDEX IF NOT EXISTS idx_profiles_role_status
  ON public.profiles (role, status);

CREATE INDEX IF NOT EXISTS idx_profiles_email_lower
  ON public.profiles (lower(email));

CREATE INDEX IF NOT EXISTS idx_courses_level_status
  ON public.courses (level_id, status);

CREATE INDEX IF NOT EXISTS idx_courses_instructor_id
  ON public.courses (instructor_id);

CREATE INDEX IF NOT EXISTS idx_course_instructors_instructor_id
  ON public.course_instructors (instructor_id);

CREATE INDEX IF NOT EXISTS idx_lessons_course_id
  ON public.lessons (course_id);

CREATE INDEX IF NOT EXISTS idx_lessons_course_order
  ON public.lessons (course_id, sort_order, number);

CREATE INDEX IF NOT EXISTS idx_lessons_level_id
  ON public.lessons (level_id);

CREATE INDEX IF NOT EXISTS idx_materials_course_id
  ON public.materials (course_id);

CREATE INDEX IF NOT EXISTS idx_materials_lesson_id
  ON public.materials (lesson_id);

CREATE INDEX IF NOT EXISTS idx_assessments_course_id
  ON public.assessments (course_id);

CREATE INDEX IF NOT EXISTS idx_assessments_lesson_id
  ON public.assessments (lesson_id);

CREATE INDEX IF NOT EXISTS idx_answer_keys_course_id
  ON public.assessment_answer_keys (course_id);

CREATE INDEX IF NOT EXISTS idx_enrollments_student_id
  ON public.enrollments (student_id);

CREATE INDEX IF NOT EXISTS idx_enrollments_course_id
  ON public.enrollments (course_id);

CREATE INDEX IF NOT EXISTS idx_lesson_completions_student_course
  ON public.lesson_completions (student_id, course_id);

CREATE INDEX IF NOT EXISTS idx_lesson_completions_lesson_id
  ON public.lesson_completions (lesson_id);

CREATE INDEX IF NOT EXISTS idx_submissions_course_status
  ON public.submissions (course_id, status);

CREATE INDEX IF NOT EXISTS idx_submissions_student_id
  ON public.submissions (student_id);

CREATE INDEX IF NOT EXISTS idx_submissions_assessment_id
  ON public.submissions (assessment_id);

CREATE INDEX IF NOT EXISTS idx_certificates_student_id
  ON public.certificates (student_id);

CREATE INDEX IF NOT EXISTS idx_certificates_course_id
  ON public.certificates (course_id);

CREATE UNIQUE INDEX IF NOT EXISTS idx_certificates_unique_valid_student_course
  ON public.certificates (student_id, course_id)
  WHERE status = 'VALID';

CREATE INDEX IF NOT EXISTS idx_admin_audit_log_created_at
  ON public.admin_audit_log (created_at DESC);

CREATE INDEX IF NOT EXISTS idx_admin_audit_log_actor_id
  ON public.admin_audit_log (actor_id);

CREATE INDEX IF NOT EXISTS idx_admin_audit_log_target_user_id
  ON public.admin_audit_log (target_user_id);

CREATE INDEX IF NOT EXISTS idx_legacy_migrations_email_lower
  ON public.legacy_firebase_migrations (lower(email));

-- -----------------------------------------------------------------------------
-- 3. SECURITY DEFINER AUTHORISATION HELPERS (Fixed safe search_path)
-- -----------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.current_user_role()
RETURNS text
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT p.role
  FROM public.profiles p
  WHERE p.id = auth.uid()
    AND p.status = 'ACTIVE'
  LIMIT 1;
$$;

REVOKE ALL ON FUNCTION public.current_user_role() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.current_user_role() TO authenticated;

CREATE OR REPLACE FUNCTION public.is_active_user()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles p
    WHERE p.id = auth.uid()
      AND p.status = 'ACTIVE'
  );
$$;

REVOKE ALL ON FUNCTION public.is_active_user() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_active_user() TO authenticated;

CREATE OR REPLACE FUNCTION public.is_active_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles p
    WHERE p.id = auth.uid()
      AND p.role = 'ADMINISTRATOR'
      AND p.status = 'ACTIVE'
  );
$$;

REVOKE ALL ON FUNCTION public.is_active_admin() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_active_admin() TO anon, authenticated;

CREATE OR REPLACE FUNCTION public.is_course_instructor(p_course_id text)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles p
    WHERE p.id = auth.uid()
      AND p.role = 'INSTRUCTOR'
      AND p.status = 'ACTIVE'
      AND (
        EXISTS (
          SELECT 1
          FROM public.course_instructors ci
          WHERE ci.course_id = p_course_id
            AND ci.instructor_id = auth.uid()
        )
        OR EXISTS (
          SELECT 1
          FROM public.courses c
          WHERE c.id = p_course_id
            AND c.instructor_id = auth.uid()
        )
      )
  );
$$;

REVOKE ALL ON FUNCTION public.is_course_instructor(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_course_instructor(text) TO anon, authenticated;

CREATE OR REPLACE FUNCTION public.is_enrolled_student(p_course_id text)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.enrollments e
    JOIN public.profiles p ON p.id = e.student_id
    WHERE e.course_id = p_course_id
      AND e.student_id = auth.uid()
      AND p.status = 'ACTIVE'
  );
$$;

REVOKE ALL ON FUNCTION public.is_enrolled_student(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_enrolled_student(text) TO authenticated;

-- -----------------------------------------------------------------------------
-- 4. AUTHENTICATION & PROFILE LIFECYCLE TRIGGERS
-- -----------------------------------------------------------------------------

-- Always provisions new signups strictly as STUDENT.
-- Never grants ADMINISTRATOR or INSTRUCTOR privileges via signup metadata or email.
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_full_name text;
  v_level text;
  v_email text;
BEGIN
  v_email := lower(trim(coalesce(NEW.email, '')));
  v_full_name := trim(coalesce(
    NEW.raw_user_meta_data ->> 'full_name',
    NEW.raw_user_meta_data ->> 'name',
    split_part(v_email, '@', 1),
    'LinguaLearn Learner'
  ));

  IF length(v_full_name) < 2 THEN
    v_full_name := 'LinguaLearn Learner';
  END IF;

  v_level := lower(trim(coalesce(NEW.raw_user_meta_data ->> 'learning_level', 'beginner')));
  IF v_level NOT IN ('beginner', 'intermediate', 'advanced') THEN
    v_level := 'beginner';
  END IF;

  INSERT INTO public.profiles (
    id,
    auth_user_id,
    full_name,
    email,
    role,
    status,
    learning_level,
    bio,
    badges,
    completed_lesson_ids
  )
  VALUES (
    NEW.id,
    NEW.id,
    v_full_name,
    v_email,
    'STUDENT',
    'ACTIVE',
    v_level,
    '',
    '{}'::text[],
    '{}'::text[]
  )
  ON CONFLICT (id) DO NOTHING;

  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- Preserves profile & all historical learning records if an auth.users row is deleted.
CREATE OR REPLACE FUNCTION public.handle_auth_user_deleted()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  PERFORM pg_catalog.set_config('lingualearn.internal_profile_op', 'true', true);

  UPDATE public.profiles
  SET status = 'DEACTIVATED',
      deactivated_at = COALESCE(deactivated_at, pg_catalog.now()),
      updated_at = pg_catalog.now()
  WHERE id = OLD.id;

  PERFORM pg_catalog.set_config('lingualearn.internal_profile_op', 'false', true);
  RETURN OLD;
END;
$$;

REVOKE ALL ON FUNCTION public.handle_auth_user_deleted() FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE TRIGGER on_auth_user_deleted
  AFTER DELETE ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_auth_user_deleted();

-- Enforces column-level protection on profiles
CREATE OR REPLACE FUNCTION public.guard_profile_update()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_internal boolean;
  v_sql_console boolean;
  v_is_admin boolean;
BEGIN
  v_internal := pg_catalog.current_setting('lingualearn.internal_profile_op', true) = 'true';
  v_sql_console := (auth.uid() IS NULL AND current_user IN ('postgres', 'supabase_admin', 'supabase_auth_admin'));
  v_is_admin := public.is_active_admin();

  IF NEW.id IS DISTINCT FROM OLD.id
     OR NEW.created_at IS DISTINCT FROM OLD.created_at THEN
    RAISE EXCEPTION 'Profile immutable identifiers cannot be modified.' USING ERRCODE = '42501';
  END IF;

  -- Allow PostgreSQL FK ON DELETE SET NULL from auth.users when no client JWT is active
  IF auth.uid() IS NULL
     AND OLD.auth_user_id IS NOT NULL
     AND NEW.auth_user_id IS NULL
     AND NEW.role IS NOT DISTINCT FROM OLD.role
     AND NEW.status IS NOT DISTINCT FROM OLD.status
     AND NEW.email IS NOT DISTINCT FROM OLD.email
     AND NEW.full_name IS NOT DISTINCT FROM OLD.full_name
     AND NEW.learning_level IS NOT DISTINCT FROM OLD.learning_level
     AND NEW.bio IS NOT DISTINCT FROM OLD.bio
     AND NEW.avatar_url IS NOT DISTINCT FROM OLD.avatar_url
     AND NEW.avatar_path IS NOT DISTINCT FROM OLD.avatar_path
     AND NEW.badges IS NOT DISTINCT FROM OLD.badges
     AND NEW.completed_lesson_ids IS NOT DISTINCT FROM OLD.completed_lesson_ids THEN
    NEW.updated_at := pg_catalog.now();
    RETURN NEW;
  END IF;

  -- Block clients from clearing or altering auth_user_id directly
  IF NEW.auth_user_id IS DISTINCT FROM OLD.auth_user_id
     AND NOT (v_internal OR v_sql_console) THEN
    RAISE EXCEPTION 'auth_user_id cannot be modified directly.' USING ERRCODE = '42501';
  END IF;

  IF v_internal THEN
    NEW.updated_at := pg_catalog.now();
    RETURN NEW;
  END IF;

  IF NOT (v_is_admin OR v_sql_console) THEN
    -- Ordinary user self-update checks
    IF OLD.id IS DISTINCT FROM auth.uid() OR OLD.status <> 'ACTIVE' THEN
      RAISE EXCEPTION 'Forbidden: cannot update this profile.' USING ERRCODE = '42501';
    END IF;

    IF NEW.role IS DISTINCT FROM OLD.role
       OR NEW.status IS DISTINCT FROM OLD.status
       OR NEW.email IS DISTINCT FROM OLD.email
       OR NEW.badges IS DISTINCT FROM OLD.badges
       OR NEW.completed_lesson_ids IS DISTINCT FROM OLD.completed_lesson_ids
       OR NEW.deactivated_at IS DISTINCT FROM OLD.deactivated_at THEN
      RAISE EXCEPTION 'Forbidden: role, status, email, badges, and verified progress cannot be modified by users.' USING ERRCODE = '42501';
    END IF;
  ELSE
    -- Admin / SQL-console safety checks
    IF v_is_admin AND OLD.id = auth.uid() AND (NEW.role <> 'ADMINISTRATOR' OR NEW.status <> 'ACTIVE') THEN
      RAISE EXCEPTION 'Administrators cannot demote, suspend, or deactivate their own active account.' USING ERRCODE = '42501';
    END IF;

    IF NEW.status = 'DEACTIVATED' AND OLD.status <> 'DEACTIVATED' THEN
      NEW.deactivated_at := COALESCE(NEW.deactivated_at, pg_catalog.now());
    ELSIF NEW.status = 'ACTIVE' THEN
      NEW.deactivated_at := NULL;
    END IF;
  END IF;

  NEW.updated_at := pg_catalog.now();
  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.guard_profile_update() FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE TRIGGER trg_guard_profile_update
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.guard_profile_update();

-- -----------------------------------------------------------------------------
-- 5. IMMUTABLE AUDIT LOGGING TRIGGERS & GUARDS
-- -----------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.prevent_audit_log_mutation()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  RAISE EXCEPTION 'Audit log entries are immutable and cannot be updated or deleted.' USING ERRCODE = '42501';
END;
$$;

REVOKE ALL ON FUNCTION public.prevent_audit_log_mutation() FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE TRIGGER trg_prevent_audit_log_mutation
  BEFORE UPDATE OR DELETE ON public.admin_audit_log
  FOR EACH ROW
  EXECUTE FUNCTION public.prevent_audit_log_mutation();

CREATE OR REPLACE FUNCTION public.audit_profile_changes()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_actor_id uuid;
  v_actor_role text;
BEGIN
  v_actor_id := auth.uid();
  IF v_actor_id IS NOT NULL THEN
    SELECT p.role INTO v_actor_role FROM public.profiles p WHERE p.id = v_actor_id;
  END IF;
  v_actor_role := COALESCE(v_actor_role, 'SYSTEM_SQL_ADMIN');

  IF NEW.role IS DISTINCT FROM OLD.role THEN
    INSERT INTO public.admin_audit_log (
      actor_id,
      actor_role,
      action,
      entity_type,
      entity_id,
      target_user_id,
      details
    )
    VALUES (
      v_actor_id,
      v_actor_role,
      CASE
        WHEN NEW.role = 'INSTRUCTOR' AND OLD.role <> 'INSTRUCTOR' THEN 'INSTRUCTOR_PROVISIONED'
        WHEN NEW.role = 'ADMINISTRATOR' AND OLD.role <> 'ADMINISTRATOR' THEN 'ADMIN_PROVISIONED'
        ELSE 'USER_ROLE_CHANGED'
      END,
      'profile',
      NEW.id::text,
      NEW.id,
      jsonb_build_object(
        'old_role', OLD.role,
        'new_role', NEW.role,
        'target_email', NEW.email
      )
    );
  END IF;

  IF NEW.status IS DISTINCT FROM OLD.status THEN
    INSERT INTO public.admin_audit_log (
      actor_id,
      actor_role,
      action,
      entity_type,
      entity_id,
      target_user_id,
      details
    )
    VALUES (
      v_actor_id,
      v_actor_role,
      'USER_STATUS_CHANGED',
      'profile',
      NEW.id::text,
      NEW.id,
      jsonb_build_object(
        'old_status', OLD.status,
        'new_status', NEW.status,
        'target_email', NEW.email
      )
    );
  END IF;

  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.audit_profile_changes() FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE TRIGGER trg_audit_profile_changes
  AFTER UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.audit_profile_changes();

CREATE OR REPLACE FUNCTION public.auto_assign_course_instructor()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  INSERT INTO public.course_instructors (course_id, instructor_id, assigned_by)
  VALUES (NEW.id, NEW.instructor_id, auth.uid())
  ON CONFLICT (course_id, instructor_id) DO NOTHING;
  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.auto_assign_course_instructor() FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE TRIGGER trg_auto_assign_course_instructor
  AFTER INSERT OR UPDATE OF instructor_id ON public.courses
  FOR EACH ROW
  EXECUTE FUNCTION public.auto_assign_course_instructor();

-- Prevent non-admin instructors from reassigning primary course ownership
CREATE OR REPLACE FUNCTION public.guard_course_update()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  IF NEW.id IS DISTINCT FROM OLD.id
     OR NEW.created_at IS DISTINCT FROM OLD.created_at THEN
    RAISE EXCEPTION 'Course immutable identifiers cannot be modified.' USING ERRCODE = '42501';
  END IF;

  IF NEW.instructor_id IS DISTINCT FROM OLD.instructor_id
     AND NOT (public.is_active_admin() OR (auth.uid() IS NULL AND current_user IN ('postgres', 'supabase_admin'))) THEN
    RAISE EXCEPTION 'Forbidden: only administrators may reassign a course primary instructor.' USING ERRCODE = '42501';
  END IF;

  NEW.updated_at := pg_catalog.now();
  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.guard_course_update() FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE TRIGGER trg_guard_course_update
  BEFORE UPDATE ON public.courses
  FOR EACH ROW
  EXECUTE FUNCTION public.guard_course_update();

-- Strip any accidental answer-key properties from student-readable assessments.questions
CREATE OR REPLACE FUNCTION public.strip_assessment_answer_keys()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  IF pg_catalog.jsonb_typeof(NEW.questions) = 'array' THEN
    SELECT COALESCE(
      pg_catalog.jsonb_agg(
        CASE
          WHEN pg_catalog.jsonb_typeof(elem) = 'object'
            THEN elem - 'correctIndex' - 'correct_index' - 'correctAnswer' - 'correct_answer'
          ELSE elem
        END
      ),
      '[]'::jsonb
    )
    INTO NEW.questions
    FROM pg_catalog.jsonb_array_elements(NEW.questions) AS elem;
  ELSE
    NEW.questions := '[]'::jsonb;
  END IF;

  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.strip_assessment_answer_keys() FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE TRIGGER trg_strip_assessment_answer_keys
  BEFORE INSERT OR UPDATE OF questions ON public.assessments
  FOR EACH ROW
  EXECUTE FUNCTION public.strip_assessment_answer_keys();

CREATE OR REPLACE FUNCTION public.audit_course_changes()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_actor_id uuid;
  v_actor_role text;
BEGIN
  v_actor_id := auth.uid();
  IF v_actor_id IS NOT NULL THEN
    SELECT p.role INTO v_actor_role FROM public.profiles p WHERE p.id = v_actor_id;
  END IF;
  v_actor_role := COALESCE(v_actor_role, 'SYSTEM_SQL_ADMIN');

  IF TG_OP = 'INSERT' THEN
    INSERT INTO public.admin_audit_log (
      actor_id,
      actor_role,
      action,
      entity_type,
      entity_id,
      target_user_id,
      details
    )
    VALUES (
      v_actor_id,
      v_actor_role,
      'COURSE_CREATED',
      'course',
      NEW.id,
      NEW.instructor_id,
      jsonb_build_object(
        'title', NEW.title,
        'level_id', NEW.level_id,
        'status', NEW.status,
        'instructor_id', NEW.instructor_id
      )
    );
    RETURN NEW;
  END IF;

  IF TG_OP = 'UPDATE' THEN
    IF NEW.status IS DISTINCT FROM OLD.status
       OR NEW.instructor_id IS DISTINCT FROM OLD.instructor_id
       OR NEW.title IS DISTINCT FROM OLD.title
       OR NEW.level_id IS DISTINCT FROM OLD.level_id THEN
      INSERT INTO public.admin_audit_log (
        actor_id,
        actor_role,
        action,
        entity_type,
        entity_id,
        target_user_id,
        details
      )
      VALUES (
        v_actor_id,
        v_actor_role,
        CASE
          WHEN NEW.status IS DISTINCT FROM OLD.status THEN 'COURSE_STATUS_CHANGED'
          ELSE 'COURSE_UPDATED'
        END,
        'course',
        NEW.id,
        NEW.instructor_id,
        jsonb_build_object(
          'old_status', OLD.status,
          'new_status', NEW.status,
          'old_instructor_id', OLD.instructor_id,
          'new_instructor_id', NEW.instructor_id,
          'title', NEW.title
        )
      );
    END IF;
    RETURN NEW;
  END IF;

  RETURN NULL;
END;
$$;

REVOKE ALL ON FUNCTION public.audit_course_changes() FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE TRIGGER trg_audit_course_changes
  AFTER INSERT OR UPDATE ON public.courses
  FOR EACH ROW
  EXECUTE FUNCTION public.audit_course_changes();

CREATE OR REPLACE FUNCTION public.audit_course_instructor_changes()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_actor_id uuid;
  v_actor_role text;
BEGIN
  v_actor_id := auth.uid();
  IF v_actor_id IS NOT NULL THEN
    SELECT p.role INTO v_actor_role FROM public.profiles p WHERE p.id = v_actor_id;
  END IF;
  v_actor_role := COALESCE(v_actor_role, 'SYSTEM_SQL_ADMIN');

  IF TG_OP = 'INSERT' THEN
    INSERT INTO public.admin_audit_log (
      actor_id,
      actor_role,
      action,
      entity_type,
      entity_id,
      target_user_id,
      details
    )
    VALUES (
      v_actor_id,
      v_actor_role,
      'INSTRUCTOR_ASSIGNED_TO_COURSE',
      'course_instructor',
      NEW.course_id || ':' || NEW.instructor_id::text,
      NEW.instructor_id,
      jsonb_build_object('course_id', NEW.course_id, 'instructor_id', NEW.instructor_id)
    );
    RETURN NEW;
  ELSIF TG_OP = 'DELETE' THEN
    INSERT INTO public.admin_audit_log (
      actor_id,
      actor_role,
      action,
      entity_type,
      entity_id,
      target_user_id,
      details
    )
    VALUES (
      v_actor_id,
      v_actor_role,
      'INSTRUCTOR_REMOVED_FROM_COURSE',
      'course_instructor',
      OLD.course_id || ':' || OLD.instructor_id::text,
      OLD.instructor_id,
      jsonb_build_object('course_id', OLD.course_id, 'instructor_id', OLD.instructor_id)
    );
    RETURN OLD;
  END IF;

  RETURN NULL;
END;
$$;

REVOKE ALL ON FUNCTION public.audit_course_instructor_changes() FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE TRIGGER trg_audit_course_instructor_changes
  AFTER INSERT OR DELETE ON public.course_instructors
  FOR EACH ROW
  EXECUTE FUNCTION public.audit_course_instructor_changes();

CREATE OR REPLACE FUNCTION public.audit_learning_level_changes()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_actor_id uuid;
  v_actor_role text;
BEGIN
  v_actor_id := auth.uid();
  IF v_actor_id IS NOT NULL THEN
    SELECT p.role INTO v_actor_role FROM public.profiles p WHERE p.id = v_actor_id;
  END IF;
  v_actor_role := COALESCE(v_actor_role, 'SYSTEM_SQL_ADMIN');

  INSERT INTO public.admin_audit_log (
    actor_id,
    actor_role,
    action,
    entity_type,
    entity_id,
    details
  )
  VALUES (
    v_actor_id,
    v_actor_role,
    'LEARNING_LEVEL_UPDATED',
    'learning_level',
    NEW.id,
    jsonb_build_object(
      'old_is_active', OLD.is_active,
      'new_is_active', NEW.is_active,
      'title', NEW.title,
      'cefr', NEW.cefr
    )
  );
  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.audit_learning_level_changes() FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE TRIGGER trg_audit_learning_level_changes
  AFTER UPDATE ON public.learning_levels
  FOR EACH ROW
  EXECUTE FUNCTION public.audit_learning_level_changes();

-- -----------------------------------------------------------------------------
-- 6. VERIFIED COMPLETION, CERTIFICATES, SUBMISSIONS & REVOCATION LOGIC
-- -----------------------------------------------------------------------------

-- Internal-only certificate issuance helper (NOT callable by clients via PostgREST)
CREATE OR REPLACE FUNCTION public.issue_verified_certificate_internal(
  p_student_id uuid,
  p_course_id text
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_student_name text;
  v_student_status text;
  v_course_title text;
  v_level_id text;
  v_total_lessons integer;
  v_completed_lessons integer;
  v_unmet_assessments integer;
  v_code text;
  v_cert_id text;
BEGIN
  SELECT p.full_name, p.status
  INTO v_student_name, v_student_status
  FROM public.profiles p
  WHERE p.id = p_student_id;

  IF v_student_status IS DISTINCT FROM 'ACTIVE' THEN
    RETURN;
  END IF;

  IF NOT EXISTS (
    SELECT 1
    FROM public.enrollments e
    WHERE e.student_id = p_student_id
      AND e.course_id = p_course_id
  ) THEN
    RETURN;
  END IF;

  -- Do not auto-issue if a VALID or REVOKED certificate already exists for this course
  IF EXISTS (
    SELECT 1
    FROM public.certificates c
    WHERE c.student_id = p_student_id
      AND c.course_id = p_course_id
  ) THEN
    RETURN;
  END IF;

  SELECT c.title, c.level_id
  INTO v_course_title, v_level_id
  FROM public.courses c
  WHERE c.id = p_course_id
    AND c.status <> 'DRAFT';

  IF v_course_title IS NULL THEN
    RETURN;
  END IF;

  SELECT COUNT(*) INTO v_total_lessons
  FROM public.lessons l
  WHERE l.course_id = p_course_id;

  IF v_total_lessons = 0 THEN
    RETURN;
  END IF;

  SELECT COUNT(*) INTO v_completed_lessons
  FROM public.lesson_completions lc
  JOIN public.lessons l ON l.id = lc.lesson_id
  WHERE lc.student_id = p_student_id
    AND l.course_id = p_course_id;

  IF v_completed_lessons < v_total_lessons THEN
    RETURN;
  END IF;

  -- Every assessment in the course must have a GRADED submission scoring >= 60%
  SELECT COUNT(*) INTO v_unmet_assessments
  FROM public.assessments a
  WHERE a.course_id = p_course_id
    AND NOT EXISTS (
      SELECT 1
      FROM public.submissions s
      WHERE s.assessment_id = a.id
        AND s.student_id = p_student_id
        AND s.status = 'GRADED'
        AND s.score >= (a.max_score::numeric * 0.60)
    );

  IF v_unmet_assessments > 0 THEN
    RETURN;
  END IF;

  v_code := 'LL-' || upper(substr(replace(pg_catalog.gen_random_uuid()::text, '-', ''), 1, 10));
  v_cert_id := 'cert_' || replace(pg_catalog.gen_random_uuid()::text, '-', '');

  INSERT INTO public.certificates (
    id,
    student_id,
    student_name,
    course_id,
    course_title,
    level_id,
    verification_code,
    status
  )
  VALUES (
    v_cert_id,
    p_student_id,
    v_student_name,
    p_course_id,
    v_course_title,
    v_level_id,
    v_code,
    'VALID'
  )
  ON CONFLICT DO NOTHING;

  -- Award completion badge server-side
  PERFORM pg_catalog.set_config('lingualearn.internal_profile_op', 'true', true);
  UPDATE public.profiles
  SET badges = ARRAY(
        SELECT DISTINCT b
        FROM unnest(coalesce(badges, '{}'::text[]) || ARRAY['Course Graduate']) AS b
      ),
      updated_at = pg_catalog.now()
  WHERE id = p_student_id;
  PERFORM pg_catalog.set_config('lingualearn.internal_profile_op', 'false', true);
END;
$$;

REVOKE ALL ON FUNCTION public.issue_verified_certificate_internal(uuid, text) FROM PUBLIC, anon, authenticated;

-- Recomputes enrollment progress and verified profile progress on lesson completion changes
CREATE OR REPLACE FUNCTION public.recompute_enrollment_progress()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_student_id uuid;
  v_course_id text;
  v_total integer;
  v_completed integer;
  v_pct integer;
  v_all_lesson_ids text[];
  v_total_all_completed integer;
  v_badges text[];
BEGIN
  IF TG_OP = 'DELETE' THEN
    v_student_id := OLD.student_id;
    v_course_id := OLD.course_id;
  ELSE
    v_student_id := NEW.student_id;
    v_course_id := NEW.course_id;
  END IF;

  SELECT COUNT(*) INTO v_total
  FROM public.lessons l
  WHERE l.course_id = v_course_id;

  SELECT COUNT(*) INTO v_completed
  FROM public.lesson_completions lc
  JOIN public.lessons l ON l.id = lc.lesson_id
  WHERE lc.student_id = v_student_id
    AND l.course_id = v_course_id;

  IF v_total > 0 THEN
    v_pct := LEAST(100, GREATEST(0, round((v_completed::numeric / v_total::numeric) * 100)::integer));
  ELSE
    v_pct := 0;
  END IF;

  UPDATE public.enrollments
  SET progress_percent = v_pct,
      status = CASE WHEN v_pct = 100 THEN 'COMPLETED' ELSE 'ACTIVE' END,
      last_accessed_at = pg_catalog.now(),
      updated_at = pg_catalog.now()
  WHERE student_id = v_student_id
    AND course_id = v_course_id;

  SELECT COALESCE(array_agg(lc.lesson_id ORDER BY lc.completed_at), '{}'::text[])
  INTO v_all_lesson_ids
  FROM public.lesson_completions lc
  WHERE lc.student_id = v_student_id;

  v_total_all_completed := coalesce(array_length(v_all_lesson_ids, 1), 0);

  SELECT coalesce(badges, '{}'::text[]) INTO v_badges
  FROM public.profiles
  WHERE id = v_student_id;

  IF v_total_all_completed >= 1 AND NOT ('First Lesson Completed' = ANY(v_badges)) THEN
    v_badges := array_append(v_badges, 'First Lesson Completed');
  END IF;
  IF v_total_all_completed >= 5 AND NOT ('Dedicated Scholar' = ANY(v_badges)) THEN
    v_badges := array_append(v_badges, 'Dedicated Scholar');
  END IF;

  PERFORM pg_catalog.set_config('lingualearn.internal_profile_op', 'true', true);
  UPDATE public.profiles
  SET completed_lesson_ids = v_all_lesson_ids,
      badges = v_badges,
      updated_at = pg_catalog.now()
  WHERE id = v_student_id;
  PERFORM pg_catalog.set_config('lingualearn.internal_profile_op', 'false', true);

  IF v_pct = 100 THEN
    PERFORM public.issue_verified_certificate_internal(v_student_id, v_course_id);
  END IF;

  RETURN NULL;
END;
$$;

REVOKE ALL ON FUNCTION public.recompute_enrollment_progress() FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE TRIGGER trg_recompute_enrollment_progress
  AFTER INSERT OR DELETE ON public.lesson_completions
  FOR EACH ROW
  EXECUTE FUNCTION public.recompute_enrollment_progress();

-- Recompute all enrollments in a course when lessons are added or removed
CREATE OR REPLACE FUNCTION public.recompute_course_enrollments_on_lesson_change()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_course_id text;
  v_total integer;
  v_rec record;
  v_completed integer;
  v_pct integer;
BEGIN
  v_course_id := CASE WHEN TG_OP = 'DELETE' THEN OLD.course_id ELSE NEW.course_id END;

  SELECT COUNT(*) INTO v_total
  FROM public.lessons l
  WHERE l.course_id = v_course_id;

  FOR v_rec IN
    SELECT e.student_id
    FROM public.enrollments e
    WHERE e.course_id = v_course_id
  LOOP
    SELECT COUNT(*) INTO v_completed
    FROM public.lesson_completions lc
    JOIN public.lessons l ON l.id = lc.lesson_id
    WHERE lc.student_id = v_rec.student_id
      AND l.course_id = v_course_id;

    IF v_total > 0 THEN
      v_pct := LEAST(100, GREATEST(0, round((v_completed::numeric / v_total::numeric) * 100)::integer));
    ELSE
      v_pct := 0;
    END IF;

    UPDATE public.enrollments
    SET progress_percent = v_pct,
        status = CASE WHEN v_pct = 100 THEN 'COMPLETED' ELSE 'ACTIVE' END,
        updated_at = pg_catalog.now()
    WHERE student_id = v_rec.student_id
      AND course_id = v_course_id;

    IF v_pct = 100 THEN
      PERFORM public.issue_verified_certificate_internal(v_rec.student_id, v_course_id);
    END IF;
  END LOOP;

  RETURN NULL;
END;
$$;

REVOKE ALL ON FUNCTION public.recompute_course_enrollments_on_lesson_change() FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE TRIGGER trg_recompute_course_enrollments_on_lesson_change
  AFTER INSERT OR DELETE ON public.lessons
  FOR EACH ROW
  EXECUTE FUNCTION public.recompute_course_enrollments_on_lesson_change();

-- Guard student assignment submissions and instructor grading updates
CREATE OR REPLACE FUNCTION public.guard_submission_insert()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_internal boolean;
  v_assessment record;
  v_student_name text;
BEGIN
  v_internal := pg_catalog.current_setting('lingualearn.internal_submission_op', true) = 'true';

  IF v_internal THEN
    RETURN NEW;
  END IF;

  IF NOT public.is_active_user() OR NEW.student_id IS DISTINCT FROM auth.uid() THEN
    RAISE EXCEPTION 'Forbidden: invalid student submission.' USING ERRCODE = '42501';
  END IF;

  SELECT a.id, a.title, a.type, a.course_id, a.level_id, a.max_score
  INTO v_assessment
  FROM public.assessments a
  WHERE a.id = NEW.assessment_id;

  IF v_assessment.id IS NULL THEN
    RAISE EXCEPTION 'Assessment not found.' USING ERRCODE = '22023';
  END IF;

  IF v_assessment.type <> 'ASSIGNMENT' THEN
    RAISE EXCEPTION 'Quizzes must be submitted via submit_quiz_attempt RPC.' USING ERRCODE = '42501';
  END IF;

  IF NOT public.is_enrolled_student(v_assessment.course_id) THEN
    RAISE EXCEPTION 'You must be enrolled in this course to submit an assignment.' USING ERRCODE = '42501';
  END IF;

  IF NEW.attachment_path IS NOT NULL
     AND NEW.attachment_path <> ''
     AND left(NEW.attachment_path, length(v_assessment.course_id || '/' || auth.uid()::text || '/'))
         <> (v_assessment.course_id || '/' || auth.uid()::text || '/') THEN
    RAISE EXCEPTION 'Invalid assignment attachment storage path.' USING ERRCODE = '42501';
  END IF;

  SELECT p.full_name INTO v_student_name
  FROM public.profiles p
  WHERE p.id = auth.uid();

  NEW.assessment_title := v_assessment.title;
  NEW.assessment_type := v_assessment.type;
  NEW.course_id := v_assessment.course_id;
  NEW.level_id := v_assessment.level_id;
  NEW.student_name := coalesce(v_student_name, NEW.student_name);
  NEW.max_score := v_assessment.max_score;
  NEW.answers := '[]'::jsonb;
  NEW.question_responses := coalesce(NEW.question_responses, '[]'::jsonb);
  NEW.attachment_name := coalesce(NEW.attachment_name, '');
  NEW.attachment_type := coalesce(NEW.attachment_type, '');
  NEW.score := 0;
  NEW.status := 'SUBMITTED';
  NEW.feedback := '';
  NEW.graded_by := '';
  NEW.graded_by_id := NULL;
  NEW.graded_at := NULL;
  NEW.submitted_at := pg_catalog.now();

  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.guard_submission_insert() FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE TRIGGER trg_guard_submission_insert
  BEFORE INSERT ON public.submissions
  FOR EACH ROW
  EXECUTE FUNCTION public.guard_submission_insert();

CREATE OR REPLACE FUNCTION public.guard_enrollment_insert()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  NEW.progress_percent := 0;
  NEW.status := 'ACTIVE';
  NEW.last_accessed_at := pg_catalog.now();
  NEW.enrolled_at := coalesce(NEW.enrolled_at, pg_catalog.now());
  NEW.updated_at := pg_catalog.now();
  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.guard_enrollment_insert() FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE TRIGGER trg_guard_enrollment_insert
  BEFORE INSERT ON public.enrollments
  FOR EACH ROW
  EXECUTE FUNCTION public.guard_enrollment_insert();

CREATE OR REPLACE FUNCTION public.guard_submission_update()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_internal boolean;
  v_grader_name text;
BEGIN
  v_internal := pg_catalog.current_setting('lingualearn.internal_submission_op', true) = 'true';

  IF v_internal THEN
    RETURN NEW;
  END IF;

  IF NOT (public.is_active_admin() OR public.is_course_instructor(OLD.course_id)) THEN
    RAISE EXCEPTION 'Forbidden: only an authorized instructor or administrator may grade submissions.' USING ERRCODE = '42501';
  END IF;

  IF NEW.id IS DISTINCT FROM OLD.id
     OR NEW.assessment_id IS DISTINCT FROM OLD.assessment_id
     OR NEW.assessment_type IS DISTINCT FROM OLD.assessment_type
     OR NEW.course_id IS DISTINCT FROM OLD.course_id
     OR NEW.level_id IS DISTINCT FROM OLD.level_id
     OR NEW.student_id IS DISTINCT FROM OLD.student_id
     OR NEW.written_response IS DISTINCT FROM OLD.written_response
     OR NEW.answers IS DISTINCT FROM OLD.answers
     OR NEW.question_responses IS DISTINCT FROM OLD.question_responses
     OR NEW.attachment_path IS DISTINCT FROM OLD.attachment_path
     OR NEW.attachment_name IS DISTINCT FROM OLD.attachment_name
     OR NEW.attachment_type IS DISTINCT FROM OLD.attachment_type
     OR NEW.max_score IS DISTINCT FROM OLD.max_score
     OR NEW.submitted_at IS DISTINCT FROM OLD.submitted_at THEN
    RAISE EXCEPTION 'Forbidden: student submission content and identifiers cannot be altered during grading.' USING ERRCODE = '42501';
  END IF;

  IF NEW.score < 0 OR NEW.score > OLD.max_score THEN
    RAISE EXCEPTION 'Score must be between 0 and %.', OLD.max_score USING ERRCODE = '22023';
  END IF;

  SELECT p.full_name INTO v_grader_name
  FROM public.profiles p
  WHERE p.id = auth.uid();

  NEW.status := 'GRADED';
  NEW.graded_by := coalesce(v_grader_name, 'Instructor');
  NEW.graded_by_id := auth.uid();
  NEW.graded_at := pg_catalog.now();

  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.guard_submission_update() FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE TRIGGER trg_guard_submission_update
  BEFORE UPDATE ON public.submissions
  FOR EACH ROW
  EXECUTE FUNCTION public.guard_submission_update();

CREATE OR REPLACE FUNCTION public.check_certificate_after_grade()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  IF NEW.status = 'GRADED' THEN
    PERFORM public.issue_verified_certificate_internal(NEW.student_id, NEW.course_id);
  END IF;
  RETURN NULL;
END;
$$;

REVOKE ALL ON FUNCTION public.check_certificate_after_grade() FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE TRIGGER trg_check_certificate_after_grade
  AFTER INSERT OR UPDATE OF status, score ON public.submissions
  FOR EACH ROW
  EXECUTE FUNCTION public.check_certificate_after_grade();

-- Certificate protection: block deletes and unauthorized updates
CREATE OR REPLACE FUNCTION public.prevent_certificate_delete()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  RAISE EXCEPTION 'Issued certificates cannot be deleted. Use revoke_certificate() instead.' USING ERRCODE = '42501';
END;
$$;

REVOKE ALL ON FUNCTION public.prevent_certificate_delete() FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE TRIGGER trg_prevent_certificate_delete
  BEFORE DELETE ON public.certificates
  FOR EACH ROW
  EXECUTE FUNCTION public.prevent_certificate_delete();

CREATE OR REPLACE FUNCTION public.guard_certificate_update()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  IF pg_catalog.current_setting('lingualearn.internal_cert_op', true) <> 'true' THEN
    RAISE EXCEPTION 'Certificates can only be modified through controlled revocation RPCs.' USING ERRCODE = '42501';
  END IF;

  IF OLD.status = 'REVOKED' THEN
    RAISE EXCEPTION 'A revoked certificate cannot be modified.' USING ERRCODE = '42501';
  END IF;

  IF NEW.id IS DISTINCT FROM OLD.id
     OR NEW.student_id IS DISTINCT FROM OLD.student_id
     OR NEW.student_name IS DISTINCT FROM OLD.student_name
     OR NEW.course_id IS DISTINCT FROM OLD.course_id
     OR NEW.course_title IS DISTINCT FROM OLD.course_title
     OR NEW.level_id IS DISTINCT FROM OLD.level_id
     OR NEW.verification_code IS DISTINCT FROM OLD.verification_code
     OR NEW.issued_at IS DISTINCT FROM OLD.issued_at THEN
    RAISE EXCEPTION 'Certificate core attributes are immutable.' USING ERRCODE = '42501';
  END IF;

  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.guard_certificate_update() FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE TRIGGER trg_guard_certificate_update
  BEFORE UPDATE ON public.certificates
  FOR EACH ROW
  EXECUTE FUNCTION public.guard_certificate_update();

-- -----------------------------------------------------------------------------
-- 7. PRIVILEGED & STUDENT RPC FUNCTIONS (Explicit checks + locked permissions)
-- -----------------------------------------------------------------------------

-- Server-side quiz grading RPC (answers never exposed to student client)
CREATE OR REPLACE FUNCTION public.submit_quiz_attempt(
  p_assessment_id text,
  p_answers jsonb
)
RETURNS public.submissions
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_uid uuid;
  v_student_name text;
  v_assessment record;
  v_key jsonb;
  v_total_q integer;
  v_correct_count integer := 0;
  v_idx integer;
  v_score numeric(7,2);
  v_submission_id text;
  v_result public.submissions;
BEGIN
  v_uid := auth.uid();
  IF v_uid IS NULL OR NOT public.is_active_user() THEN
    RAISE EXCEPTION 'Authentication required with an active account.' USING ERRCODE = '42501';
  END IF;

  SELECT a.id, a.title, a.type, a.course_id, a.level_id, a.max_score, a.questions
  INTO v_assessment
  FROM public.assessments a
  WHERE a.id = p_assessment_id;

  IF v_assessment.id IS NULL OR v_assessment.type <> 'QUIZ' THEN
    RAISE EXCEPTION 'Quiz assessment not found.' USING ERRCODE = '22023';
  END IF;

  IF NOT public.is_enrolled_student(v_assessment.course_id) THEN
    RAISE EXCEPTION 'Forbidden: you must be enrolled in this course to take this quiz.' USING ERRCODE = '42501';
  END IF;

  IF jsonb_typeof(p_answers) <> 'array' THEN
    RAISE EXCEPTION 'Quiz answers must be provided as a JSON array.' USING ERRCODE = '22023';
  END IF;

  SELECT k.correct_answers
  INTO v_key
  FROM public.assessment_answer_keys k
  WHERE k.assessment_id = p_assessment_id;

  IF v_key IS NULL OR jsonb_typeof(v_key) <> 'array' THEN
    RAISE EXCEPTION 'Quiz answer key is not configured.' USING ERRCODE = '22023';
  END IF;

  v_total_q := jsonb_array_length(v_key);
  IF v_total_q <= 0 THEN
    RAISE EXCEPTION 'Quiz has no scorable questions.' USING ERRCODE = '22023';
  END IF;

  FOR v_idx IN 0..(v_total_q - 1) LOOP
    IF v_idx < jsonb_array_length(p_answers)
       AND (p_answers ->> v_idx) ~ '^-?\d+$'
       AND (p_answers ->> v_idx)::integer = (v_key ->> v_idx)::integer THEN
      v_correct_count := v_correct_count + 1;
    END IF;
  END LOOP;

  v_score := round(((v_correct_count::numeric / v_total_q::numeric) * v_assessment.max_score::numeric), 2);
  v_submission_id := 'sub_' || replace(v_uid::text, '-', '') || '_' || p_assessment_id;

  SELECT p.full_name INTO v_student_name
  FROM public.profiles p
  WHERE p.id = v_uid;

  PERFORM pg_catalog.set_config('lingualearn.internal_submission_op', 'true', true);

  INSERT INTO public.submissions (
    id,
    assessment_id,
    assessment_title,
    assessment_type,
    course_id,
    level_id,
    student_id,
    student_name,
    written_response,
    answers,
    score,
    max_score,
    status,
    feedback,
    graded_by,
    submitted_at,
    graded_at
  )
  VALUES (
    v_submission_id,
    v_assessment.id,
    v_assessment.title,
    'QUIZ',
    v_assessment.course_id,
    v_assessment.level_id,
    v_uid,
    coalesce(v_student_name, 'Student'),
    '',
    p_answers,
    v_score,
    v_assessment.max_score,
    'GRADED',
    format('Automatically scored %s out of %s questions correctly.', v_correct_count, v_total_q),
    'Auto-Graded Assessment Engine',
    pg_catalog.now(),
    pg_catalog.now()
  )
  ON CONFLICT (student_id, assessment_id)
  DO UPDATE SET
    answers = EXCLUDED.answers,
    score = EXCLUDED.score,
    status = 'GRADED',
    feedback = EXCLUDED.feedback,
    graded_by = 'Auto-Graded Assessment Engine',
    submitted_at = pg_catalog.now(),
    graded_at = pg_catalog.now()
  RETURNING * INTO v_result;

  PERFORM pg_catalog.set_config('lingualearn.internal_submission_op', 'false', true);

  RETURN v_result;
END;
$$;

REVOKE ALL ON FUNCTION public.submit_quiz_attempt(text, jsonb) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.submit_quiz_attempt(text, jsonb) TO authenticated;

-- Student course access timestamp tracker (keeps enrollments progress/status immutable to clients)
CREATE OR REPLACE FUNCTION public.record_course_access(p_course_id text)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  IF auth.uid() IS NULL OR NOT public.is_active_user() THEN
    RETURN;
  END IF;

  UPDATE public.enrollments
  SET last_accessed_at = pg_catalog.now(),
      updated_at = pg_catalog.now()
  WHERE student_id = auth.uid()
    AND course_id = p_course_id;
END;
$$;

REVOKE ALL ON FUNCTION public.record_course_access(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.record_course_access(text) TO authenticated;

-- Admin-only certificate revocation RPC (records reason, timestamp, admin, audit log)
CREATE OR REPLACE FUNCTION public.revoke_certificate(
  p_certificate_id text,
  p_reason text
)
RETURNS public.certificates
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_admin_id uuid;
  v_clean_reason text;
  v_cert public.certificates;
BEGIN
  v_admin_id := auth.uid();
  IF NOT public.is_active_admin() THEN
    RAISE EXCEPTION 'Forbidden: active administrator privileges are required to revoke certificates.' USING ERRCODE = '42501';
  END IF;

  v_clean_reason := trim(coalesce(p_reason, ''));
  IF length(v_clean_reason) < 5 THEN
    RAISE EXCEPTION 'A revocation reason of at least 5 characters is required.' USING ERRCODE = '22023';
  END IF;

  SELECT * INTO v_cert
  FROM public.certificates c
  WHERE c.id = p_certificate_id;

  IF v_cert.id IS NULL THEN
    RAISE EXCEPTION 'Certificate not found.' USING ERRCODE = '22023';
  END IF;

  IF v_cert.status = 'REVOKED' THEN
    RAISE EXCEPTION 'Certificate has already been revoked.' USING ERRCODE = '22023';
  END IF;

  PERFORM pg_catalog.set_config('lingualearn.internal_cert_op', 'true', true);

  UPDATE public.certificates
  SET status = 'REVOKED',
      revoked_at = pg_catalog.now(),
      revoked_by = v_admin_id,
      revocation_reason = v_clean_reason
  WHERE id = p_certificate_id
  RETURNING * INTO v_cert;

  PERFORM pg_catalog.set_config('lingualearn.internal_cert_op', 'false', true);

  INSERT INTO public.admin_audit_log (
    actor_id,
    actor_role,
    action,
    entity_type,
    entity_id,
    target_user_id,
    details
  )
  VALUES (
    v_admin_id,
    'ADMINISTRATOR',
    'CERTIFICATE_REVOKED',
    'certificate',
    v_cert.id,
    v_cert.student_id,
    jsonb_build_object(
      'verification_code', v_cert.verification_code,
      'course_id', v_cert.course_id,
      'course_title', v_cert.course_title,
      'reason', v_clean_reason,
      'revoked_at', v_cert.revoked_at
    )
  );

  RETURN v_cert;
END;
$$;

REVOKE ALL ON FUNCTION public.revoke_certificate(text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.revoke_certificate(text, text) TO authenticated;

-- Admin-only user role & status management RPC
CREATE OR REPLACE FUNCTION public.admin_set_user_role_and_status(
  p_target_user_id uuid,
  p_role text DEFAULT NULL,
  p_status text DEFAULT NULL
)
RETURNS public.profiles
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_profile public.profiles;
BEGIN
  IF NOT public.is_active_admin() THEN
    RAISE EXCEPTION 'Forbidden: active administrator privileges required.' USING ERRCODE = '42501';
  END IF;

  IF p_role IS NOT NULL AND p_role NOT IN ('STUDENT', 'INSTRUCTOR', 'ADMINISTRATOR') THEN
    RAISE EXCEPTION 'Invalid role specified.' USING ERRCODE = '22023';
  END IF;

  IF p_status IS NOT NULL AND p_status NOT IN ('ACTIVE', 'SUSPENDED', 'DEACTIVATED') THEN
    RAISE EXCEPTION 'Invalid account status specified.' USING ERRCODE = '22023';
  END IF;

  UPDATE public.profiles
  SET role = COALESCE(p_role, role),
      status = COALESCE(p_status, status),
      updated_at = pg_catalog.now()
  WHERE id = p_target_user_id
  RETURNING * INTO v_profile;

  IF v_profile.id IS NULL THEN
    RAISE EXCEPTION 'Target profile not found.' USING ERRCODE = '22023';
  END IF;

  RETURN v_profile;
END;
$$;

REVOKE ALL ON FUNCTION public.admin_set_user_role_and_status(uuid, text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_set_user_role_and_status(uuid, text, text) TO authenticated;

-- Admin-only course instructor assignment RPCs
CREATE OR REPLACE FUNCTION public.admin_assign_course_instructor(
  p_course_id text,
  p_instructor_id uuid
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_role text;
  v_status text;
BEGIN
  IF NOT public.is_active_admin() THEN
    RAISE EXCEPTION 'Forbidden: active administrator privileges required.' USING ERRCODE = '42501';
  END IF;

  SELECT p.role, p.status INTO v_role, v_status
  FROM public.profiles p
  WHERE p.id = p_instructor_id;

  IF v_role <> 'INSTRUCTOR' OR v_status <> 'ACTIVE' THEN
    RAISE EXCEPTION 'Target user must be an ACTIVE INSTRUCTOR.' USING ERRCODE = '22023';
  END IF;

  INSERT INTO public.course_instructors (course_id, instructor_id, assigned_by)
  VALUES (p_course_id, p_instructor_id, auth.uid())
  ON CONFLICT (course_id, instructor_id) DO NOTHING;
END;
$$;

REVOKE ALL ON FUNCTION public.admin_assign_course_instructor(text, uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_assign_course_instructor(text, uuid) TO authenticated;

CREATE OR REPLACE FUNCTION public.admin_remove_course_instructor(
  p_course_id text,
  p_instructor_id uuid
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  IF NOT public.is_active_admin() THEN
    RAISE EXCEPTION 'Forbidden: active administrator privileges required.' USING ERRCODE = '42501';
  END IF;

  IF EXISTS (
    SELECT 1 FROM public.courses c
    WHERE c.id = p_course_id AND c.instructor_id = p_instructor_id
  ) THEN
    RAISE EXCEPTION 'Cannot remove the primary course instructor without reassigning the course first.' USING ERRCODE = '22023';
  END IF;

  DELETE FROM public.course_instructors
  WHERE course_id = p_course_id
    AND instructor_id = p_instructor_id;
END;
$$;

REVOKE ALL ON FUNCTION public.admin_remove_course_instructor(text, uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_remove_course_instructor(text, uuid) TO authenticated;

-- Exact-code certificate verification lookup (no directory listing)
CREATE OR REPLACE FUNCTION public.verify_certificate_code(p_code text)
RETURNS TABLE (
  verification_code text,
  status text,
  student_name text,
  course_title text,
  level_id text,
  issued_at timestamptz,
  revoked_at timestamptz,
  revocation_reason text
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT
    c.verification_code,
    c.status,
    c.student_name,
    c.course_title,
    c.level_id,
    c.issued_at,
    c.revoked_at,
    c.revocation_reason
  FROM public.certificates c
  WHERE length(trim(coalesce(p_code, ''))) >= 6
    AND upper(c.verification_code) = upper(trim(p_code))
  LIMIT 1;
$$;

REVOKE ALL ON FUNCTION public.verify_certificate_code(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.verify_certificate_code(text) TO anon, authenticated;

-- Admin-only reconciliation of a preserved Firebase user profile after re-registration
CREATE OR REPLACE FUNCTION public.admin_reconcile_legacy_profile(
  p_firebase_uid text,
  p_target_profile_id uuid,
  p_restore_instructor_role boolean DEFAULT false
)
RETURNS public.profiles
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_admin_id uuid;
  v_legacy public.legacy_firebase_migrations;
  v_profile public.profiles;
  v_lesson record;
BEGIN
  v_admin_id := auth.uid();
  IF NOT public.is_active_admin() THEN
    RAISE EXCEPTION 'Forbidden: active administrator privileges required.' USING ERRCODE = '42501';
  END IF;

  SELECT * INTO v_legacy
  FROM public.legacy_firebase_migrations lfm
  WHERE lfm.firebase_uid = p_firebase_uid;

  IF v_legacy.id IS NULL THEN
    RAISE EXCEPTION 'Legacy Firebase migration record not found.' USING ERRCODE = '22023';
  END IF;

  IF v_legacy.claimed_at IS NOT NULL THEN
    RAISE EXCEPTION 'Legacy Firebase record has already been reconciled.' USING ERRCODE = '22023';
  END IF;

  SELECT * INTO v_profile
  FROM public.profiles p
  WHERE p.id = p_target_profile_id;

  IF v_profile.id IS NULL THEN
    RAISE EXCEPTION 'Target Supabase profile not found.' USING ERRCODE = '22023';
  END IF;

  IF lower(trim(v_profile.email)) <> lower(trim(v_legacy.email)) THEN
    RAISE EXCEPTION 'Email mismatch: legacy record email does not match target profile.' USING ERRCODE = '22023';
  END IF;

  PERFORM pg_catalog.set_config('lingualearn.internal_profile_op', 'true', true);

  UPDATE public.profiles
  SET full_name = COALESCE(NULLIF(trim(v_legacy.full_name), ''), full_name),
      learning_level = v_legacy.learning_level,
      bio = left(coalesce(v_legacy.bio, ''), 400),
      badges = ARRAY(
        SELECT DISTINCT b
        FROM unnest(coalesce(badges, '{}'::text[]) || coalesce(v_legacy.badges, '{}'::text[])) AS b
      ),
      status = CASE
        WHEN v_legacy.legacy_status = 'SUSPENDED' THEN 'SUSPENDED'
        ELSE status
      END,
      role = CASE
        WHEN p_restore_instructor_role AND v_legacy.legacy_role = 'INSTRUCTOR' THEN 'INSTRUCTOR'
        ELSE role
      END,
      updated_at = pg_catalog.now()
  WHERE id = p_target_profile_id
  RETURNING * INTO v_profile;

  PERFORM pg_catalog.set_config('lingualearn.internal_profile_op', 'false', true);

  -- Restore lesson completions for lessons already present in Supabase courses
  FOR v_lesson IN
    SELECT l.id AS lesson_id, l.course_id, l.level_id, c.status AS course_status
    FROM public.lessons l
    JOIN public.courses c ON c.id = l.course_id
    WHERE l.id = ANY(coalesce(v_legacy.completed_lesson_ids, '{}'::text[]))
  LOOP
    INSERT INTO public.enrollments (id, student_id, student_name, course_id, level_id, progress_percent)
    VALUES (
      'enr_' || replace(p_target_profile_id::text, '-', '') || '_' || v_lesson.course_id,
      p_target_profile_id,
      v_profile.full_name,
      v_lesson.course_id,
      v_lesson.level_id,
      0
    )
    ON CONFLICT (student_id, course_id) DO NOTHING;

    INSERT INTO public.lesson_completions (student_id, course_id, lesson_id)
    VALUES (p_target_profile_id, v_lesson.course_id, v_lesson.lesson_id)
    ON CONFLICT (student_id, lesson_id) DO NOTHING;
  END LOOP;

  UPDATE public.legacy_firebase_migrations
  SET migrated_profile_id = p_target_profile_id,
      claimed_at = pg_catalog.now()
  WHERE id = v_legacy.id;

  INSERT INTO public.admin_audit_log (
    actor_id,
    actor_role,
    action,
    entity_type,
    entity_id,
    target_user_id,
    details
  )
  VALUES (
    v_admin_id,
    'ADMINISTRATOR',
    'LEGACY_PROFILE_RECONCILED',
    'legacy_firebase_migration',
    v_legacy.firebase_uid,
    p_target_profile_id,
    jsonb_build_object(
      'email', v_profile.email,
      'legacy_role', v_legacy.legacy_role,
      'restored_instructor_role', p_restore_instructor_role
    )
  );

  RETURN v_profile;
END;
$$;

REVOKE ALL ON FUNCTION public.admin_reconcile_legacy_profile(text, uuid, boolean) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_reconcile_legacy_profile(text, uuid, boolean) TO authenticated;

-- Admin-only restoration of verified historical Firebase certificates
CREATE OR REPLACE FUNCTION public.admin_restore_legacy_certificate(
  p_student_id uuid,
  p_course_id text,
  p_verification_code text,
  p_issued_at timestamptz DEFAULT pg_catalog.now()
)
RETURNS public.certificates
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_admin_id uuid;
  v_student_name text;
  v_course_title text;
  v_level_id text;
  v_cert public.certificates;
BEGIN
  v_admin_id := auth.uid();
  IF NOT public.is_active_admin() THEN
    RAISE EXCEPTION 'Forbidden: active administrator privileges required.' USING ERRCODE = '42501';
  END IF;

  SELECT p.full_name INTO v_student_name
  FROM public.profiles p
  WHERE p.id = p_student_id;

  SELECT c.title, c.level_id INTO v_course_title, v_level_id
  FROM public.courses c
  WHERE c.id = p_course_id;

  IF v_student_name IS NULL OR v_course_title IS NULL THEN
    RAISE EXCEPTION 'Student profile or course not found.' USING ERRCODE = '22023';
  END IF;

  INSERT INTO public.certificates (
    id,
    student_id,
    student_name,
    course_id,
    course_title,
    level_id,
    verification_code,
    status,
    issued_at
  )
  VALUES (
    'cert_legacy_' || replace(pg_catalog.gen_random_uuid()::text, '-', ''),
    p_student_id,
    v_student_name,
    p_course_id,
    v_course_title,
    v_level_id,
    upper(trim(p_verification_code)),
    'VALID',
    COALESCE(p_issued_at, pg_catalog.now())
  )
  RETURNING * INTO v_cert;

  INSERT INTO public.admin_audit_log (
    actor_id,
    actor_role,
    action,
    entity_type,
    entity_id,
    target_user_id,
    details
  )
  VALUES (
    v_admin_id,
    'ADMINISTRATOR',
    'LEGACY_CERTIFICATE_RESTORED',
    'certificate',
    v_cert.id,
    p_student_id,
    jsonb_build_object(
      'course_id', p_course_id,
      'verification_code', v_cert.verification_code,
      'issued_at', v_cert.issued_at
    )
  );

  RETURN v_cert;
END;
$$;

REVOKE ALL ON FUNCTION public.admin_restore_legacy_certificate(uuid, text, text, timestamptz) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_restore_legacy_certificate(uuid, text, text, timestamptz) TO authenticated;

-- -----------------------------------------------------------------------------
-- 8. ROW LEVEL SECURITY (RLS) POLICIES FOR ALL TABLES
-- -----------------------------------------------------------------------------

ALTER TABLE public.learning_levels ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.courses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.course_instructors ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lessons ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.materials ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.assessments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.assessment_answer_keys ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.enrollments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lesson_completions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.certificates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_audit_log ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.legacy_firebase_migrations ENABLE ROW LEVEL SECURITY;

-- Helper block creates policies idempotently without DROP POLICY statements
DO $$
BEGIN
  -- learning_levels
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'learning_levels' AND policyname = 'learning_levels_select') THEN
    EXECUTE $p$
      CREATE POLICY learning_levels_select ON public.learning_levels
      FOR SELECT TO anon, authenticated
      USING (is_active = true OR public.is_active_admin())
    $p$;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'learning_levels' AND policyname = 'learning_levels_admin_insert') THEN
    EXECUTE $p$
      CREATE POLICY learning_levels_admin_insert ON public.learning_levels
      FOR INSERT TO authenticated
      WITH CHECK (public.is_active_admin())
    $p$;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'learning_levels' AND policyname = 'learning_levels_admin_update') THEN
    EXECUTE $p$
      CREATE POLICY learning_levels_admin_update ON public.learning_levels
      FOR UPDATE TO authenticated
      USING (public.is_active_admin())
      WITH CHECK (public.is_active_admin())
    $p$;
  END IF;

  -- profiles
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'profiles' AND policyname = 'profiles_select') THEN
    EXECUTE $p$
      CREATE POLICY profiles_select ON public.profiles
      FOR SELECT TO authenticated
      USING (
        id = auth.uid()
        OR public.is_active_admin()
        OR (
          public.current_user_role() = 'INSTRUCTOR'
          AND EXISTS (
            SELECT 1
            FROM public.enrollments e
            WHERE e.student_id = profiles.id
              AND public.is_course_instructor(e.course_id)
          )
        )
      )
    $p$;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'profiles' AND policyname = 'profiles_update') THEN
    EXECUTE $p$
      CREATE POLICY profiles_update ON public.profiles
      FOR UPDATE TO authenticated
      USING ((id = auth.uid() AND status = 'ACTIVE') OR public.is_active_admin())
      WITH CHECK ((id = auth.uid() AND status = 'ACTIVE') OR public.is_active_admin())
    $p$;
  END IF;

  -- courses
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'courses' AND policyname = 'courses_select') THEN
    EXECUTE $p$
      CREATE POLICY courses_select ON public.courses
      FOR SELECT TO anon, authenticated
      USING (
        status = 'PUBLISHED'
        OR public.is_active_admin()
        OR public.is_course_instructor(id)
      )
    $p$;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'courses' AND policyname = 'courses_insert') THEN
    EXECUTE $p$
      CREATE POLICY courses_insert ON public.courses
      FOR INSERT TO authenticated
      WITH CHECK (
        public.is_active_admin()
        OR (public.current_user_role() = 'INSTRUCTOR' AND instructor_id = auth.uid())
      )
    $p$;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'courses' AND policyname = 'courses_update') THEN
    EXECUTE $p$
      CREATE POLICY courses_update ON public.courses
      FOR UPDATE TO authenticated
      USING (public.is_active_admin() OR public.is_course_instructor(id))
      WITH CHECK (public.is_active_admin() OR public.is_course_instructor(id))
    $p$;
  END IF;

  -- course_instructors
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'course_instructors' AND policyname = 'course_instructors_select') THEN
    EXECUTE $p$
      CREATE POLICY course_instructors_select ON public.course_instructors
      FOR SELECT TO authenticated
      USING (
        instructor_id = auth.uid()
        OR public.is_active_admin()
        OR public.is_course_instructor(course_id)
      )
    $p$;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'course_instructors' AND policyname = 'course_instructors_admin_insert') THEN
    EXECUTE $p$
      CREATE POLICY course_instructors_admin_insert ON public.course_instructors
      FOR INSERT TO authenticated
      WITH CHECK (public.is_active_admin())
    $p$;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'course_instructors' AND policyname = 'course_instructors_admin_delete') THEN
    EXECUTE $p$
      CREATE POLICY course_instructors_admin_delete ON public.course_instructors
      FOR DELETE TO authenticated
      USING (public.is_active_admin())
    $p$;
  END IF;

  -- lessons
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'lessons' AND policyname = 'lessons_select') THEN
    EXECUTE $p$
      CREATE POLICY lessons_select ON public.lessons
      FOR SELECT TO anon, authenticated
      USING (
        EXISTS (
          SELECT 1 FROM public.courses c
          WHERE c.id = lessons.course_id AND c.status = 'PUBLISHED'
        )
        OR public.is_active_admin()
        OR public.is_course_instructor(course_id)
      )
    $p$;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'lessons' AND policyname = 'lessons_insert') THEN
    EXECUTE $p$
      CREATE POLICY lessons_insert ON public.lessons
      FOR INSERT TO authenticated
      WITH CHECK (
        public.is_active_admin()
        OR (public.is_course_instructor(course_id) AND instructor_id = auth.uid())
      )
    $p$;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'lessons' AND policyname = 'lessons_update') THEN
    EXECUTE $p$
      CREATE POLICY lessons_update ON public.lessons
      FOR UPDATE TO authenticated
      USING (public.is_active_admin() OR public.is_course_instructor(course_id))
      WITH CHECK (public.is_active_admin() OR public.is_course_instructor(course_id))
    $p$;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'lessons' AND policyname = 'lessons_delete') THEN
    EXECUTE $p$
      CREATE POLICY lessons_delete ON public.lessons
      FOR DELETE TO authenticated
      USING (public.is_active_admin() OR public.is_course_instructor(course_id))
    $p$;
  END IF;

  -- materials
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'materials' AND policyname = 'materials_select') THEN
    EXECUTE $p$
      CREATE POLICY materials_select ON public.materials
      FOR SELECT TO authenticated
      USING (
        public.is_active_admin()
        OR public.is_course_instructor(course_id)
        OR public.is_enrolled_student(course_id)
      )
    $p$;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'materials' AND policyname = 'materials_insert') THEN
    EXECUTE $p$
      CREATE POLICY materials_insert ON public.materials
      FOR INSERT TO authenticated
      WITH CHECK (
        public.is_active_admin()
        OR (public.is_course_instructor(course_id) AND uploaded_by = auth.uid())
      )
    $p$;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'materials' AND policyname = 'materials_delete') THEN
    EXECUTE $p$
      CREATE POLICY materials_delete ON public.materials
      FOR DELETE TO authenticated
      USING (public.is_active_admin() OR public.is_course_instructor(course_id))
    $p$;
  END IF;

  -- assessments
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'assessments' AND policyname = 'assessments_select') THEN
    EXECUTE $p$
      CREATE POLICY assessments_select ON public.assessments
      FOR SELECT TO authenticated
      USING (
        public.is_active_admin()
        OR public.is_course_instructor(course_id)
        OR public.is_enrolled_student(course_id)
      )
    $p$;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'assessments' AND policyname = 'assessments_insert') THEN
    EXECUTE $p$
      CREATE POLICY assessments_insert ON public.assessments
      FOR INSERT TO authenticated
      WITH CHECK (
        public.is_active_admin()
        OR (public.is_course_instructor(course_id) AND instructor_id = auth.uid())
      )
    $p$;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'assessments' AND policyname = 'assessments_update') THEN
    EXECUTE $p$
      CREATE POLICY assessments_update ON public.assessments
      FOR UPDATE TO authenticated
      USING (public.is_active_admin() OR public.is_course_instructor(course_id))
      WITH CHECK (public.is_active_admin() OR public.is_course_instructor(course_id))
    $p$;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'assessments' AND policyname = 'assessments_delete') THEN
    EXECUTE $p$
      CREATE POLICY assessments_delete ON public.assessments
      FOR DELETE TO authenticated
      USING (public.is_active_admin() OR public.is_course_instructor(course_id))
    $p$;
  END IF;

  -- assessment_answer_keys (strictly instructors of the course & active admins)
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'assessment_answer_keys' AND policyname = 'answer_keys_select') THEN
    EXECUTE $p$
      CREATE POLICY answer_keys_select ON public.assessment_answer_keys
      FOR SELECT TO authenticated
      USING (public.is_active_admin() OR public.is_course_instructor(course_id))
    $p$;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'assessment_answer_keys' AND policyname = 'answer_keys_insert') THEN
    EXECUTE $p$
      CREATE POLICY answer_keys_insert ON public.assessment_answer_keys
      FOR INSERT TO authenticated
      WITH CHECK (public.is_active_admin() OR public.is_course_instructor(course_id))
    $p$;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'assessment_answer_keys' AND policyname = 'answer_keys_update') THEN
    EXECUTE $p$
      CREATE POLICY answer_keys_update ON public.assessment_answer_keys
      FOR UPDATE TO authenticated
      USING (public.is_active_admin() OR public.is_course_instructor(course_id))
      WITH CHECK (public.is_active_admin() OR public.is_course_instructor(course_id))
    $p$;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'assessment_answer_keys' AND policyname = 'answer_keys_delete') THEN
    EXECUTE $p$
      CREATE POLICY answer_keys_delete ON public.assessment_answer_keys
      FOR DELETE TO authenticated
      USING (public.is_active_admin() OR public.is_course_instructor(course_id))
    $p$;
  END IF;

  -- enrollments
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'enrollments' AND policyname = 'enrollments_select') THEN
    EXECUTE $p$
      CREATE POLICY enrollments_select ON public.enrollments
      FOR SELECT TO authenticated
      USING (
        student_id = auth.uid()
        OR public.is_active_admin()
        OR public.is_course_instructor(course_id)
      )
    $p$;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'enrollments' AND policyname = 'enrollments_insert') THEN
    EXECUTE $p$
      CREATE POLICY enrollments_insert ON public.enrollments
      FOR INSERT TO authenticated
      WITH CHECK (
        public.is_active_user()
        AND student_id = auth.uid()
        AND progress_percent = 0
        AND EXISTS (
          SELECT 1 FROM public.courses c
          WHERE c.id = enrollments.course_id
            AND c.status = 'PUBLISHED'
        )
      )
    $p$;
  END IF;

  -- lesson_completions
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'lesson_completions' AND policyname = 'lesson_completions_select') THEN
    EXECUTE $p$
      CREATE POLICY lesson_completions_select ON public.lesson_completions
      FOR SELECT TO authenticated
      USING (
        student_id = auth.uid()
        OR public.is_active_admin()
        OR public.is_course_instructor(course_id)
      )
    $p$;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'lesson_completions' AND policyname = 'lesson_completions_insert') THEN
    EXECUTE $p$
      CREATE POLICY lesson_completions_insert ON public.lesson_completions
      FOR INSERT TO authenticated
      WITH CHECK (
        public.is_active_user()
        AND student_id = auth.uid()
        AND public.is_enrolled_student(course_id)
        AND EXISTS (
          SELECT 1 FROM public.lessons l
          WHERE l.id = lesson_completions.lesson_id
            AND l.course_id = lesson_completions.course_id
        )
      )
    $p$;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'lesson_completions' AND policyname = 'lesson_completions_delete') THEN
    EXECUTE $p$
      CREATE POLICY lesson_completions_delete ON public.lesson_completions
      FOR DELETE TO authenticated
      USING (
        public.is_active_user()
        AND student_id = auth.uid()
        AND public.is_enrolled_student(course_id)
      )
    $p$;
  END IF;

  -- submissions (historical submissions preserved: NO DELETE policy)
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'submissions' AND policyname = 'submissions_select') THEN
    EXECUTE $p$
      CREATE POLICY submissions_select ON public.submissions
      FOR SELECT TO authenticated
      USING (
        student_id = auth.uid()
        OR public.is_active_admin()
        OR public.is_course_instructor(course_id)
      )
    $p$;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'submissions' AND policyname = 'submissions_insert') THEN
    EXECUTE $p$
      CREATE POLICY submissions_insert ON public.submissions
      FOR INSERT TO authenticated
      WITH CHECK (
        public.is_active_user()
        AND student_id = auth.uid()
        AND assessment_type = 'ASSIGNMENT'
        AND public.is_enrolled_student(course_id)
      )
    $p$;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'submissions' AND policyname = 'submissions_update_grade') THEN
    EXECUTE $p$
      CREATE POLICY submissions_update_grade ON public.submissions
      FOR UPDATE TO authenticated
      USING (public.is_active_admin() OR public.is_course_instructor(course_id))
      WITH CHECK (public.is_active_admin() OR public.is_course_instructor(course_id))
    $p$;
  END IF;

  -- certificates (read-only to clients; issued & revoked exclusively via SECURITY DEFINER functions)
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'certificates' AND policyname = 'certificates_select') THEN
    EXECUTE $p$
      CREATE POLICY certificates_select ON public.certificates
      FOR SELECT TO authenticated
      USING (
        student_id = auth.uid()
        OR public.is_active_admin()
        OR public.is_course_instructor(course_id)
      )
    $p$;
  END IF;

  -- admin_audit_log (append-only via triggers/RPCs; readable only by active admins)
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'admin_audit_log' AND policyname = 'admin_audit_log_select') THEN
    EXECUTE $p$
      CREATE POLICY admin_audit_log_select ON public.admin_audit_log
      FOR SELECT TO authenticated
      USING (public.is_active_admin())
    $p$;
  END IF;

  -- legacy_firebase_migrations (admin-only)
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'legacy_firebase_migrations' AND policyname = 'legacy_migrations_admin_all') THEN
    EXECUTE $p$
      CREATE POLICY legacy_migrations_admin_all ON public.legacy_firebase_migrations
      FOR ALL TO authenticated
      USING (public.is_active_admin())
      WITH CHECK (public.is_active_admin())
    $p$;
  END IF;
END $$;

-- -----------------------------------------------------------------------------
-- 9. PRIVATE SUPABASE STORAGE BUCKET & OBJECT RLS POLICIES
-- -----------------------------------------------------------------------------

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'course-materials',
  'course-materials',
  false,
  5242880,
  ARRAY[
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'text/plain',
    'text/markdown',
    'image/png',
    'image/jpeg'
  ]
)
ON CONFLICT (id) DO UPDATE SET
  allowed_mime_types = EXCLUDED.allowed_mime_types,
  file_size_limit = EXCLUDED.file_size_limit;

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'profile-avatars',
  'profile-avatars',
  false,
  2097152,
  ARRAY['image/png', 'image/jpeg', 'image/webp']
)
ON CONFLICT (id) DO NOTHING;

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'course-videos',
  'course-videos',
  false,
  52428800,
  ARRAY['video/mp4', 'video/webm', 'video/ogg']
)
ON CONFLICT (id) DO NOTHING;

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'assignment-submissions',
  'assignment-submissions',
  false,
  5242880,
  ARRAY[
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'text/plain',
    'image/png',
    'image/jpeg'
  ]
)
ON CONFLICT (id) DO NOTHING;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = 'storage' AND tablename = 'objects' AND policyname = 'course_materials_select') THEN
    EXECUTE $p$
      CREATE POLICY course_materials_select ON storage.objects
      FOR SELECT TO authenticated
      USING (
        bucket_id = 'course-materials'
        AND (
          public.is_active_admin()
          OR public.is_course_instructor((storage.foldername(name))[1])
          OR public.is_enrolled_student((storage.foldername(name))[1])
        )
      )
    $p$;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = 'storage' AND tablename = 'objects' AND policyname = 'course_materials_insert') THEN
    EXECUTE $p$
      CREATE POLICY course_materials_insert ON storage.objects
      FOR INSERT TO authenticated
      WITH CHECK (
        bucket_id = 'course-materials'
        AND (
          public.is_active_admin()
          OR public.is_course_instructor((storage.foldername(name))[1])
        )
      )
    $p$;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = 'storage' AND tablename = 'objects' AND policyname = 'course_materials_delete') THEN
    EXECUTE $p$
      CREATE POLICY course_materials_delete ON storage.objects
      FOR DELETE TO authenticated
      USING (
        bucket_id = 'course-materials'
        AND (
          public.is_active_admin()
          OR public.is_course_instructor((storage.foldername(name))[1])
        )
      )
    $p$;
  END IF;

  -- profile-avatars (authenticated read, strict self-only write/update/delete by folder = auth.uid())
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = 'storage' AND tablename = 'objects' AND policyname = 'profile_avatars_select') THEN
    EXECUTE $p$
      CREATE POLICY profile_avatars_select ON storage.objects
      FOR SELECT TO authenticated
      USING (bucket_id = 'profile-avatars' AND public.is_active_user())
    $p$;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = 'storage' AND tablename = 'objects' AND policyname = 'profile_avatars_insert') THEN
    EXECUTE $p$
      CREATE POLICY profile_avatars_insert ON storage.objects
      FOR INSERT TO authenticated
      WITH CHECK (
        bucket_id = 'profile-avatars'
        AND public.is_active_user()
        AND (storage.foldername(name))[1] = auth.uid()::text
      )
    $p$;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = 'storage' AND tablename = 'objects' AND policyname = 'profile_avatars_update') THEN
    EXECUTE $p$
      CREATE POLICY profile_avatars_update ON storage.objects
      FOR UPDATE TO authenticated
      USING (
        bucket_id = 'profile-avatars'
        AND public.is_active_user()
        AND (storage.foldername(name))[1] = auth.uid()::text
      )
      WITH CHECK (
        bucket_id = 'profile-avatars'
        AND public.is_active_user()
        AND (storage.foldername(name))[1] = auth.uid()::text
      )
    $p$;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = 'storage' AND tablename = 'objects' AND policyname = 'profile_avatars_delete') THEN
    EXECUTE $p$
      CREATE POLICY profile_avatars_delete ON storage.objects
      FOR DELETE TO authenticated
      USING (
        bucket_id = 'profile-avatars'
        AND (
          public.is_active_admin()
          OR ((storage.foldername(name))[1] = auth.uid()::text AND public.is_active_user())
        )
      )
    $p$;
  END IF;

  -- course-videos (path: <course_id>/<filename>)
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = 'storage' AND tablename = 'objects' AND policyname = 'course_videos_select') THEN
    EXECUTE $p$
      CREATE POLICY course_videos_select ON storage.objects
      FOR SELECT TO authenticated
      USING (
        bucket_id = 'course-videos'
        AND (
          public.is_active_admin()
          OR public.is_course_instructor((storage.foldername(name))[1])
          OR public.is_enrolled_student((storage.foldername(name))[1])
        )
      )
    $p$;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = 'storage' AND tablename = 'objects' AND policyname = 'course_videos_insert') THEN
    EXECUTE $p$
      CREATE POLICY course_videos_insert ON storage.objects
      FOR INSERT TO authenticated
      WITH CHECK (
        bucket_id = 'course-videos'
        AND (
          public.is_active_admin()
          OR public.is_course_instructor((storage.foldername(name))[1])
        )
      )
    $p$;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = 'storage' AND tablename = 'objects' AND policyname = 'course_videos_delete') THEN
    EXECUTE $p$
      CREATE POLICY course_videos_delete ON storage.objects
      FOR DELETE TO authenticated
      USING (
        bucket_id = 'course-videos'
        AND (
          public.is_active_admin()
          OR public.is_course_instructor((storage.foldername(name))[1])
        )
      )
    $p$;
  END IF;

  -- assignment-submissions (path: <course_id>/<student_uid>/<filename>)
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = 'storage' AND tablename = 'objects' AND policyname = 'assignment_submissions_select') THEN
    EXECUTE $p$
      CREATE POLICY assignment_submissions_select ON storage.objects
      FOR SELECT TO authenticated
      USING (
        bucket_id = 'assignment-submissions'
        AND (
          public.is_active_admin()
          OR public.is_course_instructor((storage.foldername(name))[1])
          OR (
            (storage.foldername(name))[2] = auth.uid()::text
            AND public.is_enrolled_student((storage.foldername(name))[1])
          )
        )
      )
    $p$;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = 'storage' AND tablename = 'objects' AND policyname = 'assignment_submissions_insert') THEN
    EXECUTE $p$
      CREATE POLICY assignment_submissions_insert ON storage.objects
      FOR INSERT TO authenticated
      WITH CHECK (
        bucket_id = 'assignment-submissions'
        AND public.is_active_user()
        AND (storage.foldername(name))[2] = auth.uid()::text
        AND public.is_enrolled_student((storage.foldername(name))[1])
      )
    $p$;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = 'storage' AND tablename = 'objects' AND policyname = 'assignment_submissions_delete') THEN
    EXECUTE $p$
      CREATE POLICY assignment_submissions_delete ON storage.objects
      FOR DELETE TO authenticated
      USING (
        bucket_id = 'assignment-submissions'
        AND (
          public.is_active_admin()
          OR (
            (storage.foldername(name))[2] = auth.uid()::text
            AND public.is_enrolled_student((storage.foldername(name))[1])
          )
        )
      )
    $p$;
  END IF;
END $$;

-- -----------------------------------------------------------------------------
-- 10. EXPLICIT SCHEMA & TABLE-LEVEL GRANTS (Least Privilege + RLS)
-- -----------------------------------------------------------------------------

GRANT USAGE ON SCHEMA public TO anon, authenticated;

-- learning_levels
REVOKE ALL ON TABLE public.learning_levels FROM PUBLIC, anon, authenticated;
GRANT SELECT ON TABLE public.learning_levels TO anon, authenticated;
GRANT INSERT, UPDATE ON TABLE public.learning_levels TO authenticated;

-- profiles (INSERT handled exclusively by on_auth_user_created; DELETE blocked)
REVOKE ALL ON TABLE public.profiles FROM PUBLIC, anon, authenticated;
GRANT SELECT, UPDATE ON TABLE public.profiles TO authenticated;

-- courses (DELETE blocked; use status = 'ARCHIVED')
REVOKE ALL ON TABLE public.courses FROM PUBLIC, anon, authenticated;
GRANT SELECT ON TABLE public.courses TO anon, authenticated;
GRANT INSERT, UPDATE ON TABLE public.courses TO authenticated;

-- course_instructors
REVOKE ALL ON TABLE public.course_instructors FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT, DELETE ON TABLE public.course_instructors TO authenticated;

-- lessons
REVOKE ALL ON TABLE public.lessons FROM PUBLIC, anon, authenticated;
GRANT SELECT ON TABLE public.lessons TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON TABLE public.lessons TO authenticated;

-- materials
REVOKE ALL ON TABLE public.materials FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT, DELETE ON TABLE public.materials TO authenticated;

-- assessments (submitted assessments protected by ON DELETE RESTRICT on submissions)
REVOKE ALL ON TABLE public.assessments FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.assessments TO authenticated;

-- assessment_answer_keys
REVOKE ALL ON TABLE public.assessment_answer_keys FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.assessment_answer_keys TO authenticated;

-- enrollments (progress updated exclusively by trigger)
REVOKE ALL ON TABLE public.enrollments FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT ON TABLE public.enrollments TO authenticated;

-- lesson_completions
REVOKE ALL ON TABLE public.lesson_completions FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT, DELETE ON TABLE public.lesson_completions TO authenticated;

-- submissions (historical records preserved; DELETE blocked)
REVOKE ALL ON TABLE public.submissions FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT, UPDATE ON TABLE public.submissions TO authenticated;

-- certificates (issued & revoked exclusively via SECURITY DEFINER functions)
REVOKE ALL ON TABLE public.certificates FROM PUBLIC, anon, authenticated;
GRANT SELECT ON TABLE public.certificates TO authenticated;

-- admin_audit_log (append-only via SECURITY DEFINER triggers/RPCs)
REVOKE ALL ON TABLE public.admin_audit_log FROM PUBLIC, anon, authenticated;
GRANT SELECT ON TABLE public.admin_audit_log TO authenticated;

-- legacy_firebase_migrations (admin-only staging table)
REVOKE ALL ON TABLE public.legacy_firebase_migrations FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.legacy_firebase_migrations TO authenticated;

