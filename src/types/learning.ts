export type LevelId = 'beginner' | 'intermediate' | 'advanced';

export type UserRole = 'STUDENT' | 'INSTRUCTOR' | 'ADMINISTRATOR';

export type AccountStatus = 'ACTIVE' | 'SUSPENDED';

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
  title: string;
  duration: string;
  focus: string;
  summary: string;
  grammarPoint: string;
  pattern: string;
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
  title: string;
  duration: string;
  focus: string;
  summary: string;
  grammarPoint: string;
  pattern: string;
  examples?: ExampleSentence[];
  instructorId: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface MaterialRecord {
  id: string;
  courseId: string;
  levelId: LevelId;
  title: string;
  description: string;
  fileName: string;
  fileType: string;
  fileSizeBytes: number;
  resourceUrl: string;
  uploadedBy: string;
  uploadedByName: string;
  createdAt?: unknown;
}

export interface AssessmentQuestion {
  id: string;
  prompt: string;
  options: string[];
  correctIndex: number;
}

export interface AssessmentRecord {
  id: string;
  courseId: string;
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
  progressPercent: number;
  enrolledAt?: unknown;
  updatedAt?: unknown;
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
  score: number;
  maxScore: number;
  status: SubmissionStatus;
  feedback: string;
  gradedBy: string;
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
  issuedAt?: unknown;
}
