import { ChangeEvent, useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  BarChart3,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Download,
  ExternalLink,
  FileText,
  LayoutDashboard,
  Medal,
  Play,
  RotateCcw,
  User,
  Video,
  Volume2,
  XCircle,
} from 'lucide-react';
import { COURSE_LEVELS } from '../../data/curriculum';
import { useAuth } from '../../context/AuthContext';
import { isSafeHttpUrl, isSafeMediaUrl } from '../../lib/supabaseAuth';
import {
  enrollStudentInCourse,
  fetchAssessments,
  fetchCertificates,
  fetchCourses,
  fetchEnrollments,
  fetchLessons,
  fetchMaterials,
  fetchSubmissions,
  formatSupabaseDataError,
  isSupabaseSchemaMissingError,
  markLessonCompleted,
  recordCourseAccess,
  resolveLessonVideoUrl,
  resolveMaterialDownloadUrl,
  resolveSubmissionAttachmentUrl,
  submitQuizAttempt,
  submitWrittenAssignment,
} from '../../lib/supabaseData';
import {
  AssessmentRecord,
  CertificateRecord,
  CourseRecord,
  EnrollmentRecord,
  LessonRecord,
  LevelId,
  MaterialRecord,
  QuestionResponseEntry,
  StudentTab,
  SubmissionRecord,
  UserAccount,
} from '../../types/learning';
import { DashboardLayout, SidebarNavItem } from './DashboardLayout';
import { ProfileSection } from './ProfileSection';

interface StudentDashboardProps {
  profile: UserAccount;
  onOpenLevelPractice: (level: LevelId) => void;
  onSignOut: () => void;
}

const SIDEBAR_ITEMS: SidebarNavItem<StudentTab>[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'courses', label: 'My Courses', icon: BookOpen },
  { id: 'progress', label: 'My Progress', icon: BarChart3 },
  { id: 'assessments', label: 'Assessments', icon: ClipboardCheck },
  { id: 'certificates', label: 'Certificates', icon: Award },
  { id: 'profile', label: 'My Profile', icon: User },
];

export function StudentDashboard({
  profile,
  onOpenLevelPractice,
  onSignOut,
}: StudentDashboardProps) {
  const { authUser, refreshProfile } = useAuth();
  const [activeTab, setActiveTab] = useState<StudentTab>('dashboard');

  const [courses, setCourses] = useState<CourseRecord[]>([]);
  const [lessons, setLessons] = useState<LessonRecord[]>([]);
  const [materials, setMaterials] = useState<MaterialRecord[]>([]);
  const [assessments, setAssessments] = useState<AssessmentRecord[]>([]);
  const [enrollments, setEnrollments] = useState<EnrollmentRecord[]>([]);
  const [submissions, setSubmissions] = useState<SubmissionRecord[]>([]);
  const [certificates, setCertificates] = useState<CertificateRecord[]>([]);

  const [selectedCourseId, setSelectedCourseId] = useState<string | null>(null);
  const [selectedLessonId, setSelectedLessonId] = useState<string | null>(null);
  const [resolvedVideoUrl, setResolvedVideoUrl] = useState<string | null>(null);
  const [practiceAnswers, setPracticeAnswers] = useState<Record<string, number>>({});
  const [practiceSubmitted, setPracticeSubmitted] = useState(false);

  const [activeAssessmentId, setActiveAssessmentId] = useState<string | null>(null);
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [shortResponses, setShortResponses] = useState<Record<string, string>>({});
  const [writtenResponse, setWrittenResponse] = useState('');
  const [assignmentFile, setAssignmentFile] = useState<File | null>(null);

  const [actionMessage, setActionMessage] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [schemaNotice, setSchemaNotice] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const loadStudentData = useCallback(async () => {
    if (!authUser) return;
    try {
      const [
        courseRows,
        lessonRows,
        materialRows,
        assessmentRows,
        enrollmentRows,
        submissionRows,
        certificateRows,
      ] = await Promise.all([
        fetchCourses(),
        fetchLessons(),
        fetchMaterials(),
        fetchAssessments(),
        fetchEnrollments(profile.uid),
        fetchSubmissions(profile.uid),
        fetchCertificates(profile.uid),
      ]);

      setCourses(courseRows.filter((c) => c.status === 'PUBLISHED'));
      setLessons(lessonRows);
      setMaterials(materialRows);
      setAssessments(assessmentRows);
      setEnrollments(enrollmentRows);
      setSubmissions(submissionRows);
      setCertificates(certificateRows);
      setSchemaNotice(null);
    } catch (err) {
      if (isSupabaseSchemaMissingError(err)) {
        setSchemaNotice(formatSupabaseDataError(err));
      } else {
        setActionError(formatSupabaseDataError(err, 'Unable to load your student workspace data.'));
      }
    }
  }, [authUser, profile.uid]);

  useEffect(() => {
    void loadStudentData();
  }, [loadStudentData]);

  const levelMeta =
    COURSE_LEVELS.find((l) => l.id === profile.learningLevel) ?? COURSE_LEVELS[0];

  const enrolledCourseIds = useMemo(
    () => new Set(enrollments.map((e) => e.courseId)),
    [enrollments]
  );

  const enrolledCourses = useMemo(
    () => courses.filter((c) => enrolledCourseIds.has(c.id)),
    [courses, enrolledCourseIds]
  );

  const completedLessonSet = useMemo(
    () => new Set(profile.completedLessonIds || []),
    [profile.completedLessonIds]
  );

  const availableLessons = useMemo(() => {
    if (lessons.length > 0) {
      const relevant =
        enrolledCourseIds.size > 0
          ? lessons.filter((l) => enrolledCourseIds.has(l.courseId))
          : lessons.filter((l) => l.levelId === profile.learningLevel);
      return relevant.sort((a, b) => a.number.localeCompare(b.number));
    }
    return levelMeta.lessons.map((l) => ({
      id: l.id,
      courseId: `core-${profile.learningLevel}`,
      levelId: profile.learningLevel,
      number: l.number,
      title: l.title,
      duration: l.duration,
      focus: l.focus,
      summary: l.summary,
      grammarPoint: l.grammarPoint,
      pattern: l.pattern,
      examples: l.examples,
      instructorId: 'curriculum',
    }));
  }, [lessons, enrolledCourseIds, profile.learningLevel, levelMeta]);

  const completedCount = profile.completedLessonIds?.length ?? 0;
  const totalLessonsRef = Math.max(availableLessons.length, 1);
  const progressPercent = Math.min(
    100,
    Math.round(
      (availableLessons.filter((l) => completedLessonSet.has(l.id)).length / totalLessonsRef) *
        100
    )
  );

  const submittedAssessmentIds = useMemo(
    () => new Set(submissions.map((s) => s.assessmentId)),
    [submissions]
  );

  const pendingAssessments = useMemo(
    () => assessments.filter((a) => !submittedAssessmentIds.has(a.id)),
    [assessments, submittedAssessmentIds]
  );

  const quizResults = useMemo(
    () => submissions.filter((s) => s.assessmentType === 'QUIZ' || s.status === 'GRADED'),
    [submissions]
  );

  const scoreAnalytics = useMemo(() => {
    const graded = submissions.filter((s) => s.status === 'GRADED' && s.maxScore > 0);
    const quizGraded = graded.filter((s) => s.assessmentType === 'QUIZ');
    const assignGraded = graded.filter((s) => s.assessmentType === 'ASSIGNMENT');
    const avg = (items: SubmissionRecord[]) =>
      items.length === 0
        ? null
        : Math.round(
            items.reduce((sum, item) => sum + (item.score / item.maxScore) * 100, 0) / items.length
          );
    return {
      overallAvg: avg(graded),
      quizAvg: avg(quizGraded),
      assignmentAvg: avg(assignGraded),
      gradedCount: graded.length,
    };
  }, [submissions]);

  const computedBadges = useMemo(() => {
    const earned = new Set(profile.badges || []);
    if (completedCount >= 1) earned.add('First Lesson Completed');
    if (completedCount >= 4) earned.add('Level Scholar');
    if (submissions.length >= 1) earned.add('Active Practitioner');
    if (submissions.some((s) => s.maxScore > 0 && s.score / s.maxScore >= 0.8)) {
      earned.add('High Achiever (80%+)');
    }
    if (certificates.some((c) => c.status !== 'REVOKED')) {
      earned.add('Certified Graduate');
    }
    return Array.from(earned);
  }, [profile.badges, completedCount, submissions, certificates]);

  const handleEnrollCourse = async (course: CourseRecord) => {
    setActionError(null);
    setActionMessage(null);
    setBusy(true);
    try {
      await enrollStudentInCourse({
        studentId: profile.uid,
        studentName: profile.fullName,
        courseId: course.id,
        levelId: course.levelId,
      });
      await loadStudentData();
      setActionMessage(`Enrolled in "${course.title}".`);
      setSelectedCourseId(course.id);
    } catch (err) {
      setActionError(formatSupabaseDataError(err, 'Unable to complete enrollment right now.'));
    } finally {
      setBusy(false);
    }
  };

  const handleMarkLessonComplete = async (lesson: LessonRecord) => {
    setActionError(null);
    setActionMessage(null);

    if (!enrolledCourseIds.has(lesson.courseId)) {
      setActionError('Please enrol in this course first before recording lesson completion.');
      return;
    }

    setBusy(true);
    try {
      await markLessonCompleted({
        studentId: profile.uid,
        courseId: lesson.courseId,
        lessonId: lesson.id,
      });
      await Promise.all([refreshProfile(), loadStudentData()]);
      setActionMessage(`Marked "${lesson.title}" as completed.`);
    } catch (err) {
      setActionError(formatSupabaseDataError(err, 'Could not save lesson completion.'));
    } finally {
      setBusy(false);
    }
  };

  const handleDownloadMaterial = async (mat: MaterialRecord) => {
    setActionError(null);
    try {
      const url = await resolveMaterialDownloadUrl({
        storagePath: mat.storagePath ?? null,
        resourceUrl: mat.resourceUrl,
      });
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.target = '_blank';
      anchor.rel = 'noopener noreferrer';
      anchor.download = mat.fileName;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
    } catch (err) {
      setActionError(formatSupabaseDataError(err, 'Unable to open this learning material.'));
    }
  };

  const handleDownloadSubmissionAttachment = async (sub: SubmissionRecord) => {
    if (!sub.attachmentPath) return;
    setActionError(null);
    try {
      const url = await resolveSubmissionAttachmentUrl(sub.attachmentPath);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.target = '_blank';
      anchor.rel = 'noopener noreferrer';
      anchor.download = sub.attachmentName || 'submission-file';
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
    } catch (err) {
      setActionError(formatSupabaseDataError(err, 'Unable to open your submission attachment.'));
    }
  };

  const handleAssignmentFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    setActionError(null);
    const file = e.target.files?.[0];
    if (!file) {
      setAssignmentFile(null);
      return;
    }
    if (file.size <= 0 || file.size > 5 * 1024 * 1024) {
      setActionError('Attachment must be under 5 MB.');
      e.target.value = '';
      return;
    }
    setAssignmentFile(file);
  };

  const handleDownloadCertificatePng = (cert: CertificateRecord) => {
    if (typeof document === 'undefined') return;
    const canvas = document.createElement('canvas');
    canvas.width = 1200;
    canvas.height = 840;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Warm parchment background & borders matching LinguaLearn branding
    ctx.fillStyle = '#FAF7F1';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = '#C66B50';
    ctx.lineWidth = 10;
    ctx.strokeRect(36, 36, canvas.width - 72, canvas.height - 72);

    ctx.strokeStyle = '#382D28';
    ctx.lineWidth = 2;
    ctx.strokeRect(52, 52, canvas.width - 104, canvas.height - 104);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#A94F39';
    ctx.font = '600 22px Georgia, serif';
    ctx.fillText('LINGUALEARN ACADEMY', canvas.width / 2, 130);

    ctx.fillStyle = '#382D28';
    ctx.font = '700 50px Georgia, serif';
    ctx.fillText('Certificate of Completion', canvas.width / 2, 205);

    ctx.fillStyle = '#6B5B53';
    ctx.font = '400 24px Georgia, serif';
    ctx.fillText('This certifies that', canvas.width / 2, 290);

    ctx.fillStyle = '#382D28';
    ctx.font = '700 44px Georgia, serif';
    ctx.fillText(cert.studentName, canvas.width / 2, 360);

    ctx.fillStyle = '#6B5B53';
    ctx.font = '400 24px Georgia, serif';
    ctx.fillText('has successfully completed all coursework and assessments for', canvas.width / 2, 430);

    ctx.fillStyle = '#C66B50';
    ctx.font = '700 34px Georgia, serif';
    ctx.fillText(cert.courseTitle, canvas.width / 2, 495);

    ctx.fillStyle = '#382D28';
    ctx.font = '600 22px Georgia, serif';
    const lvlLabel = cert.levelId.charAt(0).toUpperCase() + cert.levelId.slice(1);
    ctx.fillText(`Proficiency Track: ${lvlLabel}`, canvas.width / 2, 555);

    const issuedLabel =
      typeof cert.issuedAt === 'string' && cert.issuedAt
        ? new Date(cert.issuedAt).toLocaleDateString()
        : new Date().toLocaleDateString();

    ctx.fillStyle = '#6B5B53';
    ctx.font = '400 18px monospace';
    ctx.fillText(
      `Verification Code: ${cert.verificationCode}   •   Issued: ${issuedLabel}`,
      canvas.width / 2,
      710
    );

    const dataUrl = canvas.toDataURL('image/png');
    const anchor = document.createElement('a');
    anchor.href = dataUrl;
    anchor.download = `LinguaLearn-Certificate-${cert.verificationCode}.png`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
  };

  const handleSubmitAssessment = async (assessment: AssessmentRecord) => {
    setActionError(null);
    setActionMessage(null);

    if (assessment.type === 'QUIZ') {
      const allAnswered = assessment.questions.every((q) => quizAnswers[q.id] !== undefined);
      if (!allAnswered) {
        setActionError('Please answer every quiz question before submitting.');
        return;
      }

      const answerArray = assessment.questions.map((q) => quizAnswers[q.id] ?? 0);
      setBusy(true);
      try {
        const graded = await submitQuizAttempt({
          assessmentId: assessment.id,
          answers: answerArray,
        });
        await Promise.all([loadStudentData(), refreshProfile()]);
        setActiveAssessmentId(null);
        setQuizAnswers({});
        setActionMessage(`Quiz submitted! Score: ${graded.score}/${graded.maxScore}.`);
      } catch (err) {
        setActionError(formatSupabaseDataError(err, 'Could not submit quiz.'));
      } finally {
        setBusy(false);
      }
    } else {
      const shortPrompts = assessment.questions.filter((q) => q.questionType === 'SHORT_ANSWER');
      const questionResponses: QuestionResponseEntry[] = shortPrompts.map((q) => ({
        questionId: q.id,
        prompt: q.prompt,
        response: (shortResponses[q.id] || '').trim(),
      }));

      if (shortPrompts.some((q) => !(shortResponses[q.id] || '').trim())) {
        setActionError('Please complete all guided short-answer prompts before submitting.');
        return;
      }

      if (writtenResponse.trim().length < 20 && !assignmentFile && questionResponses.length === 0) {
        setActionError(
          'Please write at least 20 characters for your assignment submission or attach a file.'
        );
        return;
      }

      setBusy(true);
      try {
        await submitWrittenAssignment({
          assessmentId: assessment.id,
          assessmentTitle: assessment.title,
          courseId: assessment.courseId,
          levelId: assessment.levelId,
          studentId: profile.uid,
          studentName: profile.fullName,
          writtenResponse: writtenResponse.trim(),
          questionResponses,
          attachmentFile: assignmentFile,
          maxScore: assessment.maxScore,
        });
        await loadStudentData();
        setActiveAssessmentId(null);
        setWrittenResponse('');
        setShortResponses({});
        setAssignmentFile(null);
        setActionMessage('Assignment submitted for instructor grading.');
      } catch (err) {
        setActionError(formatSupabaseDataError(err, 'Could not submit assignment.'));
      } finally {
        setBusy(false);
      }
    }
  };

  const handleContinueLearning = () => {
    const nextIncomplete = availableLessons.find((l) => !completedLessonSet.has(l.id));
    if (courses.length > 0 && nextIncomplete) {
      setSelectedCourseId(nextIncomplete.courseId);
      setSelectedLessonId(nextIncomplete.id);
      setActiveTab('courses');
    } else {
      onOpenLevelPractice(profile.learningLevel);
    }
  };

  const speakPhrase = (phrase: string) => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(phrase);
      utterance.lang = 'en-GB';
      utterance.rate = 0.94;
      window.speechSynthesis.speak(utterance);
    }
  };

  const activeCourse = courses.find((c) => c.id === selectedCourseId) ?? enrolledCourses[0] ?? courses[0] ?? null;
  const activeCourseLessons = useMemo(
    () =>
      activeCourse
        ? lessons
            .filter((l) => l.courseId === activeCourse.id)
            .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0) || a.number.localeCompare(b.number))
        : [],
    [activeCourse, lessons]
  );
  const activeLesson =
    activeCourseLessons.find((l) => l.id === selectedLessonId) ?? activeCourseLessons[0] ?? null;
  const activeCourseMaterials = activeCourse
    ? materials.filter((m) => m.courseId === activeCourse.id)
    : [];
  const activeLessonMaterials = activeLesson
    ? activeCourseMaterials.filter((m) => m.lessonId === activeLesson.id)
    : [];

  useEffect(() => {
    if (!activeCourse) return;
    if (enrolledCourseIds.has(activeCourse.id)) {
      void recordCourseAccess(activeCourse.id).catch(() => {});
    }
  }, [activeCourse?.id, enrolledCourseIds]);

  useEffect(() => {
    setPracticeAnswers({});
    setPracticeSubmitted(false);
    if (!activeLesson) {
      setResolvedVideoUrl(null);
      return;
    }
    let active = true;
    void resolveLessonVideoUrl({
      videoStoragePath: activeLesson.videoStoragePath,
      videoUrl: activeLesson.videoUrl,
    })
      .then((url) => {
        if (active) setResolvedVideoUrl(url);
      })
      .catch(() => {
        if (active) setResolvedVideoUrl(null);
      });
    return () => {
      active = false;
    };
  }, [activeLesson?.id, activeLesson?.videoStoragePath, activeLesson?.videoUrl]);

  return (
    <DashboardLayout
      profile={profile}
      roleTitle="Student Workspace"
      items={SIDEBAR_ITEMS}
      activeTab={activeTab}
      onSelectTab={setActiveTab}
      onSignOut={onSignOut}
      headerAction={
        <button
          type="button"
          onClick={handleContinueLearning}
          className="inline-flex items-center gap-2 rounded-xl bg-[#C66B50] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#A94F39] transition-colors whitespace-nowrap"
        >
          <Play className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Continue Learning</span>
        </button>
      }
    >
      {schemaNotice && (
        <div className="mb-5 rounded-xl border border-[#C66B50]/30 bg-[#F3E8D8] px-4 py-3 text-xs font-medium text-[#382D28]">
          {schemaNotice}
        </div>
      )}
      {actionMessage && (
        <div className="mb-5 flex items-center gap-2 rounded-xl border border-[#2E6F40]/20 bg-[#EDF7F0] px-4 py-3 text-xs font-medium text-[#1E4D2B]">
          <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{actionMessage}</span>
        </div>
      )}
      {actionError && (
        <div className="mb-5 rounded-xl border border-[#B42318]/20 bg-[#FEF3F2] px-4 py-3 text-xs font-medium text-[#912018]">
          {actionError}
        </div>
      )}

      {activeTab === 'dashboard' && (
        <div className="space-y-6">
          {/* Welcome Banner */}
          <section className="rounded-2xl border border-[#382D28]/10 bg-white p-6 sm:p-8">
            <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
              <div>
                <p className="text-xs font-medium text-[#A94F39]">
                  Selected Level: {levelMeta.title} ({levelMeta.cefr})
                </p>
                <h2 className="mt-1 font-display text-2xl font-semibold text-[#382D28] sm:text-3xl">
                  Welcome back, {profile.fullName}.
                </h2>
                <p className="mt-2 max-w-2xl text-sm text-[#6B5B53]">
                  Review your enrolled courses, complete pending exercises, and keep building your
                  English fluency step by step.
                </p>
              </div>
              <div className="flex flex-wrap gap-3 shrink-0">
                <button
                  type="button"
                  onClick={handleContinueLearning}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#C66B50] px-5 py-3 text-sm font-semibold text-white hover:bg-[#A94F39] transition-colors whitespace-nowrap"
                >
                  <span>Continue Learning</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => onOpenLevelPractice(profile.learningLevel)}
                  className="rounded-xl border border-[#382D28]/20 bg-[#FAF7F1] px-4 py-3 text-sm font-semibold text-[#382D28] hover:bg-[#F3E8D8] transition-colors whitespace-nowrap"
                >
                  Interactive Level Practice
                </button>
              </div>
            </div>

            {/* Learning Progress Bar */}
            <div className="mt-6 border-t border-[#382D28]/10 pt-5">
              <div className="flex items-center justify-between text-xs font-medium text-[#382D28] tabular-nums">
                <span>Current Track Progress</span>
                <span>{progressPercent}% completed</span>
              </div>
              <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-[#F3E8D8]">
                <div
                  className="h-full rounded-full bg-[#C66B50] transition-all duration-300"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>
          </section>

          {/* Metrics Grid */}
          <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <div className="rounded-2xl border border-[#382D28]/10 bg-white p-5">
              <p className="text-xs text-[#6B5B53]">Enrolled Courses</p>
              <p className="mt-2 font-serif text-3xl font-semibold text-[#382D28] tabular-nums">
                {enrolledCourses.length}
              </p>
            </div>
            <div className="rounded-2xl border border-[#382D28]/10 bg-white p-5">
              <p className="text-xs text-[#6B5B53]">Completed Lessons</p>
              <p className="mt-2 font-serif text-3xl font-semibold text-[#382D28] tabular-nums">
                {completedCount}
              </p>
            </div>
            <div className="rounded-2xl border border-[#382D28]/10 bg-white p-5">
              <p className="text-xs text-[#6B5B53]">Pending Exercises</p>
              <p className="mt-2 font-serif text-3xl font-semibold text-[#382D28] tabular-nums">
                {pendingAssessments.length}
              </p>
            </div>
            <div className="rounded-2xl border border-[#382D28]/10 bg-white p-5">
              <p className="text-xs text-[#6B5B53]">Quiz & Graded Results</p>
              <p className="mt-2 font-serif text-3xl font-semibold text-[#382D28] tabular-nums">
                {quizResults.length}
              </p>
            </div>
          </section>

          {/* Achievement Badges & Enrolled Courses */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <section className="rounded-2xl border border-[#382D28]/10 bg-white p-6 lg:col-span-7">
              <div className="flex items-center justify-between">
                <h3 className="font-serif text-lg font-semibold text-[#382D28]">
                  Enrolled Courses
                </h3>
                <button
                  type="button"
                  onClick={() => setActiveTab('courses')}
                  className="text-xs font-semibold text-[#A94F39] hover:underline underline-offset-4"
                >
                  Browse all courses
                </button>
              </div>

              {enrolledCourses.length === 0 ? (
                <div className="mt-4 rounded-xl border border-[#382D28]/10 bg-[#FAF7F1] p-5">
                  <p className="text-sm text-[#6B5B53]">
                    {courses.length > 0
                      ? 'You have not enrolled in a course yet. Browse the catalog to enrol and track course certificates.'
                      : 'Explore your selected level practice modules or enrol once instructors publish courses.'}
                  </p>
                  <button
                    type="button"
                    onClick={() => setActiveTab('courses')}
                    className="mt-3 rounded-xl bg-[#C66B50] px-4 py-2 text-xs font-semibold text-white hover:bg-[#A94F39]"
                  >
                    Open My Courses
                  </button>
                </div>
              ) : (
                <div className="mt-4 space-y-3">
                  {enrolledCourses.map((course) => {
                    const enrollment = enrollments.find((e) => e.courseId === course.id);
                    return (
                      <div
                        key={course.id}
                        className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#382D28]/10 bg-[#FAF7F1] p-4"
                      >
                        <div>
                          <p className="text-xs font-medium text-[#A94F39] capitalize">
                            {course.levelId} · {course.estimatedHours}
                          </p>
                          <p className="mt-0.5 font-semibold text-[#382D28]">{course.title}</p>
                        </div>
                        <div className="flex items-center gap-4">
                          <span className="text-xs font-semibold text-[#382D28] tabular-nums">
                            {enrollment?.progressPercent ?? 0}%
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedCourseId(course.id);
                              setActiveTab('courses');
                            }}
                            className="rounded-lg bg-white border border-[#382D28]/15 px-3 py-1.5 text-xs font-semibold text-[#382D28] hover:bg-[#F3E8D8]"
                          >
                            Open
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>

            <section className="rounded-2xl border border-[#382D28]/10 bg-white p-6 lg:col-span-5">
              <h3 className="font-serif text-lg font-semibold text-[#382D28]">
                Achievement Badges
              </h3>
              <p className="mt-1 text-xs text-[#6B5B53]">
                Earned automatically as you complete lessons and assessments.
              </p>

              {computedBadges.length === 0 ? (
                <p className="mt-4 rounded-xl bg-[#FAF7F1] p-4 text-sm text-[#6B5B53]">
                  Complete your first lesson or quiz to unlock your initial achievement badge.
                </p>
              ) : (
                <ul className="mt-4 space-y-2.5">
                  {computedBadges.map((badge) => (
                    <li
                      key={badge}
                      className="flex items-center gap-3 rounded-xl border border-[#382D28]/10 bg-[#FAF7F1] px-4 py-3"
                    >
                      <Medal className="h-4 w-4 shrink-0 text-[#C66B50]" aria-hidden="true" />
                      <span className="text-sm font-medium text-[#382D28]">{badge}</span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>
        </div>
      )}

      {activeTab === 'courses' && (
        <div className="space-y-6">
          {/* Course Catalog & Enrollment */}
          <section className="rounded-2xl border border-[#382D28]/10 bg-white p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-serif text-xl font-semibold text-[#382D28]">
                  Published Courses
                </h2>
                <p className="mt-1 text-sm text-[#6B5B53]">
                  Enrol in courses across Beginner, Intermediate, and Advanced levels.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onOpenLevelPractice(profile.learningLevel)}
                className="rounded-xl border border-[#382D28]/20 bg-[#FAF7F1] px-4 py-2 text-xs font-semibold text-[#382D28] hover:bg-[#F3E8D8]"
              >
                Open Core {levelMeta.title} Exercises
              </button>
            </div>

            {courses.length === 0 ? (
              <div className="mt-5 rounded-xl bg-[#FAF7F1] p-5 text-sm text-[#6B5B53]">
                No custom instructor courses have been published yet. You can practise anytime
                using the core {levelMeta.title} interactive exercises above.
              </div>
            ) : (
              <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
                {courses.map((course) => {
                  const isEnrolled = enrolledCourseIds.has(course.id);
                  const enrollment = enrollments.find((e) => e.courseId === course.id);
                  const isSelected = activeCourse?.id === course.id;
                  const safeThumb =
                    course.thumbnailUrl && isSafeMediaUrl(course.thumbnailUrl)
                      ? course.thumbnailUrl
                      : null;
                  return (
                    <div
                      key={course.id}
                      className={`flex flex-col justify-between rounded-xl border p-5 ${
                        isSelected
                          ? 'border-[#C66B50] bg-[#FAF7F1]'
                          : 'border-[#382D28]/10 bg-white'
                      }`}
                    >
                      <div>
                        {safeThumb && (
                          <div className="mb-3 overflow-hidden rounded-lg border border-[#382D28]/10 bg-[#F3E8D8]">
                            <img
                              src={safeThumb}
                              alt={course.title}
                              className="h-32 w-full object-cover"
                            />
                          </div>
                        )}
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <p className="text-xs font-medium text-[#A94F39] capitalize">
                            {course.levelId} · {course.estimatedHours} · Instructor: {course.instructorName}
                          </p>
                          {enrollment && (
                            <span
                              className={`rounded-md px-2 py-0.5 text-[11px] font-semibold ${
                                enrollment.status === 'COMPLETED'
                                  ? 'bg-[#EDF7F0] text-[#1E4D2B]'
                                  : 'bg-[#F3E8D8] text-[#382D28]'
                              }`}
                            >
                              {enrollment.status || 'ACTIVE'} · {enrollment.progressPercent}%
                            </span>
                          )}
                        </div>
                        <h3 className="mt-1.5 font-serif text-lg font-semibold text-[#382D28]">
                          {course.title}
                        </h3>
                        <p className="mt-2 text-sm text-[#6B5B53]">{course.description}</p>
                        {typeof enrollment?.lastAccessedAt === 'string' && enrollment.lastAccessedAt && (
                          <p className="mt-2 inline-flex items-center gap-1 text-xs text-[#6B5B53]">
                            <Clock className="h-3 w-3" aria-hidden="true" />
                            <span>
                              Last accessed: {new Date(enrollment.lastAccessedAt).toLocaleDateString()}
                            </span>
                          </p>
                        )}
                      </div>

                      <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-[#382D28]/10 pt-4">
                        {isEnrolled ? (
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedCourseId(course.id);
                              setSelectedLessonId(null);
                            }}
                            className="rounded-xl bg-[#382D28] px-4 py-2 text-xs font-semibold text-white hover:bg-[#382D28]/90"
                          >
                            View Lessons & Materials
                          </button>
                        ) : (
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => handleEnrollCourse(course)}
                            className="rounded-xl bg-[#C66B50] px-4 py-2 text-xs font-semibold text-white hover:bg-[#A94F39] disabled:opacity-60"
                          >
                            Enrol in Course
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* Active Course Lesson Reader & Materials */}
          {activeCourse && (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <div className="rounded-2xl border border-[#382D28]/10 bg-white p-5 lg:col-span-4">
                <h3 className="font-serif text-base font-semibold text-[#382D28]">
                  {activeCourse.title} — Lessons
                </h3>
                {activeCourseLessons.length === 0 ? (
                  <p className="mt-3 text-xs text-[#6B5B53]">No lessons added to this course yet.</p>
                ) : (
                  <div className="mt-3 space-y-2">
                    {activeCourseLessons.map((lesson) => {
                      const done = completedLessonSet.has(lesson.id);
                      const selected = activeLesson?.id === lesson.id;
                      return (
                        <button
                          key={lesson.id}
                          type="button"
                          onClick={() => setSelectedLessonId(lesson.id)}
                          className={`flex w-full items-start gap-2.5 rounded-xl border p-3 text-left text-xs ${
                            selected
                              ? 'border-[#C66B50] bg-[#FAF7F1]'
                              : 'border-[#382D28]/10 bg-white hover:bg-[#FAF7F1]'
                          }`}
                        >
                          <CheckCircle2
                            className={`mt-0.5 h-4 w-4 shrink-0 ${
                              done ? 'text-[#2E6F40]' : 'text-[#6B5B53]/40'
                            }`}
                          />
                          <div>
                            <p className="text-[#6B5B53] tabular-nums">
                              Lesson {lesson.number} · {lesson.duration}
                            </p>
                            <p className="font-semibold text-[#382D28]">{lesson.title}</p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}

                <div className="mt-6 border-t border-[#382D28]/10 pt-4">
                  <h4 className="font-serif text-sm font-semibold text-[#382D28]">
                    Uploaded PDFs & Materials
                  </h4>
                  {activeCourseMaterials.length === 0 ? (
                    <p className="mt-2 text-xs text-[#6B5B53]">No downloadable resources uploaded yet.</p>
                  ) : (
                    <ul className="mt-3 space-y-2">
                      {activeCourseMaterials.map((mat) => (
                        <li
                          key={mat.id}
                          className="flex items-center justify-between gap-2 rounded-xl border border-[#382D28]/10 bg-[#FAF7F1] p-3 text-xs"
                        >
                          <div className="min-w-0">
                            <p className="truncate font-semibold text-[#382D28]">{mat.title}</p>
                            <p className="truncate text-[#6B5B53]">{mat.fileName}</p>
                          </div>
                          <button
                            type="button"
                            onClick={() => void handleDownloadMaterial(mat)}
                            className="inline-flex items-center gap-1 rounded-lg bg-white border border-[#382D28]/15 px-2.5 py-1.5 font-semibold text-[#A94F39] hover:bg-[#F3E8D8] shrink-0"
                          >
                            <Download className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Open</span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>

              <div className="rounded-2xl border border-[#382D28]/10 bg-white p-6 lg:col-span-8">
                {activeLesson ? (
                  <div>
                    <p className="text-xs font-medium text-[#A94F39] tabular-nums">
                      Lesson {activeLesson.number} · {activeLesson.focus} · {activeLesson.duration}
                    </p>
                    <h3 className="mt-1 font-serif text-2xl font-semibold text-[#382D28]">
                      {activeLesson.title}
                    </h3>
                    <p className="mt-3 text-sm leading-relaxed text-[#6B5B53]">
                      {activeLesson.summary}
                    </p>

                    {resolvedVideoUrl && (
                      <div className="mt-5 rounded-xl border border-[#382D28]/10 bg-[#FAF7F1] p-4">
                        <div className="flex items-center gap-2 text-xs font-semibold text-[#382D28]">
                          <Video className="h-4 w-4 text-[#C66B50]" aria-hidden="true" />
                          <span>Lesson Video</span>
                        </div>
                        {activeLesson.videoStoragePath ||
                        /\.(mp4|webm|ogg)(\?|$)/i.test(resolvedVideoUrl) ? (
                          <video
                            controls
                            src={resolvedVideoUrl}
                            className="mt-3 max-h-[360px] w-full rounded-xl border border-[#382D28]/10 bg-black"
                          />
                        ) : (
                          <a
                            href={resolvedVideoUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-3 inline-flex items-center gap-2 rounded-xl bg-[#C66B50] px-4 py-2 text-xs font-semibold text-white hover:bg-[#A94F39]"
                          >
                            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Open Lesson Video</span>
                          </a>
                        )}
                      </div>
                    )}

                    {activeLesson.lessonNotes && (
                      <div className="mt-5 rounded-xl border border-[#382D28]/10 bg-white p-4">
                        <p className="text-xs font-semibold uppercase tracking-wide text-[#A94F39]">
                          Study Notes
                        </p>
                        <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-[#382D28]">
                          {activeLesson.lessonNotes}
                        </p>
                      </div>
                    )}

                    <div className="mt-5 rounded-xl border border-[#382D28]/10 bg-[#FAF7F1] p-4">
                      <p className="text-xs font-semibold text-[#382D28]">Grammar & Structure</p>
                      <p className="mt-1.5 text-sm text-[#382D28]">{activeLesson.grammarPoint}</p>
                      <p className="mt-3 rounded-lg bg-white px-3 py-2 font-mono text-xs text-[#A94F39] border border-[#382D28]/10">
                        {activeLesson.pattern}
                      </p>
                    </div>

                    {activeLesson.examples && activeLesson.examples.length > 0 && (
                      <div className="mt-5 space-y-2">
                        <p className="text-xs font-semibold text-[#382D28]">Examples</p>
                        {activeLesson.examples.map((ex) => (
                          <div
                            key={ex.phrase}
                            className="flex items-center justify-between gap-3 rounded-xl border border-[#382D28]/10 p-3 text-sm"
                          >
                            <div>
                              <p className="font-medium text-[#382D28]">“{ex.phrase}”</p>
                              <p className="text-xs text-[#6B5B53]">{ex.note}</p>
                            </div>
                            <button
                              type="button"
                              onClick={() => speakPhrase(ex.phrase)}
                              className="inline-flex items-center gap-1 rounded-lg border border-[#382D28]/15 px-2.5 py-1.5 text-xs font-medium text-[#382D28] hover:bg-[#F3E8D8] shrink-0"
                            >
                              <Volume2 className="h-3.5 w-3.5 text-[#C66B50]" aria-hidden="true" />
                              <span>Listen</span>
                            </button>
                          </div>
                        ))}
                      </div>
                    )}

                    {activeLessonMaterials.length > 0 && (
                      <div className="mt-5 rounded-xl border border-[#382D28]/10 bg-[#FAF7F1] p-4">
                        <p className="text-xs font-semibold text-[#382D28]">
                          Lesson PDFs & Downloads
                        </p>
                        <div className="mt-2 space-y-2">
                          {activeLessonMaterials.map((mat) => (
                            <div
                              key={mat.id}
                              className="flex items-center justify-between gap-2 rounded-lg border border-[#382D28]/10 bg-white px-3 py-2 text-xs"
                            >
                              <span className="font-medium text-[#382D28]">{mat.title}</span>
                              <button
                                type="button"
                                onClick={() => void handleDownloadMaterial(mat)}
                                className="inline-flex items-center gap-1 font-semibold text-[#A94F39] hover:underline"
                              >
                                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>Open</span>
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {activeLesson.practiceQuestions && activeLesson.practiceQuestions.length > 0 && (
                      <div className="mt-6 rounded-xl border border-[#382D28]/10 bg-[#FAF7F1] p-5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <p className="font-serif text-base font-semibold text-[#382D28]">
                              Lesson Practice Exercises
                            </p>
                            <p className="text-xs text-[#6B5B53]">
                              Check your understanding before marking this lesson complete.
                            </p>
                          </div>
                          {practiceSubmitted && (
                            <button
                              type="button"
                              onClick={() => {
                                setPracticeAnswers({});
                                setPracticeSubmitted(false);
                              }}
                              className="inline-flex items-center gap-1 rounded-lg border border-[#382D28]/15 bg-white px-3 py-1.5 text-xs font-semibold text-[#382D28]"
                            >
                              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Retry</span>
                            </button>
                          )}
                        </div>

                        <div className="mt-4 space-y-4">
                          {activeLesson.practiceQuestions.map((pq, qIdx) => {
                            const chosen = practiceAnswers[pq.id];
                            const isCorrect = chosen === pq.correctIndex;
                            return (
                              <div
                                key={pq.id}
                                className="rounded-xl border border-[#382D28]/10 bg-white p-4"
                              >
                                <p className="text-xs font-medium text-[#A94F39]">
                                  Exercise {qIdx + 1} of {activeLesson.practiceQuestions!.length}
                                </p>
                                <p className="mt-1 text-sm font-semibold text-[#382D28]">
                                  {pq.prompt}
                                </p>
                                {pq.context && (
                                  <p className="mt-1.5 rounded-lg bg-[#FAF7F1] px-3 py-1.5 text-xs text-[#382D28]">
                                    {pq.context}
                                  </p>
                                )}
                                <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                                  {pq.options.map((opt, optIdx) => {
                                    const selected = chosen === optIdx;
                                    const isAns = optIdx === pq.correctIndex;
                                    let btnStyle =
                                      'border-[#382D28]/15 bg-white text-[#382D28] hover:border-[#C66B50]';
                                    if (practiceSubmitted) {
                                      if (isAns) {
                                        btnStyle =
                                          'border-[#2E6F40] bg-[#EDF7F0] text-[#1E4D2B] font-semibold';
                                      } else if (selected) {
                                        btnStyle = 'border-[#B42318] bg-[#FEF3F2] text-[#912018]';
                                      }
                                    } else if (selected) {
                                      btnStyle =
                                        'border-[#C66B50] bg-[#F3E8D8] text-[#382D28] font-semibold';
                                    }
                                    return (
                                      <button
                                        key={opt}
                                        type="button"
                                        disabled={practiceSubmitted}
                                        onClick={() =>
                                          setPracticeAnswers((prev) => ({
                                            ...prev,
                                            [pq.id]: optIdx,
                                          }))
                                        }
                                        className={`flex items-center justify-between gap-2 rounded-lg border px-3 py-2 text-left text-xs ${btnStyle}`}
                                      >
                                        <span>{opt}</span>
                                        {practiceSubmitted && isAns && (
                                          <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#2E6F40]" />
                                        )}
                                        {practiceSubmitted && selected && !isAns && (
                                          <XCircle className="h-3.5 w-3.5 shrink-0 text-[#B42318]" />
                                        )}
                                      </button>
                                    );
                                  })}
                                </div>
                                {practiceSubmitted && (
                                  <p
                                    className={`mt-2.5 text-xs ${
                                      isCorrect ? 'text-[#1E4D2B]' : 'text-[#912018]'
                                    }`}
                                  >
                                    {pq.explanation}
                                  </p>
                                )}
                              </div>
                            );
                          })}
                        </div>

                        {!practiceSubmitted && (
                          <button
                            type="button"
                            disabled={
                              !activeLesson.practiceQuestions.every(
                                (pq) => practiceAnswers[pq.id] !== undefined
                              )
                            }
                            onClick={() => setPracticeSubmitted(true)}
                            className="mt-4 rounded-xl bg-[#382D28] px-4 py-2 text-xs font-semibold text-white hover:bg-[#382D28]/90 disabled:opacity-45"
                          >
                            Check Practice Answers
                          </button>
                        )}
                      </div>
                    )}

                    <div className="mt-6 border-t border-[#382D28]/10 pt-5 flex items-center justify-between">
                      {completedLessonSet.has(activeLesson.id) ? (
                        <span className="inline-flex items-center gap-2 text-xs font-semibold text-[#1E4D2B]">
                          <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                          <span>Lesson Completed</span>
                        </span>
                      ) : (
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => handleMarkLessonComplete(activeLesson)}
                          className="rounded-xl bg-[#C66B50] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#A94F39] disabled:opacity-60"
                        >
                          Mark Lesson Complete
                        </button>
                      )}
                    </div>
                  </div>
                ) : (
                  <p className="text-sm text-[#6B5B53]">Select a lesson from the syllabus to begin.</p>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {activeTab === 'progress' && (
        <div className="space-y-6">
          <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-[#382D28]/10 bg-white p-5">
              <p className="text-xs text-[#6B5B53]">Overall Graded Average</p>
              <p className="mt-1 font-serif text-3xl font-semibold text-[#382D28] tabular-nums">
                {scoreAnalytics.overallAvg !== null ? `${scoreAnalytics.overallAvg}%` : '—'}
              </p>
            </div>
            <div className="rounded-2xl border border-[#382D28]/10 bg-white p-5">
              <p className="text-xs text-[#6B5B53]">Quiz Average</p>
              <p className="mt-1 font-serif text-3xl font-semibold text-[#A94F39] tabular-nums">
                {scoreAnalytics.quizAvg !== null ? `${scoreAnalytics.quizAvg}%` : '—'}
              </p>
            </div>
            <div className="rounded-2xl border border-[#382D28]/10 bg-white p-5">
              <p className="text-xs text-[#6B5B53]">Assignment Average</p>
              <p className="mt-1 font-serif text-3xl font-semibold text-[#382D28] tabular-nums">
                {scoreAnalytics.assignmentAvg !== null ? `${scoreAnalytics.assignmentAvg}%` : '—'}
              </p>
            </div>
          </section>

          {enrollments.length > 0 && (
            <section className="rounded-2xl border border-[#382D28]/10 bg-white p-6">
              <h2 className="font-serif text-xl font-semibold text-[#382D28]">
                Enrolled Course Progress
              </h2>
              <div className="mt-4 space-y-4">
                {enrollments.map((enr) => {
                  const course = courses.find((c) => c.id === enr.courseId);
                  return (
                    <div
                      key={enr.id}
                      className="rounded-xl border border-[#382D28]/10 bg-[#FAF7F1] p-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <p className="font-semibold text-[#382D28]">
                            {course?.title || enr.courseId}
                          </p>
                          <p className="text-xs text-[#6B5B53] capitalize">
                            {enr.levelId} · Status: {enr.status || 'ACTIVE'}
                            {typeof enr.lastAccessedAt === 'string' && enr.lastAccessedAt
                              ? ` · Last accessed ${new Date(enr.lastAccessedAt).toLocaleDateString()}`
                              : ''}
                          </p>
                        </div>
                        <span className="font-mono text-sm font-semibold text-[#A94F39] tabular-nums">
                          {enr.progressPercent}%
                        </span>
                      </div>
                      <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-[#F3E8D8]">
                        <div
                          className="h-full rounded-full bg-[#C66B50]"
                          style={{ width: `${enr.progressPercent}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          <section className="rounded-2xl border border-[#382D28]/10 bg-white p-6">
            <h2 className="font-serif text-xl font-semibold text-[#382D28]">
              Lesson Completion & Exercise Overview
            </h2>
            <p className="mt-1 text-sm text-[#6B5B53]">
              Overall completion across available modules: {progressPercent}% ({completedCount} lessons completed).
            </p>

            <div className="mt-5 divide-y divide-[#382D28]/10 rounded-xl border border-[#382D28]/10">
              {availableLessons.map((lesson) => {
                const done = completedLessonSet.has(lesson.id);
                return (
                  <div
                    key={lesson.id}
                    className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-sm"
                  >
                    <div>
                      <span className="font-mono text-xs text-[#6B5B53] mr-2 tabular-nums">
                        {lesson.number}
                      </span>
                      <span className="font-medium text-[#382D28]">{lesson.title}</span>
                    </div>
                    <span
                      className={`text-xs font-semibold ${
                        done ? 'text-[#1E4D2B]' : 'text-[#A94F39]'
                      }`}
                    >
                      {done ? 'Completed' : 'Pending'}
                    </span>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="rounded-2xl border border-[#382D28]/10 bg-white p-6">
            <h2 className="font-serif text-xl font-semibold text-[#382D28]">
              Quiz & Assignment Results
            </h2>
            {submissions.length === 0 ? (
              <p className="mt-3 text-sm text-[#6B5B53]">
                No quiz or assignment results yet. Visit Assessments to complete an exercise.
              </p>
            ) : (
              <div className="mt-4 overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-[#382D28]/10 text-xs text-[#6B5B53]">
                      <th className="py-2.5 pr-4">Assessment</th>
                      <th className="py-2.5 pr-4">Type</th>
                      <th className="py-2.5 pr-4">Status</th>
                      <th className="py-2.5 pr-4 text-right">Score</th>
                      <th className="py-2.5">Feedback</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#382D28]/10">
                    {submissions.map((sub) => (
                      <tr key={sub.id}>
                        <td className="py-3 pr-4 font-medium text-[#382D28]">
                          {sub.assessmentTitle}
                        </td>
                        <td className="py-3 pr-4 text-xs text-[#6B5B53]">{sub.assessmentType}</td>
                        <td className="py-3 pr-4 text-xs font-semibold text-[#A94F39]">
                          {sub.status}
                        </td>
                        <td className="py-3 pr-4 text-right font-mono tabular-nums text-[#382D28]">
                          {sub.status === 'GRADED' ? `${sub.score}/${sub.maxScore}` : 'Pending'}
                        </td>
                        <td className="py-3 text-xs text-[#6B5B53]">
                          {sub.feedback || 'Awaiting instructor review'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>
      )}

      {activeTab === 'assessments' && (
        <div className="space-y-6">
          <section className="rounded-2xl border border-[#382D28]/10 bg-white p-6">
            <h2 className="font-serif text-xl font-semibold text-[#382D28]">
              Pending Quizzes & Assignments
            </h2>
            <p className="mt-1 text-sm text-[#6B5B53]">
              Complete quizzes for immediate grading or submit written assignments for instructor feedback.
            </p>

            {pendingAssessments.length === 0 ? (
              <p className="mt-4 rounded-xl bg-[#FAF7F1] p-4 text-sm text-[#6B5B53]">
                {assessments.length === 0
                  ? 'No quizzes or assignments have been published by instructors yet.'
                  : 'You have completed all available assessments.'}
              </p>
            ) : (
              <div className="mt-5 space-y-4">
                {pendingAssessments.map((assessment) => {
                  const isOpen = activeAssessmentId === assessment.id;
                  return (
                    <div
                      key={assessment.id}
                      className="rounded-xl border border-[#382D28]/10 bg-[#FAF7F1] p-5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <p className="text-xs font-medium text-[#A94F39] capitalize">
                            {assessment.type} · {assessment.levelId} · Max Score: {assessment.maxScore}
                          </p>
                          <h3 className="mt-1 font-serif text-lg font-semibold text-[#382D28]">
                            {assessment.title}
                          </h3>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setActiveAssessmentId(isOpen ? null : assessment.id);
                            setQuizAnswers({});
                            setShortResponses({});
                            setWrittenResponse('');
                            setAssignmentFile(null);
                          }}
                          className="rounded-xl bg-[#C66B50] px-4 py-2 text-xs font-semibold text-white hover:bg-[#A94F39]"
                        >
                          {isOpen
                            ? 'Close'
                            : assessment.type === 'QUIZ'
                            ? 'Start Quiz'
                            : 'Open Assignment'}
                        </button>
                      </div>

                      <p className="mt-2 text-sm text-[#6B5B53]">{assessment.instructions}</p>

                      {isOpen && (
                        <div className="mt-5 border-t border-[#382D28]/10 pt-5 space-y-4">
                          {assessment.type === 'QUIZ' ? (
                            assessment.questions.map((q, qIdx) => (
                              <div key={q.id} className="rounded-xl bg-white p-4 border border-[#382D28]/10">
                                <p className="text-xs font-medium text-[#A94F39] tabular-nums">
                                  Question {qIdx + 1} of {assessment.questions.length}
                                </p>
                                <p className="mt-1 text-sm font-semibold text-[#382D28]">
                                  {q.prompt}
                                </p>
                                <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                                  {q.options.map((opt, optIdx) => (
                                    <button
                                      key={opt}
                                      type="button"
                                      onClick={() =>
                                        setQuizAnswers((prev) => ({ ...prev, [q.id]: optIdx }))
                                      }
                                      className={`rounded-lg border px-3 py-2 text-left text-xs ${
                                        quizAnswers[q.id] === optIdx
                                          ? 'border-[#C66B50] bg-[#F3E8D8] font-semibold text-[#382D28]'
                                          : 'border-[#382D28]/15 bg-white text-[#382D28]'
                                      }`}
                                    >
                                      {opt}
                                    </button>
                                  ))}
                                </div>
                              </div>
                            ))
                          ) : (
                            <div className="space-y-4">
                              {assessment.questions
                                .filter((q) => q.questionType === 'SHORT_ANSWER')
                                .map((sq, sqIdx) => (
                                  <div
                                    key={sq.id}
                                    className="rounded-xl border border-[#382D28]/10 bg-white p-4"
                                  >
                                    <label className="block text-xs font-semibold text-[#382D28]">
                                      Prompt {sqIdx + 1}: {sq.prompt}
                                    </label>
                                    <textarea
                                      rows={2}
                                      value={shortResponses[sq.id] || ''}
                                      onChange={(e) =>
                                        setShortResponses((prev) => ({
                                          ...prev,
                                          [sq.id]: e.target.value,
                                        }))
                                      }
                                      placeholder="Enter your short answer..."
                                      className="mt-2 w-full rounded-lg border border-[#382D28]/20 bg-[#FAF7F1] p-2.5 text-sm text-[#382D28] focus:border-[#C66B50] focus:bg-white focus:outline-none"
                                    />
                                  </div>
                                ))}

                              <div>
                                <label
                                  htmlFor={`assign-${assessment.id}`}
                                  className="block text-xs font-semibold text-[#382D28]"
                                >
                                  Your Written Response
                                </label>
                                <textarea
                                  id={`assign-${assessment.id}`}
                                  rows={5}
                                  value={writtenResponse}
                                  onChange={(e) => setWrittenResponse(e.target.value)}
                                  placeholder="Write your response clearly here..."
                                  className="mt-1.5 w-full rounded-xl border border-[#382D28]/20 bg-white p-3.5 text-sm text-[#382D28] focus:border-[#C66B50] focus:outline-none"
                                />
                              </div>

                              <div>
                                <label className="block text-xs font-semibold text-[#382D28]">
                                  Attach Supporting File (optional, PDF/DOC/TXT/Image up to 5 MB)
                                </label>
                                <input
                                  type="file"
                                  accept=".pdf,.doc,.docx,.txt,.png,.jpg,.jpeg"
                                  onChange={handleAssignmentFileChange}
                                  className="mt-1.5 block w-full text-xs text-[#6B5B53] file:mr-3 file:rounded-lg file:border-0 file:bg-[#F3E8D8] file:px-3 file:py-2 file:text-xs file:font-semibold file:text-[#382D28] hover:file:bg-[#C66B50] hover:file:text-white"
                                />
                                {assignmentFile && (
                                  <p className="mt-1 text-xs text-[#1E4D2B]">
                                    Attached: {assignmentFile.name}
                                  </p>
                                )}
                              </div>
                            </div>
                          )}

                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => handleSubmitAssessment(assessment)}
                            className="rounded-xl bg-[#382D28] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#382D28]/90 disabled:opacity-60"
                          >
                            {assessment.type === 'QUIZ' ? 'Submit Quiz' : 'Submit Assignment'}
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {submissions.length > 0 && (
            <section className="rounded-2xl border border-[#382D28]/10 bg-white p-6">
              <h2 className="font-serif text-xl font-semibold text-[#382D28]">
                Submitted & Graded Work ({submissions.length})
              </h2>
              <div className="mt-4 space-y-3">
                {submissions.map((sub) => (
                  <div
                    key={sub.id}
                    className="rounded-xl border border-[#382D28]/10 bg-[#FAF7F1] p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="text-xs font-medium text-[#A94F39]">
                          {sub.assessmentType} · {sub.status}
                        </p>
                        <p className="font-semibold text-[#382D28]">{sub.assessmentTitle}</p>
                      </div>
                      <span className="font-mono text-sm font-semibold text-[#382D28] tabular-nums">
                        {sub.status === 'GRADED' ? `${sub.score}/${sub.maxScore}` : 'Awaiting Review'}
                      </span>
                    </div>
                    {sub.questionResponses && sub.questionResponses.length > 0 && (
                      <div className="mt-3 space-y-1.5">
                        {sub.questionResponses.map((qr, idx) => (
                          <div
                            key={qr.questionId || idx}
                            className="rounded-lg bg-white p-3 text-xs border border-[#382D28]/10"
                          >
                            <p className="font-semibold text-[#382D28]">{qr.prompt}</p>
                            <p className="mt-1 text-[#6B5B53]">{qr.response}</p>
                          </div>
                        ))}
                      </div>
                    )}
                    {sub.attachmentPath && (
                      <button
                        type="button"
                        onClick={() => void handleDownloadSubmissionAttachment(sub)}
                        className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-[#382D28]/15 bg-white px-3 py-1.5 text-xs font-semibold text-[#382D28] hover:bg-[#F3E8D8]"
                      >
                        <Download className="h-3.5 w-3.5 text-[#C66B50]" aria-hidden="true" />
                        <span>Download Submitted File ({sub.attachmentName || 'Attachment'})</span>
                      </button>
                    )}
                    {sub.feedback && (
                      <p className="mt-2.5 text-xs text-[#6B5B53]">
                        <span className="font-semibold text-[#382D28]">Instructor Feedback:</span>{' '}
                        {sub.feedback}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      )}

      {activeTab === 'certificates' && (
        <section className="rounded-2xl border border-[#382D28]/10 bg-white p-6">
          <h2 className="font-serif text-xl font-semibold text-[#382D28]">
            Completion Certificates
          </h2>
          <p className="mt-1 text-sm text-[#6B5B53]">
            Complete 100% of a course’s lessons to earn an official LinguaLearn certificate.
          </p>

          {certificates.length === 0 ? (
            <div className="mt-5 rounded-xl bg-[#FAF7F1] p-6 text-sm text-[#6B5B53]">
              <FileText className="mb-2 h-6 w-6 text-[#C66B50]" aria-hidden="true" />
              <p>
                No certificates issued yet. Enrol in a course and mark every lesson complete to
                unlock your certificate.
              </p>
            </div>
          ) : (
            <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
              {certificates.map((cert) => {
                const isRevoked = cert.status === 'REVOKED';
                return (
                  <article
                    key={cert.id}
                    className={`rounded-2xl border-2 p-6 ${
                      isRevoked
                        ? 'border-[#B42318]/30 bg-[#FEF3F2]'
                        : 'border-[#C66B50]/40 bg-[#FAF7F1]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-semibold text-[#A94F39]">
                        LinguaLearn Certificate of Completion
                      </p>
                      {isRevoked && (
                        <span className="rounded-md bg-[#B42318]/10 px-2 py-0.5 text-[11px] font-semibold text-[#912018]">
                          Revoked
                        </span>
                      )}
                    </div>
                    <h3 className="mt-2 font-serif text-2xl font-semibold text-[#382D28]">
                      {cert.courseTitle}
                    </h3>
                    <p className="mt-3 text-sm text-[#6B5B53]">
                      Awarded to <span className="font-semibold text-[#382D28]">{cert.studentName}</span>{' '}
                      for completing the <span className="capitalize">{cert.levelId}</span> curriculum.
                    </p>
                    {isRevoked && cert.revocationReason && (
                      <p className="mt-2 text-xs text-[#912018]">
                        Revocation note: {cert.revocationReason}
                      </p>
                    )}
                    <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#382D28]/10 pt-4 text-xs text-[#6B5B53]">
                      <span className="font-mono">Code: {cert.verificationCode}</span>
                      {!isRevoked && (
                        <div className="flex items-center gap-3">
                          <button
                            type="button"
                            onClick={() => handleDownloadCertificatePng(cert)}
                            className="inline-flex items-center gap-1 font-semibold text-[#382D28] hover:underline"
                          >
                            <Download className="h-3.5 w-3.5 text-[#C66B50]" aria-hidden="true" />
                            <span>Download PNG</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => window.print()}
                            className="font-semibold text-[#A94F39] hover:underline"
                          >
                            Print
                          </button>
                        </div>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      )}

      {activeTab === 'profile' && <ProfileSection profile={profile} />}
    </DashboardLayout>
  );
}
