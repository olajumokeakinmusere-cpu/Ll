/**
 * LinguaLearn Supabase PostgreSQL & Storage Data Service
 * -----------------------------------------------------------------------------
 * Service layer strictly aligned with /supabase/schema.sql tables, columns,
 * RLS policies, Storage bucket ('course-materials'), and SECURITY DEFINER RPCs.
 */

import { COURSE_LEVELS } from '../data/curriculum';
import {
  AssessmentType,
  CourseRecord,
  CourseStatus,
  EnrollmentRecord,
  ExampleSentence,
  ExerciseQuestion,
  LearningLevelRecord,
  LessonRecord,
  LevelId,
  MaterialRecord,
  QuestionResponseEntry,
  SubmissionRecord,
  SubmissionStatus,
  UserRole,
} from '../types/learning';
import { getSupabaseClient } from './supabase';
import {
  isSafeHttpUrl,
  isSafeMediaUrl,
  isSupabaseSchemaMissingError,
  mapProfileRowToAccount,
  ProfileRow,
  SupabaseAccountStatus,
  SupabaseUserAccount,
} from './supabaseAuth';

export { isSupabaseSchemaMissingError };

export function formatSupabaseDataError(
  error: unknown,
  fallbackMessage = 'A database error occurred. Please try again.'
): string {
  if (isSupabaseSchemaMissingError(error)) {
    return 'Supabase database tables are not installed yet. Please execute supabase/schema.sql in your Supabase SQL Editor and refresh.';
  }
  if (error && typeof error === 'object' && 'message' in error) {
    const msg = String((error as { message?: unknown }).message || '').trim();
    if (msg) return msg;
  }
  if (error instanceof Error && error.message) {
    return error.message;
  }
  return fallbackMessage;
}

export const COURSE_MATERIALS_BUCKET = 'course-materials';
export const COURSE_VIDEOS_BUCKET = 'course-videos';
export const ASSIGNMENT_SUBMISSIONS_BUCKET = 'assignment-submissions';

// -----------------------------------------------------------------------------
// Schema-Aligned Row Types & Frontend Models
// -----------------------------------------------------------------------------

interface LearningLevelRow {
  id: LevelId;
  title: string;
  cefr: string;
  description: string;
  is_active: boolean;
  sort_order: number;
  updated_at: string;
}

interface CourseRow {
  id: string;
  title: string;
  level_id: LevelId;
  description: string;
  instructor_id: string;
  instructor_name: string;
  thumbnail_url?: string;
  status: CourseStatus;
  estimated_hours: string;
  created_at: string;
  updated_at: string;
}

export interface CourseInstructorRow {
  course_id: string;
  instructor_id: string;
  assigned_by: string | null;
  assigned_at: string;
}

interface LessonRow {
  id: string;
  course_id: string;
  level_id: LevelId;
  number: string;
  sort_order?: number;
  title: string;
  duration: string;
  focus: string;
  summary: string;
  lesson_notes?: string;
  grammar_point: string;
  pattern: string;
  video_url?: string;
  video_storage_path?: string | null;
  examples: ExampleSentence[];
  practice_questions?: ExerciseQuestion[];
  instructor_id: string;
  created_at: string;
  updated_at: string;
}

interface MaterialRow {
  id: string;
  course_id: string;
  lesson_id?: string | null;
  level_id: LevelId;
  title: string;
  description: string;
  file_name: string;
  file_type: string;
  file_size_bytes: number;
  storage_path: string | null;
  resource_url: string;
  uploaded_by: string;
  uploaded_by_name: string;
  created_at: string;
}

export interface SupabaseMaterialRecord extends MaterialRecord {
  storagePath: string | null;
}

export interface SupabaseAssessmentQuestion {
  id: string;
  questionType?: 'MCQ' | 'SHORT_ANSWER';
  prompt: string;
  options: string[];
  correctIndex?: number;
}

interface AssessmentRow {
  id: string;
  course_id: string;
  lesson_id?: string | null;
  level_id: LevelId;
  title: string;
  type: AssessmentType;
  instructions: string;
  due_date: string | null;
  max_score: number;
  questions: SupabaseAssessmentQuestion[];
  instructor_id: string;
  created_at: string;
  updated_at: string;
}

export interface SupabaseAssessmentRecord {
  id: string;
  courseId: string;
  lessonId?: string | null;
  levelId: LevelId;
  title: string;
  type: AssessmentType;
  instructions: string;
  dueDate?: string;
  maxScore: number;
  questions: SupabaseAssessmentQuestion[];
  instructorId: string;
  createdAt?: string;
  updatedAt?: string;
}

interface AnswerKeyRow {
  assessment_id: string;
  course_id: string;
  correct_answers: number[];
  updated_at: string;
}

interface EnrollmentRow {
  id: string;
  student_id: string;
  student_name: string;
  course_id: string;
  level_id: LevelId;
  status?: 'ACTIVE' | 'COMPLETED' | 'DROPPED';
  progress_percent: number;
  last_accessed_at?: string;
  enrolled_at: string;
  updated_at: string;
}

export interface LessonCompletionRow {
  id: string;
  student_id: string;
  course_id: string;
  lesson_id: string;
  completed_at: string;
}

interface SubmissionRow {
  id: string;
  assessment_id: string;
  assessment_title: string;
  assessment_type: AssessmentType;
  course_id: string;
  level_id: LevelId;
  student_id: string;
  student_name: string;
  written_response: string;
  answers: number[];
  question_responses?: QuestionResponseEntry[];
  attachment_path?: string | null;
  attachment_name?: string;
  attachment_type?: string;
  score: number;
  max_score: number;
  status: SubmissionStatus;
  feedback: string;
  graded_by: string;
  graded_by_id: string | null;
  submitted_at: string;
  graded_at: string | null;
}

export interface SupabaseSubmissionRecord extends SubmissionRecord {
  gradedById?: string | null;
}

interface CertificateRow {
  id: string;
  student_id: string;
  student_name: string;
  course_id: string;
  course_title: string;
  level_id: LevelId;
  verification_code: string;
  status: 'VALID' | 'REVOKED';
  issued_at: string;
  revoked_at: string | null;
  revoked_by: string | null;
  revocation_reason: string | null;
}

export interface SupabaseCertificateRecord {
  id: string;
  studentId: string;
  studentName: string;
  courseId: string;
  courseTitle: string;
  levelId: LevelId;
  verificationCode: string;
  status: 'VALID' | 'REVOKED';
  issuedAt: string;
  revokedAt: string | null;
  revokedBy: string | null;
  revocationReason: string | null;
}

export interface CertificateVerificationResult {
  verificationCode: string;
  status: 'VALID' | 'REVOKED';
  studentName: string;
  courseTitle: string;
  levelId: LevelId;
  issuedAt: string;
  revokedAt: string | null;
  revocationReason: string | null;
}

export interface AdminAuditLogEntry {
  id: string;
  actorId: string | null;
  actorRole: string;
  action: string;
  entityType: string;
  entityId: string;
  targetUserId: string | null;
  details: Record<string, unknown>;
  createdAt: string;
}

// -----------------------------------------------------------------------------
// Row Mappers
// -----------------------------------------------------------------------------

function mapLearningLevelRow(row: LearningLevelRow): LearningLevelRecord {
  return {
    id: row.id,
    title: row.title,
    cefr: row.cefr,
    description: row.description,
    isActive: row.is_active,
    order: row.sort_order,
    updatedAt: row.updated_at,
  };
}

function mapCourseRow(row: CourseRow): CourseRecord {
  return {
    id: row.id,
    title: row.title,
    levelId: row.level_id,
    description: row.description,
    instructorId: row.instructor_id,
    instructorName: row.instructor_name,
    thumbnailUrl: row.thumbnail_url || '',
    status: row.status,
    estimatedHours: row.estimated_hours,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapLessonRow(row: LessonRow): LessonRecord {
  return {
    id: row.id,
    courseId: row.course_id,
    levelId: row.level_id,
    number: row.number,
    sortOrder: row.sort_order ?? 1,
    title: row.title,
    duration: row.duration,
    focus: row.focus,
    summary: row.summary,
    lessonNotes: row.lesson_notes || '',
    grammarPoint: row.grammar_point,
    pattern: row.pattern,
    videoUrl: row.video_url || '',
    videoStoragePath: row.video_storage_path ?? null,
    examples: Array.isArray(row.examples) ? row.examples : [],
    practiceQuestions: Array.isArray(row.practice_questions) ? row.practice_questions : [],
    instructorId: row.instructor_id,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapMaterialRow(row: MaterialRow): SupabaseMaterialRecord {
  return {
    id: row.id,
    courseId: row.course_id,
    lessonId: row.lesson_id ?? null,
    levelId: row.level_id,
    title: row.title,
    description: row.description,
    fileName: row.file_name,
    fileType: row.file_type,
    fileSizeBytes: Number(row.file_size_bytes),
    storagePath: row.storage_path,
    resourceUrl: row.resource_url,
    uploadedBy: row.uploaded_by,
    uploadedByName: row.uploaded_by_name,
    createdAt: row.created_at,
  };
}

function mapAssessmentRow(
  row: AssessmentRow,
  answerKey?: number[]
): SupabaseAssessmentRecord {
  const baseQuestions = Array.isArray(row.questions) ? row.questions : [];
  const mergedQuestions = baseQuestions.map((q, idx) => ({
    id: q.id,
    questionType: q.questionType ?? 'MCQ',
    prompt: q.prompt,
    options: Array.isArray(q.options) ? q.options : [],
    ...(answerKey && typeof answerKey[idx] === 'number'
      ? { correctIndex: answerKey[idx] }
      : {}),
  }));

  return {
    id: row.id,
    courseId: row.course_id,
    lessonId: row.lesson_id ?? null,
    levelId: row.level_id,
    title: row.title,
    type: row.type,
    instructions: row.instructions,
    dueDate: row.due_date ?? undefined,
    maxScore: row.max_score,
    questions: mergedQuestions,
    instructorId: row.instructor_id,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapEnrollmentRow(row: EnrollmentRow): EnrollmentRecord {
  return {
    id: row.id,
    studentId: row.student_id,
    studentName: row.student_name,
    courseId: row.course_id,
    levelId: row.level_id,
    status: row.status ?? (row.progress_percent >= 100 ? 'COMPLETED' : 'ACTIVE'),
    progressPercent: row.progress_percent,
    lastAccessedAt: row.last_accessed_at ?? row.updated_at,
    enrolledAt: row.enrolled_at,
    updatedAt: row.updated_at,
  };
}

function mapSubmissionRow(row: SubmissionRow): SupabaseSubmissionRecord {
  return {
    id: row.id,
    assessmentId: row.assessment_id,
    assessmentTitle: row.assessment_title,
    assessmentType: row.assessment_type,
    courseId: row.course_id,
    levelId: row.level_id,
    studentId: row.student_id,
    studentName: row.student_name,
    writtenResponse: row.written_response,
    answers: Array.isArray(row.answers) ? row.answers : [],
    questionResponses: Array.isArray(row.question_responses) ? row.question_responses : [],
    attachmentPath: row.attachment_path ?? null,
    attachmentName: row.attachment_name || '',
    attachmentType: row.attachment_type || '',
    score: Number(row.score),
    maxScore: row.max_score,
    status: row.status,
    feedback: row.feedback,
    gradedBy: row.graded_by,
    gradedById: row.graded_by_id,
    submittedAt: row.submitted_at,
    gradedAt: row.graded_at,
  };
}

function mapCertificateRow(row: CertificateRow): SupabaseCertificateRecord {
  return {
    id: row.id,
    studentId: row.student_id,
    studentName: row.student_name,
    courseId: row.course_id,
    courseTitle: row.course_title,
    levelId: row.level_id,
    verificationCode: row.verification_code,
    status: row.status,
    issuedAt: row.issued_at,
    revokedAt: row.revoked_at,
    revokedBy: row.revoked_by,
    revocationReason: row.revocation_reason,
  };
}

// -----------------------------------------------------------------------------
// 1. Learning Levels
// -----------------------------------------------------------------------------

export async function fetchLearningLevels(): Promise<LearningLevelRecord[]> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from('learning_levels')
    .select('id, title, cefr, description, is_active, sort_order, updated_at')
    .order('sort_order', { ascending: true });

  if (error) throw error;
  return (data as LearningLevelRow[]).map(mapLearningLevelRow);
}

export async function adminUpdateLearningLevel(params: {
  id: LevelId;
  title?: string;
  cefr?: string;
  description?: string;
  isActive?: boolean;
}): Promise<LearningLevelRecord> {
  const supabase = getSupabaseClient();
  const payload: Record<string, unknown> = {
    updated_at: new Date().toISOString(),
  };
  if (params.title !== undefined) payload.title = params.title.trim();
  if (params.cefr !== undefined) payload.cefr = params.cefr.trim();
  if (params.description !== undefined) payload.description = params.description.trim();
  if (params.isActive !== undefined) payload.is_active = params.isActive;

  const { data, error } = await supabase
    .from('learning_levels')
    .update(payload)
    .eq('id', params.id)
    .select('id, title, cefr, description, is_active, sort_order, updated_at')
    .single();

  if (error) throw error;
  return mapLearningLevelRow(data as LearningLevelRow);
}

// -----------------------------------------------------------------------------
// 2. Profiles & Role/Status Administration
// -----------------------------------------------------------------------------

export async function fetchVisibleProfiles(): Promise<SupabaseUserAccount[]> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from('profiles')
    .select(
      'id, auth_user_id, full_name, email, role, status, learning_level, bio, badges, completed_lesson_ids, deactivated_at, created_at, updated_at'
    )
    .order('created_at', { ascending: false });

  if (error) throw error;
  return (data as ProfileRow[]).map(mapProfileRowToAccount);
}

export async function adminSetUserRoleAndStatus(params: {
  targetUserId: string;
  role?: UserRole;
  status?: SupabaseAccountStatus;
}): Promise<SupabaseUserAccount> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase.rpc('admin_set_user_role_and_status', {
    p_target_user_id: params.targetUserId,
    p_role: params.role ?? null,
    p_status: params.status ?? null,
  });

  if (error) throw error;
  return mapProfileRowToAccount(data as ProfileRow);
}

export async function adminUpdateProfileDetails(params: {
  targetUserId: string;
  fullName: string;
  learningLevel: LevelId;
}): Promise<SupabaseUserAccount> {
  const supabase = getSupabaseClient();
  const trimmedName = params.fullName.trim();
  if (trimmedName.length < 2) {
    throw new Error('Full name must be at least 2 characters.');
  }

  const { data, error } = await supabase
    .from('profiles')
    .update({
      full_name: trimmedName,
      learning_level: params.learningLevel,
    })
    .eq('id', params.targetUserId)
    .select(
      'id, auth_user_id, full_name, email, role, status, learning_level, bio, badges, completed_lesson_ids, deactivated_at, created_at, updated_at'
    )
    .single();

  if (error) throw error;
  return mapProfileRowToAccount(data as ProfileRow);
}

// -----------------------------------------------------------------------------
// 3. Courses & Co-Instructor Assignments
// -----------------------------------------------------------------------------

export async function fetchCourses(): Promise<CourseRecord[]> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from('courses')
    .select(
      'id, title, level_id, description, instructor_id, instructor_name, thumbnail_url, status, estimated_hours, created_at, updated_at'
    )
    .order('created_at', { ascending: true });

  if (error) throw error;
  return (data as CourseRow[]).map(mapCourseRow);
}

export async function createCourse(params: {
  id: string;
  title: string;
  levelId: LevelId;
  description: string;
  instructorId: string;
  instructorName: string;
  thumbnailUrl?: string;
  status?: CourseStatus;
  estimatedHours?: string;
}): Promise<CourseRecord> {
  if (params.thumbnailUrl && !isSafeMediaUrl(params.thumbnailUrl)) {
    throw new Error('Course thumbnail URL must use http://, https://, or a valid asset path.');
  }

  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from('courses')
    .insert({
      id: params.id,
      title: params.title.trim(),
      level_id: params.levelId,
      description: params.description.trim(),
      instructor_id: params.instructorId,
      instructor_name: params.instructorName.trim(),
      thumbnail_url: params.thumbnailUrl?.trim() || '',
      status: params.status ?? 'PUBLISHED',
      estimated_hours: params.estimatedHours?.trim() || '6 hours',
    })
    .select(
      'id, title, level_id, description, instructor_id, instructor_name, thumbnail_url, status, estimated_hours, created_at, updated_at'
    )
    .single();

  if (error) throw error;
  return mapCourseRow(data as CourseRow);
}

export async function updateCourse(params: {
  id: string;
  title?: string;
  levelId?: LevelId;
  description?: string;
  instructorId?: string;
  instructorName?: string;
  thumbnailUrl?: string;
  status?: CourseStatus;
  estimatedHours?: string;
}): Promise<CourseRecord> {
  if (params.thumbnailUrl !== undefined && !isSafeMediaUrl(params.thumbnailUrl)) {
    throw new Error('Course thumbnail URL must use http://, https://, or a valid asset path.');
  }

  const supabase = getSupabaseClient();
  const payload: Record<string, unknown> = {};
  if (params.title !== undefined) payload.title = params.title.trim();
  if (params.levelId !== undefined) payload.level_id = params.levelId;
  if (params.description !== undefined) payload.description = params.description.trim();
  if (params.instructorId !== undefined) payload.instructor_id = params.instructorId;
  if (params.instructorName !== undefined) payload.instructor_name = params.instructorName.trim();
  if (params.thumbnailUrl !== undefined) payload.thumbnail_url = params.thumbnailUrl.trim();
  if (params.status !== undefined) payload.status = params.status;
  if (params.estimatedHours !== undefined) payload.estimated_hours = params.estimatedHours.trim();

  const { data, error } = await supabase
    .from('courses')
    .update(payload)
    .eq('id', params.id)
    .select(
      'id, title, level_id, description, instructor_id, instructor_name, thumbnail_url, status, estimated_hours, created_at, updated_at'
    )
    .single();

  if (error) throw error;
  return mapCourseRow(data as CourseRow);
}

/**
 * Courses cannot be deleted in PostgreSQL (audit & student-record integrity).
 * Archiving transitions status to 'ARCHIVED'.
 */
export async function archiveCourse(courseId: string): Promise<CourseRecord> {
  return updateCourse({ id: courseId, status: 'ARCHIVED' });
}

export async function fetchCourseInstructors(): Promise<CourseInstructorRow[]> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from('course_instructors')
    .select('course_id, instructor_id, assigned_by, assigned_at');

  if (error) throw error;
  return (data as CourseInstructorRow[]) || [];
}

export async function adminAssignCourseInstructor(
  courseId: string,
  instructorId: string
): Promise<void> {
  const supabase = getSupabaseClient();
  const { error } = await supabase.rpc('admin_assign_course_instructor', {
    p_course_id: courseId,
    p_instructor_id: instructorId,
  });
  if (error) throw error;
}

export async function adminRemoveCourseInstructor(
  courseId: string,
  instructorId: string
): Promise<void> {
  const supabase = getSupabaseClient();
  const { error } = await supabase.rpc('admin_remove_course_instructor', {
    p_course_id: courseId,
    p_instructor_id: instructorId,
  });
  if (error) throw error;
}

// -----------------------------------------------------------------------------
// 4. Lessons
// -----------------------------------------------------------------------------

export async function fetchLessons(courseId?: string): Promise<LessonRecord[]> {
  const supabase = getSupabaseClient();
  let query = supabase
    .from('lessons')
    .select(
      'id, course_id, level_id, number, sort_order, title, duration, focus, summary, lesson_notes, grammar_point, pattern, video_url, video_storage_path, examples, practice_questions, instructor_id, created_at, updated_at'
    )
    .order('sort_order', { ascending: true })
    .order('number', { ascending: true });

  if (courseId) {
    query = query.eq('course_id', courseId);
  }

  const { data, error } = await query;
  if (error) throw error;
  return (data as LessonRow[]).map(mapLessonRow);
}

export async function uploadCourseVideo(params: {
  courseId: string;
  lessonId: string;
  file: File;
}): Promise<string> {
  const allowedTypes = ['video/mp4', 'video/webm', 'video/ogg'];
  if (!allowedTypes.includes(params.file.type)) {
    throw new Error('Course video must be MP4, WebM, or Ogg format.');
  }
  if (params.file.size <= 0 || params.file.size > 50 * 1024 * 1024) {
    throw new Error('Course video must be under 50 MB.');
  }

  const supabase = getSupabaseClient();
  const safeName = sanitizeStorageFileName(params.file.name);
  const videoPath = `${params.courseId}/${params.lessonId}_${safeName}`;

  const { error } = await supabase.storage
    .from(COURSE_VIDEOS_BUCKET)
    .upload(videoPath, params.file, {
      contentType: params.file.type,
      upsert: false,
    });

  if (error) throw error;
  return videoPath;
}

export async function resolveLessonVideoUrl(
  lesson: Pick<LessonRecord, 'videoStoragePath' | 'videoUrl'>,
  expiresInSeconds = 3600
): Promise<string | null> {
  if (lesson.videoStoragePath) {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase.storage
      .from(COURSE_VIDEOS_BUCKET)
      .createSignedUrl(lesson.videoStoragePath, expiresInSeconds);
    if (!error && data?.signedUrl) {
      return data.signedUrl;
    }
  }
  if (lesson.videoUrl && isSafeHttpUrl(lesson.videoUrl)) {
    return lesson.videoUrl;
  }
  return null;
}

export async function createLesson(params: {
  id: string;
  courseId: string;
  levelId: LevelId;
  number: string;
  sortOrder?: number;
  title: string;
  duration: string;
  focus: string;
  summary: string;
  lessonNotes?: string;
  grammarPoint: string;
  pattern: string;
  videoUrl?: string;
  videoStoragePath?: string | null;
  examples?: ExampleSentence[];
  practiceQuestions?: ExerciseQuestion[];
  instructorId: string;
}): Promise<LessonRecord> {
  if (params.videoUrl && !isSafeHttpUrl(params.videoUrl)) {
    throw new Error('Video URL must use http:// or https://.');
  }

  const parsedOrder =
    typeof params.sortOrder === 'number' && Number.isFinite(params.sortOrder)
      ? Math.max(1, Math.round(params.sortOrder))
      : Math.max(1, parseInt(params.number, 10) || 1);

  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from('lessons')
    .insert({
      id: params.id,
      course_id: params.courseId,
      level_id: params.levelId,
      number: params.number.trim(),
      sort_order: parsedOrder,
      title: params.title.trim(),
      duration: params.duration.trim() || '15 min',
      focus: params.focus.trim() || 'Core Skill',
      summary: params.summary.trim(),
      lesson_notes: params.lessonNotes?.trim() || '',
      grammar_point: params.grammarPoint.trim(),
      pattern: params.pattern.trim(),
      video_url: params.videoUrl?.trim() || '',
      video_storage_path: params.videoStoragePath ?? null,
      examples: params.examples ?? [],
      practice_questions: params.practiceQuestions ?? [],
      instructor_id: params.instructorId,
    })
    .select(
      'id, course_id, level_id, number, sort_order, title, duration, focus, summary, lesson_notes, grammar_point, pattern, video_url, video_storage_path, examples, practice_questions, instructor_id, created_at, updated_at'
    )
    .single();

  if (error) throw error;
  return mapLessonRow(data as LessonRow);
}

export async function updateLesson(params: {
  id: string;
  number?: string;
  sortOrder?: number;
  title?: string;
  duration?: string;
  focus?: string;
  summary?: string;
  lessonNotes?: string;
  grammarPoint?: string;
  pattern?: string;
  videoUrl?: string;
  videoStoragePath?: string | null;
  examples?: ExampleSentence[];
  practiceQuestions?: ExerciseQuestion[];
}): Promise<LessonRecord> {
  if (params.videoUrl !== undefined && !isSafeHttpUrl(params.videoUrl)) {
    throw new Error('Video URL must use http:// or https://.');
  }

  const supabase = getSupabaseClient();
  const payload: Record<string, unknown> = {
    updated_at: new Date().toISOString(),
  };
  if (params.number !== undefined) payload.number = params.number.trim();
  if (params.sortOrder !== undefined) payload.sort_order = Math.max(1, Math.round(params.sortOrder));
  if (params.title !== undefined) payload.title = params.title.trim();
  if (params.duration !== undefined) payload.duration = params.duration.trim();
  if (params.focus !== undefined) payload.focus = params.focus.trim();
  if (params.summary !== undefined) payload.summary = params.summary.trim();
  if (params.lessonNotes !== undefined) payload.lesson_notes = params.lessonNotes.trim();
  if (params.grammarPoint !== undefined) payload.grammar_point = params.grammarPoint.trim();
  if (params.pattern !== undefined) payload.pattern = params.pattern.trim();
  if (params.videoUrl !== undefined) payload.video_url = params.videoUrl.trim();
  if (params.videoStoragePath !== undefined) payload.video_storage_path = params.videoStoragePath;
  if (params.examples !== undefined) payload.examples = params.examples;
  if (params.practiceQuestions !== undefined) payload.practice_questions = params.practiceQuestions;

  const { data, error } = await supabase
    .from('lessons')
    .update(payload)
    .eq('id', params.id)
    .select(
      'id, course_id, level_id, number, sort_order, title, duration, focus, summary, lesson_notes, grammar_point, pattern, video_url, video_storage_path, examples, practice_questions, instructor_id, created_at, updated_at'
    )
    .single();

  if (error) throw error;
  return mapLessonRow(data as LessonRow);
}

export async function deleteLesson(lessonId: string): Promise<void> {
  const supabase = getSupabaseClient();
  const { error } = await supabase.from('lessons').delete().eq('id', lessonId);
  if (error) throw error;
}

// -----------------------------------------------------------------------------
// 5. Materials & Private Supabase Storage
// -----------------------------------------------------------------------------

function sanitizeStorageFileName(fileName: string): string {
  return fileName.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 120) || 'material.pdf';
}

export async function fetchMaterials(courseId?: string): Promise<SupabaseMaterialRecord[]> {
  const supabase = getSupabaseClient();
  let query = supabase
    .from('materials')
    .select(
      'id, course_id, lesson_id, level_id, title, description, file_name, file_type, file_size_bytes, storage_path, resource_url, uploaded_by, uploaded_by_name, created_at'
    )
    .order('created_at', { ascending: false });

  if (courseId) {
    query = query.eq('course_id', courseId);
  }

  const { data, error } = await query;
  if (error) throw error;
  return (data as MaterialRow[]).map(mapMaterialRow);
}

/**
 * Uploads a learning material (max 5 MB) into the private 'course-materials' bucket
 * under `<course_id>/<material_id>_<filename>` (required by storage RLS policies),
 * then inserts the metadata row into `public.materials`.
 */
export async function uploadAndCreateMaterial(params: {
  id: string;
  courseId: string;
  lessonId?: string | null;
  levelId: LevelId;
  title: string;
  description: string;
  file: File;
  uploadedBy: string;
  uploadedByName: string;
}): Promise<SupabaseMaterialRecord> {
  if (params.file.size <= 0 || params.file.size > 5 * 1024 * 1024) {
    throw new Error('Material file must be between 1 byte and 5 MB.');
  }

  const supabase = getSupabaseClient();
  const safeName = sanitizeStorageFileName(params.file.name);
  const storagePath = `${params.courseId}/${params.id}_${safeName}`;

  const { error: uploadError } = await supabase.storage
    .from(COURSE_MATERIALS_BUCKET)
    .upload(storagePath, params.file, {
      contentType: params.file.type || 'application/octet-stream',
      upsert: false,
    });

  if (uploadError) {
    throw uploadError;
  }

  const { data, error: insertError } = await supabase
    .from('materials')
    .insert({
      id: params.id,
      course_id: params.courseId,
      lesson_id: params.lessonId || null,
      level_id: params.levelId,
      title: params.title.trim(),
      description: params.description.trim(),
      file_name: params.file.name,
      file_type: params.file.type || 'application/octet-stream',
      file_size_bytes: params.file.size,
      storage_path: storagePath,
      resource_url: '',
      uploaded_by: params.uploadedBy,
      uploaded_by_name: params.uploadedByName,
    })
    .select(
      'id, course_id, lesson_id, level_id, title, description, file_name, file_type, file_size_bytes, storage_path, resource_url, uploaded_by, uploaded_by_name, created_at'
    )
    .single();

  if (insertError) {
    // Clean up orphaned file if metadata insert fails
    await supabase.storage.from(COURSE_MATERIALS_BUCKET).remove([storagePath]).catch(() => {});
    throw insertError;
  }

  return mapMaterialRow(data as MaterialRow);
}

/**
 * Generates a short-lived signed download URL for private Storage materials,
 * falling back to legacy resourceUrl if no storage_path is present.
 */
export async function resolveMaterialDownloadUrl(
  material: Pick<SupabaseMaterialRecord, 'storagePath' | 'resourceUrl'>,
  expiresInSeconds = 300
): Promise<string> {
  if (!material.storagePath) {
    if (!material.resourceUrl) {
      throw new Error('No file path or URL is associated with this material.');
    }
    return material.resourceUrl;
  }

  const supabase = getSupabaseClient();
  const { data, error } = await supabase.storage
    .from(COURSE_MATERIALS_BUCKET)
    .createSignedUrl(material.storagePath, expiresInSeconds);

  if (error || !data?.signedUrl) {
    throw error || new Error('Could not generate signed download link.');
  }

  return data.signedUrl;
}

export async function deleteMaterial(material: {
  id: string;
  storagePath?: string | null;
}): Promise<void> {
  const supabase = getSupabaseClient();

  const { error: dbError } = await supabase
    .from('materials')
    .delete()
    .eq('id', material.id);

  if (dbError) throw dbError;

  if (material.storagePath) {
    await supabase.storage
      .from(COURSE_MATERIALS_BUCKET)
      .remove([material.storagePath])
      .catch(() => {});
  }
}

// -----------------------------------------------------------------------------
// 6. Assessments & Protected Answer Keys
// -----------------------------------------------------------------------------

export async function fetchAssessments(options?: {
  courseId?: string;
  includeAnswerKeysForStaff?: boolean;
}): Promise<SupabaseAssessmentRecord[]> {
  const supabase = getSupabaseClient();
  let query = supabase
    .from('assessments')
    .select(
      'id, course_id, lesson_id, level_id, title, type, instructions, due_date, max_score, questions, instructor_id, created_at, updated_at'
    )
    .order('created_at', { ascending: false });

  if (options?.courseId) {
    query = query.eq('course_id', options.courseId);
  }

  const { data, error } = await query;
  if (error) throw error;

  const keyMap = new Map<string, number[]>();
  if (options?.includeAnswerKeysForStaff) {
    const { data: keysData, error: keyError } = await supabase
      .from('assessment_answer_keys')
      .select('assessment_id, course_id, correct_answers, updated_at');

    if (!keyError && keysData) {
      for (const k of keysData as AnswerKeyRow[]) {
        if (Array.isArray(k.correct_answers)) {
          keyMap.set(k.assessment_id, k.correct_answers);
        }
      }
    }
  }

  return (data as AssessmentRow[]).map((row) =>
    mapAssessmentRow(row, keyMap.get(row.id))
  );
}

/**
 * Creates an assessment and, for QUIZ assessments, writes the answer key to
 * `assessment_answer_keys`. `strip_assessment_answer_keys` trigger ensures
 * `assessments.questions` never retains answer keys for student queries.
 */
export async function createAssessmentWithAnswerKey(params: {
  id: string;
  courseId: string;
  lessonId?: string | null;
  levelId: LevelId;
  title: string;
  type: AssessmentType;
  instructions: string;
  dueDate?: string;
  maxScore: number;
  questions: Array<{
    id: string;
    questionType?: 'MCQ' | 'SHORT_ANSWER';
    prompt: string;
    options: string[];
    correctIndex?: number;
  }>;
  instructorId: string;
}): Promise<SupabaseAssessmentRecord> {
  const supabase = getSupabaseClient();

  const sanitizedQuestions = params.questions.map((q) => ({
    id: q.id,
    questionType: q.questionType ?? 'MCQ',
    prompt: q.prompt,
    options: q.options,
  }));

  const { data, error } = await supabase
    .from('assessments')
    .insert({
      id: params.id,
      course_id: params.courseId,
      lesson_id: params.lessonId || null,
      level_id: params.levelId,
      title: params.title.trim(),
      type: params.type,
      instructions: params.instructions.trim(),
      due_date: params.dueDate?.trim() || null,
      max_score: params.maxScore,
      questions: sanitizedQuestions,
      instructor_id: params.instructorId,
    })
    .select(
      'id, course_id, lesson_id, level_id, title, type, instructions, due_date, max_score, questions, instructor_id, created_at, updated_at'
    )
    .single();

  if (error) throw error;

  let correctAnswers: number[] | undefined;
  if (params.type === 'QUIZ') {
    correctAnswers = params.questions.map((q) =>
      typeof q.correctIndex === 'number' ? q.correctIndex : 0
    );

    const { error: keyError } = await supabase
      .from('assessment_answer_keys')
      .upsert(
        {
          assessment_id: params.id,
          course_id: params.courseId,
          correct_answers: correctAnswers,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'assessment_id' }
      );

    if (keyError) {
      try {
        await supabase.from('assessments').delete().eq('id', params.id);
      } catch {
        // Ignore cleanup failure
      }
      throw keyError;
    }
  }

  return mapAssessmentRow(data as AssessmentRow, correctAnswers);
}

export async function deleteAssessment(assessmentId: string): Promise<void> {
  const supabase = getSupabaseClient();
  // Delete answer key first if one exists (foreign key is ON DELETE RESTRICT)
  await supabase
    .from('assessment_answer_keys')
    .delete()
    .eq('assessment_id', assessmentId);

  const { error } = await supabase
    .from('assessments')
    .delete()
    .eq('id', assessmentId);

  if (error) throw error;
}

// -----------------------------------------------------------------------------
// 7. Enrollments & Lesson Completions (Trigger-Computed Progress)
// -----------------------------------------------------------------------------

export async function fetchEnrollments(studentId?: string): Promise<EnrollmentRecord[]> {
  const supabase = getSupabaseClient();
  let query = supabase
    .from('enrollments')
    .select(
      'id, student_id, student_name, course_id, level_id, status, progress_percent, last_accessed_at, enrolled_at, updated_at'
    )
    .order('enrolled_at', { ascending: false });

  if (studentId) {
    query = query.eq('student_id', studentId);
  }

  const { data, error } = await query;
  if (error) throw error;
  return (data as EnrollmentRow[]).map(mapEnrollmentRow);
}

export async function enrollStudentInCourse(params: {
  studentId: string;
  studentName: string;
  courseId: string;
  levelId: LevelId;
}): Promise<EnrollmentRecord> {
  const supabase = getSupabaseClient();
  const enrollmentId = `enr_${params.studentId.replace(/-/g, '')}_${params.courseId}`;

  const { data, error } = await supabase
    .from('enrollments')
    .insert({
      id: enrollmentId,
      student_id: params.studentId,
      student_name: params.studentName,
      course_id: params.courseId,
      level_id: params.levelId,
      status: 'ACTIVE',
      progress_percent: 0,
    })
    .select(
      'id, student_id, student_name, course_id, level_id, status, progress_percent, last_accessed_at, enrolled_at, updated_at'
    )
    .single();

  if (error) throw error;
  return mapEnrollmentRow(data as EnrollmentRow);
}

export async function recordCourseAccess(courseId: string): Promise<void> {
  const supabase = getSupabaseClient();
  await supabase.rpc('record_course_access', { p_course_id: courseId });
}

export async function fetchLessonCompletions(
  studentId?: string
): Promise<LessonCompletionRow[]> {
  const supabase = getSupabaseClient();
  let query = supabase
    .from('lesson_completions')
    .select('id, student_id, course_id, lesson_id, completed_at');

  if (studentId) {
    query = query.eq('student_id', studentId);
  }

  const { data, error } = await query;
  if (error) throw error;
  return (data as LessonCompletionRow[]) || [];
}

/**
 * Inserts a lesson completion row.
 * Database triggers automatically recompute `enrollments.progress_percent`,
 * `profiles.completed_lesson_ids`, `profiles.badges`, and verified certificate issuance.
 */
export async function markLessonCompleted(params: {
  studentId: string;
  courseId: string;
  lessonId: string;
}): Promise<LessonCompletionRow> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from('lesson_completions')
    .upsert(
      {
        student_id: params.studentId,
        course_id: params.courseId,
        lesson_id: params.lessonId,
      },
      { onConflict: 'student_id,lesson_id' }
    )
    .select('id, student_id, course_id, lesson_id, completed_at')
    .single();

  if (error) throw error;
  return data as LessonCompletionRow;
}

export async function unmarkLessonCompleted(params: {
  studentId: string;
  lessonId: string;
}): Promise<void> {
  const supabase = getSupabaseClient();
  const { error } = await supabase
    .from('lesson_completions')
    .delete()
    .eq('student_id', params.studentId)
    .eq('lesson_id', params.lessonId);

  if (error) throw error;
}

// -----------------------------------------------------------------------------
// 8. Submissions & Server-Side Quiz Grading
// -----------------------------------------------------------------------------

export async function fetchSubmissions(
  studentId?: string
): Promise<SupabaseSubmissionRecord[]> {
  const supabase = getSupabaseClient();
  let query = supabase
    .from('submissions')
    .select(
      'id, assessment_id, assessment_title, assessment_type, course_id, level_id, student_id, student_name, written_response, answers, question_responses, attachment_path, attachment_name, attachment_type, score, max_score, status, feedback, graded_by, graded_by_id, submitted_at, graded_at'
    )
    .order('submitted_at', { ascending: false });

  if (studentId) {
    query = query.eq('student_id', studentId);
  }

  const { data, error } = await query;
  if (error) throw error;
  return (data as SubmissionRow[]).map(mapSubmissionRow);
}

/**
 * Submits a QUIZ assessment via the SECURITY DEFINER `submit_quiz_attempt` RPC.
 * Grading occurs exclusively on the server against `assessment_answer_keys`.
 */
export async function submitQuizAttempt(params: {
  assessmentId: string;
  answers: number[];
}): Promise<SupabaseSubmissionRecord> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase.rpc('submit_quiz_attempt', {
    p_assessment_id: params.assessmentId,
    p_answers: params.answers,
  });

  if (error) throw error;
  return mapSubmissionRow(data as SubmissionRow);
}

export async function uploadAssignmentAttachment(params: {
  courseId: string;
  studentId: string;
  assessmentId: string;
  file: File;
}): Promise<{ attachmentPath: string; attachmentName: string; attachmentType: string }> {
  if (params.file.size <= 0 || params.file.size > 5 * 1024 * 1024) {
    throw new Error('Assignment attachment must be between 1 byte and 5 MB.');
  }
  const supabase = getSupabaseClient();
  const safeName = sanitizeStorageFileName(params.file.name);
  const attachmentPath = `${params.courseId}/${params.studentId}/${params.assessmentId}_${Date.now()}_${safeName}`;

  const { error } = await supabase.storage
    .from(ASSIGNMENT_SUBMISSIONS_BUCKET)
    .upload(attachmentPath, params.file, {
      contentType: params.file.type || 'application/octet-stream',
      upsert: false,
    });

  if (error) throw error;

  return {
    attachmentPath,
    attachmentName: params.file.name,
    attachmentType: params.file.type || 'application/octet-stream',
  };
}

export async function resolveSubmissionAttachmentUrl(
  attachmentPath: string,
  expiresInSeconds = 300
): Promise<string> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase.storage
    .from(ASSIGNMENT_SUBMISSIONS_BUCKET)
    .createSignedUrl(attachmentPath, expiresInSeconds);

  if (error || !data?.signedUrl) {
    throw error || new Error('Could not generate signed attachment link.');
  }
  return data.signedUrl;
}

/**
 * Submits an ASSIGNMENT assessment. `trg_guard_submission_insert` locks score=0
 * and status='SUBMITTED' server-side. Supports written responses, short-answer items,
 * and optional private file attachments.
 */
export async function submitWrittenAssignment(params: {
  assessmentId: string;
  assessmentTitle: string;
  courseId: string;
  levelId: LevelId;
  studentId: string;
  studentName: string;
  writtenResponse: string;
  questionResponses?: QuestionResponseEntry[];
  attachmentFile?: File | null;
  maxScore: number;
}): Promise<SupabaseSubmissionRecord> {
  const supabase = getSupabaseClient();
  const submissionId = `sub_${params.studentId.replace(/-/g, '')}_${params.assessmentId}`;

  let attachmentMeta: {
    attachmentPath: string;
    attachmentName: string;
    attachmentType: string;
  } | null = null;

  if (params.attachmentFile) {
    attachmentMeta = await uploadAssignmentAttachment({
      courseId: params.courseId,
      studentId: params.studentId,
      assessmentId: params.assessmentId,
      file: params.attachmentFile,
    });
  }

  const { data, error } = await supabase
    .from('submissions')
    .insert({
      id: submissionId,
      assessment_id: params.assessmentId,
      assessment_title: params.assessmentTitle,
      assessment_type: 'ASSIGNMENT',
      course_id: params.courseId,
      level_id: params.levelId,
      student_id: params.studentId,
      student_name: params.studentName,
      written_response: params.writtenResponse.trim(),
      answers: [],
      question_responses: params.questionResponses ?? [],
      attachment_path: attachmentMeta?.attachmentPath ?? null,
      attachment_name: attachmentMeta?.attachmentName ?? '',
      attachment_type: attachmentMeta?.attachmentType ?? '',
      score: 0,
      max_score: params.maxScore,
      status: 'SUBMITTED',
      feedback: '',
      graded_by: '',
    })
    .select(
      'id, assessment_id, assessment_title, assessment_type, course_id, level_id, student_id, student_name, written_response, answers, question_responses, attachment_path, attachment_name, attachment_type, score, max_score, status, feedback, graded_by, graded_by_id, submitted_at, graded_at'
    )
    .single();

  if (error) {
    if (attachmentMeta?.attachmentPath) {
      await supabase.storage
        .from(ASSIGNMENT_SUBMISSIONS_BUCKET)
        .remove([attachmentMeta.attachmentPath])
        .catch(() => {});
    }
    throw error;
  }
  return mapSubmissionRow(data as SubmissionRow);
}

/**
 * Grades a student submission. `trg_guard_submission_update` validates score range,
 * enforces status='GRADED', records grader identity/timestamp, and evaluates certificate eligibility.
 */
export async function gradeStudentSubmission(params: {
  submissionId: string;
  score: number;
  feedback: string;
}): Promise<SupabaseSubmissionRecord> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from('submissions')
    .update({
      score: params.score,
      feedback: params.feedback.trim(),
    })
    .eq('id', params.submissionId)
    .select(
      'id, assessment_id, assessment_title, assessment_type, course_id, level_id, student_id, student_name, written_response, answers, question_responses, attachment_path, attachment_name, attachment_type, score, max_score, status, feedback, graded_by, graded_by_id, submitted_at, graded_at'
    )
    .single();

  if (error) throw error;
  return mapSubmissionRow(data as SubmissionRow);
}

// -----------------------------------------------------------------------------
// 9. Certificates & Audit Log
// -----------------------------------------------------------------------------

export async function fetchCertificates(
  studentId?: string
): Promise<SupabaseCertificateRecord[]> {
  const supabase = getSupabaseClient();
  let query = supabase
    .from('certificates')
    .select(
      'id, student_id, student_name, course_id, course_title, level_id, verification_code, status, issued_at, revoked_at, revoked_by, revocation_reason'
    )
    .order('issued_at', { ascending: false });

  if (studentId) {
    query = query.eq('student_id', studentId);
  }

  const { data, error } = await query;
  if (error) throw error;
  return (data as CertificateRow[]).map(mapCertificateRow);
}

export async function revokeCertificate(params: {
  certificateId: string;
  reason: string;
}): Promise<SupabaseCertificateRecord> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase.rpc('revoke_certificate', {
    p_certificate_id: params.certificateId,
    p_reason: params.reason.trim(),
  });

  if (error) throw error;
  return mapCertificateRow(data as CertificateRow);
}

export async function verifyCertificateCode(
  code: string
): Promise<CertificateVerificationResult | null> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase.rpc('verify_certificate_code', {
    p_code: code.trim(),
  });

  if (error) throw error;
  const rows = Array.isArray(data) ? data : data ? [data] : [];
  if (rows.length === 0) return null;

  const row = rows[0] as {
    verification_code: string;
    status: 'VALID' | 'REVOKED';
    student_name: string;
    course_title: string;
    level_id: LevelId;
    issued_at: string;
    revoked_at: string | null;
    revocation_reason: string | null;
  };

  return {
    verificationCode: row.verification_code,
    status: row.status,
    studentName: row.student_name,
    courseTitle: row.course_title,
    levelId: row.level_id,
    issuedAt: row.issued_at,
    revokedAt: row.revoked_at,
    revocationReason: row.revocation_reason,
  };
}

export async function fetchAdminAuditLog(limit = 100): Promise<AdminAuditLogEntry[]> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from('admin_audit_log')
    .select(
      'id, actor_id, actor_role, action, entity_type, entity_id, target_user_id, details, created_at'
    )
    .order('created_at', { ascending: false })
    .limit(limit);

  if (error) throw error;
  return ((data as Array<{
    id: string;
    actor_id: string | null;
    actor_role: string;
    action: string;
    entity_type: string;
    entity_id: string;
    target_user_id: string | null;
    details: Record<string, unknown>;
    created_at: string;
  }>) || []).map((row) => ({
    id: row.id,
    actorId: row.actor_id,
    actorRole: row.actor_role,
    action: row.action,
    entityType: row.entity_type,
    entityId: row.entity_id,
    targetUserId: row.target_user_id,
    details: row.details || {},
    createdAt: row.created_at,
  }));
}

// -----------------------------------------------------------------------------
// 10. Starter Curriculum Seeding (Idempotent, Staff-Only)
// -----------------------------------------------------------------------------

let starterCurriculumPromise: Promise<void> | null = null;

/**
 * Equivalent of ensureStarterCurriculumInFirestore() for Supabase PostgreSQL.
 * Note: learning_levels are already seeded by supabase/schema.sql.
 * Idempotently populates any missing starter courses, lessons, assessments,
 * and separated assessment_answer_keys. Safe against concurrent mounts and partial runs.
 */
export async function ensureStarterCurriculumInSupabase(
  staffUserId: string,
  staffName: string
): Promise<void> {
  if (starterCurriculumPromise) {
    return starterCurriculumPromise;
  }

  starterCurriculumPromise = (async () => {
    const supabase = getSupabaseClient();

    const [coursesRes, lessonsRes, assessmentsRes] = await Promise.all([
      supabase.from('courses').select('id'),
      supabase.from('lessons').select('id'),
      supabase.from('assessments').select('id'),
    ]);

    if (coursesRes.error) throw coursesRes.error;
    if (lessonsRes.error) throw lessonsRes.error;
    if (assessmentsRes.error) throw assessmentsRes.error;

    const existingCourseIds = new Set(
      (coursesRes.data ?? []).map((r: { id: string }) => r.id)
    );
    const existingLessonIds = new Set(
      (lessonsRes.data ?? []).map((r: { id: string }) => r.id)
    );
    const existingAssessmentIds = new Set(
      (assessmentsRes.data ?? []).map((r: { id: string }) => r.id)
    );

    const starterCourseIds = COURSE_LEVELS.map((lvl) => `course-${lvl.id}-core`);
    const allStarterCoursesExist = starterCourseIds.every((id) =>
      existingCourseIds.has(id)
    );

    // If custom courses exist alongside all starter courses, nothing left to seed
    if (existingCourseIds.size > 0 && allStarterCoursesExist) {
      return;
    }

    for (const lvl of COURSE_LEVELS) {
      const courseId = `course-${lvl.id}-core`;

      if (!existingCourseIds.has(courseId)) {
        await createCourse({
          id: courseId,
          title: `${lvl.title} English Foundations`,
          levelId: lvl.id,
          description: lvl.detailedOverview,
          instructorId: staffUserId,
          instructorName: staffName,
          thumbnailUrl: lvl.imagePath,
          status: 'PUBLISHED',
          estimatedHours: lvl.estimatedHours,
        });
        existingCourseIds.add(courseId);
      }

      const missingLessons = lvl.lessons
        .map((lesson, idx) => ({ lesson, idx }))
        .filter(({ lesson }) => !existingLessonIds.has(`lesson-${lesson.id}`));

      if (missingLessons.length > 0) {
        const { error: lessonInsertErr } = await supabase.from('lessons').insert(
          missingLessons.map(({ lesson, idx }) => ({
            id: `lesson-${lesson.id}`,
            course_id: courseId,
            level_id: lvl.id,
            number: lesson.number,
            sort_order: lesson.sortOrder ?? idx + 1,
            title: lesson.title.trim(),
            duration: lesson.duration.trim() || '15 min',
            focus: lesson.focus.trim() || 'Core Skill',
            summary: lesson.summary.trim(),
            lesson_notes: lesson.lessonNotes?.trim() || '',
            grammar_point: lesson.grammarPoint.trim(),
            pattern: lesson.pattern.trim(),
            video_url: lesson.videoUrl?.trim() || '',
            video_storage_path: null,
            examples: lesson.examples,
            practice_questions: lesson.exercises,
            instructor_id: staffUserId,
          }))
        );
        if (lessonInsertErr) throw lessonInsertErr;
        for (const { lesson } of missingLessons) {
          existingLessonIds.add(`lesson-${lesson.id}`);
        }
      }

      const quizId = `quiz-${lvl.id}-checkpoint`;
      if (!existingAssessmentIds.has(quizId)) {
        const firstLessonExercises = lvl.lessons[0]?.exercises ?? [];
        await createAssessmentWithAnswerKey({
          id: quizId,
          courseId,
          lessonId: lvl.lessons[0] ? `lesson-${lvl.lessons[0].id}` : null,
          levelId: lvl.id,
          title: `${lvl.title} Grammar Checkpoint Quiz`,
          type: 'QUIZ',
          instructions: `Complete this checkpoint quiz covering core ${lvl.title.toLowerCase()} grammar and sentence structure.`,
          dueDate: 'Self-paced',
          maxScore: Math.max(firstLessonExercises.length * 10, 10),
          questions: firstLessonExercises.map((ex) => ({
            id: ex.id,
            questionType: 'MCQ',
            prompt: ex.context ? `${ex.prompt} (${ex.context})` : ex.prompt,
            options: ex.options,
            correctIndex: ex.correctIndex,
          })),
          instructorId: staffUserId,
        });
        existingAssessmentIds.add(quizId);
      }

      const assignmentId = `assignment-${lvl.id}-writing`;
      if (!existingAssessmentIds.has(assignmentId)) {
        await createAssessmentWithAnswerKey({
          id: assignmentId,
          courseId,
          lessonId: lvl.lessons[lvl.lessons.length - 1]
            ? `lesson-${lvl.lessons[lvl.lessons.length - 1].id}`
            : null,
          levelId: lvl.id,
          title: `${lvl.title} Practical Writing Task`,
          type: 'ASSIGNMENT',
          instructions:
            lvl.id === 'beginner'
              ? 'Write a short paragraph (5–7 sentences) describing your daily routine using present simple verbs and correct articles.'
              : lvl.id === 'intermediate'
              ? 'Write a polite professional email (100–140 words) proposing a project meeting and using at least one conditional sentence.'
              : 'Write a 150-word analytical paragraph evaluating a trend in modern education using academic hedging and at least one inverted clause.',
          dueDate: 'Open submission',
          maxScore: 100,
          questions: [],
          instructorId: staffUserId,
        });
        existingAssessmentIds.add(assignmentId);
      }
    }
  })().finally(() => {
    starterCurriculumPromise = null;
  });

  return starterCurriculumPromise;
}

/**
 * Syncs interactive practice completion from LevelWorkspace to `lesson_completions`
 * only if the matching lesson exists in `public.lessons` and the student is enrolled
 * in that course (matching schema RLS constraints). Fails gracefully otherwise.
 */
export async function tryMarkPracticeLessonCompleted(
  studentId: string,
  rawLessonId: string
): Promise<boolean> {
  try {
    const supabase = getSupabaseClient();
    const candidateIds = rawLessonId.startsWith('lesson-')
      ? [rawLessonId]
      : [`lesson-${rawLessonId}`, rawLessonId];

    const { data: lessonRows, error: lessonErr } = await supabase
      .from('lessons')
      .select('id, course_id')
      .in('id', candidateIds)
      .limit(1);

    if (lessonErr || !lessonRows || lessonRows.length === 0) {
      return false;
    }

    const lesson = lessonRows[0] as { id: string; course_id: string };
    const { data: enrollmentRows, error: enrollErr } = await supabase
      .from('enrollments')
      .select('id')
      .eq('student_id', studentId)
      .eq('course_id', lesson.course_id)
      .limit(1);

    if (enrollErr || !enrollmentRows || enrollmentRows.length === 0) {
      return false;
    }

    await markLessonCompleted({
      studentId,
      courseId: lesson.course_id,
      lessonId: lesson.id,
    });
    return true;
  } catch {
    return false;
  }
}
