export type LevelId = 'beginner' | 'intermediate' | 'advanced';

export type UserRole = 'STUDENT' | 'INSTRUCTOR' | 'ADMINISTRATOR';

export type AccountStatus = 'ACTIVE' | 'SUSPENDED' | 'DEACTIVATED';

export type CourseStatus = 'PUBLISHED' | 'DRAFT' | 'ARCHIVED';

export type AssessmentType = 'QUIZ' | 'ASSIGNMENT';

export type SubmissionStatus = 'SUBMITTED' | 'GRADED';

export type PageView =
  | 'home'
  | 'beginner'
  | 'intermediate'
  | 'advanced'
  | 'signin'
  | 'register'
  | 'reset-password'
  | 'staff-signin'
  | 'student-dashboard'
  | 'instructor-dashboard'
  | 'admin-dashboard';

export type StudentTab =
  | 'dashboard'
  | 'courses'
  | 'progress'
  | 'assessments'
  | 'certificates'
  | 'profile';

export type InstructorTab =
  | 'overview'
  | 'students'
  | 'courses'
  | 'materials'
  | 'assessments'
  | 'submissions'
  | 'profile';

export type AdminTab =
  | 'overview'
  | 'users'
  | 'instructors'
  | 'courses'
  | 'levels'
  | 'reports'
  | 'profile';

export type InfoModalType = 'about' | 'contact' | 'privacy' | 'terms' | null;

export interface ExampleSentence {
  phrase: string;
  highlight: string;
  note: string;
}

export interface ExerciseQuestion {
  id: string;
  prompt: string;
  context?: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface Lesson {
  id: string;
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
  examples: ExampleSentence[];
  exercises: ExerciseQuestion[];
}

export interface CourseLevel {
  id: LevelId;
  title: string;
  cefr: string;
  shortDescription: string;
  detailedOverview: string;
  estimatedHours: string;
  imagePath: string;
  imageAlt: string;
  outcomes: string[];
  lessons: Lesson[];
}

export interface PlacementQuestion {
  id: string;
  levelHint: LevelId;
  prompt: string;
  options: string[];
  correctIndex: number;
}

export interface ProgressState {
  completedLessonIds: string[];
  exerciseScores: Record<string, { correct: number; total: number }>;
}

// Firestore Persistent Models
export interface UserAccount {
  uid: string;
  fullName: string;
  email: string;
  role: UserRole;
  status: AccountStatus;
  learningLevel: LevelId;
  bio?: string;
  avatarUrl?: string;
  avatarPath?: string | null;
  badges: string[];
  completedLessonIds: string[];
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface LearningLevelRecord {
  id: LevelId;
  title: string;
  cefr: string;
  description: string;
  isActive: boolean;
  order: number;
  updatedAt?: unknown;
}

export interface CourseRecord {
  id: string;
  title: string;
  levelId: LevelId;
  description: string;
  instructorId: string;
  instructorName: string;
  thumbnailUrl?: string;
  status: CourseStatus;
  estimatedHours: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface LessonRecord {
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
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface MaterialRecord {
  id: string;
  courseId: string;
  lessonId?: string | null;
  levelId: LevelId;
  title: string;
  description: string;
  fileName: string;
  fileType: string;
  fileSizeBytes: number;
  storagePath?: string | null;
  resourceUrl: string;
  uploadedBy: string;
  uploadedByName: string;
  createdAt?: unknown;
}

export interface AssessmentQuestion {
  id: string;
  questionType?: 'MCQ' | 'SHORT_ANSWER';
  prompt: string;
  options: string[];
  correctIndex?: number;
}

export interface AssessmentRecord {
  id: string;
  courseId: string;
  lessonId?: string | null;
  levelId: LevelId;
  title: string;
  type: AssessmentType;
  instructions: string;
  dueDate?: string;
  maxScore: number;
  questions: AssessmentQuestion[];
  instructorId: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface EnrollmentRecord {
  id: string;
  studentId: string;
  studentName: string;
  courseId: string;
  levelId: LevelId;
  status?: 'ACTIVE' | 'COMPLETED' | 'DROPPED';
  progressPercent: number;
  lastAccessedAt?: unknown;
  enrolledAt?: unknown;
  updatedAt?: unknown;
}

export interface QuestionResponseEntry {
  questionId: string;
  prompt: string;
  response: string;
}

export interface SubmissionRecord {
  id: string;
  assessmentId: string;
  assessmentTitle: string;
  assessmentType: AssessmentType;
  courseId: string;
  levelId: LevelId;
  studentId: string;
  studentName: string;
  writtenResponse: string;
  answers: number[];
  questionResponses?: QuestionResponseEntry[];
  attachmentPath?: string | null;
  attachmentName?: string;
  attachmentType?: string;
  score: number;
  maxScore: number;
  status: SubmissionStatus;
  feedback: string;
  gradedBy: string;
  gradedById?: string | null;
  submittedAt?: unknown;
  gradedAt?: unknown;
}

export interface CertificateRecord {
  id: string;
  studentId: string;
  studentName: string;
  courseId: string;
  courseTitle: string;
  levelId: LevelId;
  verificationCode: string;
  status?: 'VALID' | 'REVOKED';
  issuedAt?: unknown;
  revokedAt?: unknown;
  revokedBy?: string | null;
  revocationReason?: string | null;
}
