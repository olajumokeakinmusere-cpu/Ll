import { ChangeEvent, FormEvent, useEffect, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  FileText,
  GraduationCap,
  LayoutDashboard,
  Plus,
  Trash2,
  Upload,
  User,
  Users,
} from 'lucide-react';
import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../../lib/firebase';
import { ensureStarterCurriculumInFirestore } from '../../lib/seedData';
import {
  AssessmentQuestion,
  AssessmentRecord,
  AssessmentType,
  CourseRecord,
  CourseStatus,
  EnrollmentRecord,
  InstructorTab,
  LessonRecord,
  LevelId,
  MaterialRecord,
  SubmissionRecord,
  UserAccount,
} from '../../types/learning';
import { DashboardLayout, SidebarNavItem } from './DashboardLayout';
import { ProfileSection } from './ProfileSection';

interface InstructorDashboardProps {
  profile: UserAccount;
  onSignOut: () => void;
}

const SIDEBAR_ITEMS: SidebarNavItem<InstructorTab>[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'students', label: 'Students & Progress', icon: Users },
  { id: 'courses', label: 'Courses & Lessons', icon: BookOpen },
  { id: 'materials', label: 'PDFs & Materials', icon: Upload },
  { id: 'assessments', label: 'Quizzes & Assignments', icon: ClipboardCheck },
  { id: 'submissions', label: 'Submissions & Grading', icon: GraduationCap },
  { id: 'profile', label: 'My Profile', icon: User },
];

export function InstructorDashboard({ profile, onSignOut }: InstructorDashboardProps) {
  const [activeTab, setActiveTab] = useState<InstructorTab>('overview');

  const [students, setStudents] = useState<UserAccount[]>([]);
  const [courses, setCourses] = useState<CourseRecord[]>([]);
  const [lessons, setLessons] = useState<LessonRecord[]>([]);
  const [materials, setMaterials] = useState<MaterialRecord[]>([]);
  const [assessments, setAssessments] = useState<AssessmentRecord[]>([]);
  const [enrollments, setEnrollments] = useState<EnrollmentRecord[]>([]);
  const [submissions, setSubmissions] = useState<SubmissionRecord[]>([]);

  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Course creation state
  const [courseTitle, setCourseTitle] = useState('');
  const [courseLevel, setCourseLevel] = useState<LevelId>('beginner');
  const [courseHours, setCourseHours] = useState('12 Hours');
  const [courseDesc, setCourseDesc] = useState('');

  // Lesson creation state
  const [lessonCourseId, setLessonCourseId] = useState('');
  const [lessonNumber, setLessonNumber] = useState('01');
  const [lessonTitle, setLessonTitle] = useState('');
  const [lessonDuration, setLessonDuration] = useState('20 min');
  const [lessonFocus, setLessonFocus] = useState('Grammar & Usage');
  const [lessonSummary, setLessonSummary] = useState('');
  const [lessonGrammar, setLessonGrammar] = useState('');
  const [lessonPattern, setLessonPattern] = useState('');

  // Material / PDF upload state
  const [matCourseId, setMatCourseId] = useState('');
  const [matTitle, setMatTitle] = useState('');
  const [matDesc, setMatDesc] = useState('');
  const [matFileName, setMatFileName] = useState('');
  const [matFileType, setMatFileType] = useState('application/pdf');
  const [matFileSize, setMatFileSize] = useState(0);
  const [matDataUrl, setMatDataUrl] = useState('');

  // Assessment creation state
  const [assessCourseId, setAssessCourseId] = useState('');
  const [assessTitle, setAssessTitle] = useState('');
  const [assessType, setAssessType] = useState<AssessmentType>('ASSIGNMENT');
  const [assessInstructions, setAssessInstructions] = useState('');
  const [assessDueDate, setAssessDueDate] = useState('2026-12-15');
  const [assessMaxScore, setAssessMaxScore] = useState(100);
  const [quizPrompt, setQuizPrompt] = useState('');
  const [quizOptA, setQuizOptA] = useState('');
  const [quizOptB, setQuizOptB] = useState('');
  const [quizOptC, setQuizOptC] = useState('');
  const [quizCorrect, setQuizCorrect] = useState(0);
  const [draftQuestions, setDraftQuestions] = useState<AssessmentQuestion[]>([]);

  // Grading state
  const [gradingId, setGradingId] = useState<string | null>(null);
  const [gradeScore, setGradeScore] = useState<number>(85);
  const [gradeFeedback, setGradeFeedback] = useState('');

  useEffect(() => {
    ensureStarterCurriculumInFirestore(profile.uid, profile.fullName).catch(() => {});

    const unsubStudents = onSnapshot(
      query(collection(db, 'users'), where('role', '==', 'STUDENT')),
      (snap) => setStudents(snap.docs.map((d) => d.data() as UserAccount)),
      (err) => handleFirestoreError(err, OperationType.LIST, 'users')
    );

    const unsubCourses = onSnapshot(
      collection(db, 'courses'),
      (snap) => {
        const list = snap.docs.map((d) => d.data() as CourseRecord);
        setCourses(list);
        if (list.length > 0) {
          setLessonCourseId((prev) => prev || list[0].id);
          setMatCourseId((prev) => prev || list[0].id);
          setAssessCourseId((prev) => prev || list[0].id);
        }
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'courses')
    );

    const unsubLessons = onSnapshot(
      collection(db, 'lessons'),
      (snap) => setLessons(snap.docs.map((d) => d.data() as LessonRecord)),
      (err) => handleFirestoreError(err, OperationType.LIST, 'lessons')
    );

    const unsubMaterials = onSnapshot(
      collection(db, 'materials'),
      (snap) => setMaterials(snap.docs.map((d) => d.data() as MaterialRecord)),
      (err) => handleFirestoreError(err, OperationType.LIST, 'materials')
    );

    const unsubAssessments = onSnapshot(
      collection(db, 'assessments'),
      (snap) => setAssessments(snap.docs.map((d) => d.data() as AssessmentRecord)),
      (err) => handleFirestoreError(err, OperationType.LIST, 'assessments')
    );

    const unsubEnrollments = onSnapshot(
      collection(db, 'enrollments'),
      (snap) => setEnrollments(snap.docs.map((d) => d.data() as EnrollmentRecord)),
      (err) => handleFirestoreError(err, OperationType.LIST, 'enrollments')
    );

    const unsubSubmissions = onSnapshot(
      collection(db, 'submissions'),
      (snap) => setSubmissions(snap.docs.map((d) => d.data() as SubmissionRecord)),
      (err) => handleFirestoreError(err, OperationType.LIST, 'submissions')
    );

    return () => {
      unsubStudents();
      unsubCourses();
      unsubLessons();
      unsubMaterials();
      unsubAssessments();
      unsubEnrollments();
      unsubSubmissions();
    };
  }, [profile.uid, profile.fullName]);

  const clearFeedback = () => {
    setNotice(null);
    setError(null);
  };

  const handleCreateCourse = async (e: FormEvent) => {
    e.preventDefault();
    clearFeedback();
    if (courseTitle.trim().length < 3 || courseDesc.trim().length < 10) {
      setError('Course title (min 3 chars) and description (min 10 chars) are required.');
      return;
    }

    const id = `course-${Date.now()}`;
    try {
      await setDoc(doc(db, 'courses', id), {
        id,
        title: courseTitle.trim(),
        levelId: courseLevel,
        description: courseDesc.trim(),
        instructorId: profile.uid,
        instructorName: profile.fullName,
        status: 'PUBLISHED' as CourseStatus,
        estimatedHours: courseHours.trim() || '10 Hours',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setCourseTitle('');
      setCourseDesc('');
      setNotice(`Course "${courseTitle.trim()}" created and published.`);
    } catch (err) {
      setError('Failed to create course.');
      handleFirestoreError(err, OperationType.CREATE, `courses/${id}`);
    }
  };

  const handleCreateLesson = async (e: FormEvent) => {
    e.preventDefault();
    clearFeedback();
    const targetCourse = courses.find((c) => c.id === lessonCourseId);
    if (!targetCourse) {
      setError('Please select a valid course.');
      return;
    }
    if (lessonTitle.trim().length < 3 || lessonSummary.trim().length < 10 || lessonGrammar.trim().length < 10) {
      setError('Please enter a lesson title, summary (min 10 chars), and grammar note (min 10 chars).');
      return;
    }

    const id = `lesson-${Date.now()}`;
    try {
      await setDoc(doc(db, 'lessons', id), {
        id,
        courseId: targetCourse.id,
        levelId: targetCourse.levelId,
        number: lessonNumber.trim() || '01',
        title: lessonTitle.trim(),
        duration: lessonDuration.trim() || '20 min',
        focus: lessonFocus.trim() || 'Grammar',
        summary: lessonSummary.trim(),
        grammarPoint: lessonGrammar.trim(),
        pattern: lessonPattern.trim() || 'Subject + Verb + Object',
        examples: [],
        instructorId: profile.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setLessonTitle('');
      setLessonSummary('');
      setLessonGrammar('');
      setLessonPattern('');
      setNotice(`Lesson "${lessonTitle.trim()}" added to ${targetCourse.title}.`);
    } catch (err) {
      setError('Could not save lesson.');
      handleFirestoreError(err, OperationType.CREATE, `lessons/${id}`);
    }
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    clearFeedback();
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 450 * 1024) {
      setError('Please upload a PDF or document under 450 KB so it stores cleanly.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setMatFileName(file.name);
        setMatFileType(file.type || 'application/pdf');
        setMatFileSize(file.size);
        setMatDataUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleUploadMaterial = async (e: FormEvent) => {
    e.preventDefault();
    clearFeedback();
    const targetCourse = courses.find((c) => c.id === matCourseId);
    if (!targetCourse) {
      setError('Select a course for this learning material.');
      return;
    }
    if (matTitle.trim().length < 2 || !matDataUrl) {
      setError('Provide a resource title and choose a PDF or study file to upload.');
      return;
    }

    const id = `mat-${Date.now()}`;
    try {
      await setDoc(doc(db, 'materials', id), {
        id,
        courseId: targetCourse.id,
        levelId: targetCourse.levelId,
        title: matTitle.trim(),
        description: matDesc.trim(),
        fileName: matFileName || 'resource.pdf',
        fileType: matFileType || 'application/pdf',
        fileSizeBytes: matFileSize,
        resourceUrl: matDataUrl,
        uploadedBy: profile.uid,
        uploadedByName: profile.fullName,
        createdAt: serverTimestamp(),
      });
      setMatTitle('');
      setMatDesc('');
      setMatFileName('');
      setMatDataUrl('');
      setMatFileSize(0);
      setNotice(`Material "${matTitle.trim()}" uploaded successfully.`);
    } catch (err) {
      setError('Failed to upload learning material.');
      handleFirestoreError(err, OperationType.CREATE, `materials/${id}`);
    }
  };

  const handleAddQuizQuestion = () => {
    clearFeedback();
    if (!quizPrompt.trim() || !quizOptA.trim() || !quizOptB.trim()) {
      setError('Enter a question prompt and at least two answer choices.');
      return;
    }
    const opts = [quizOptA.trim(), quizOptB.trim()];
    if (quizOptC.trim()) opts.push(quizOptC.trim());
    setDraftQuestions((prev) => [
      ...prev,
      {
        id: `q-${Date.now()}`,
        prompt: quizPrompt.trim(),
        options: opts,
        correctIndex: Math.min(quizCorrect, opts.length - 1),
      },
    ]);
    setQuizPrompt('');
    setQuizOptA('');
    setQuizOptB('');
    setQuizOptC('');
    setQuizCorrect(0);
  };

  const handleCreateAssessment = async (e: FormEvent) => {
    e.preventDefault();
    clearFeedback();
    const targetCourse = courses.find((c) => c.id === assessCourseId);
    if (!targetCourse) {
      setError('Select a course first.');
      return;
    }
    if (assessTitle.trim().length < 3 || assessInstructions.trim().length < 5) {
      setError('Provide an assessment title and clear instructions.');
      return;
    }
    if (assessType === 'QUIZ' && draftQuestions.length === 0) {
      setError('Add at least one multiple-choice question to your quiz.');
      return;
    }

    const id = `assess-${Date.now()}`;
    try {
      await setDoc(doc(db, 'assessments', id), {
        id,
        courseId: targetCourse.id,
        levelId: targetCourse.levelId,
        title: assessTitle.trim(),
        type: assessType,
        instructions: assessInstructions.trim(),
        dueDate: assessDueDate || 'Open',
        maxScore: Number(assessMaxScore) || 100,
        questions: assessType === 'QUIZ' ? draftQuestions : [],
        instructorId: profile.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setAssessTitle('');
      setAssessInstructions('');
      setDraftQuestions([]);
      setNotice(`${assessType === 'QUIZ' ? 'Quiz' : 'Assignment'} "${assessTitle.trim()}" published.`);
    } catch (err) {
      setError('Could not publish assessment.');
      handleFirestoreError(err, OperationType.CREATE, `assessments/${id}`);
    }
  };

  const handleSaveGrade = async (sub: SubmissionRecord) => {
    clearFeedback();
    const numericScore = Math.max(0, Math.min(sub.maxScore, Number(gradeScore) || 0));
    try {
      await updateDoc(doc(db, 'submissions', sub.id), {
        score: numericScore,
        status: 'GRADED',
        feedback: gradeFeedback.trim() || 'Reviewed and graded by instructor.',
        gradedBy: profile.uid,
        gradedAt: serverTimestamp(),
      });
      setGradingId(null);
      setGradeFeedback('');
      setNotice(`Saved grade (${numericScore}/${sub.maxScore}) for ${sub.studentName}.`);
    } catch (err) {
      setError('Could not save grade.');
      handleFirestoreError(err, OperationType.UPDATE, `submissions/${sub.id}`);
    }
  };

  const handleDeleteMaterial = async (id: string) => {
    clearFeedback();
    try {
      await deleteDoc(doc(db, 'materials', id));
      setNotice('Material removed.');
    } catch (err) {
      setError('Only the uploader or an administrator can delete this material.');
      handleFirestoreError(err, OperationType.DELETE, `materials/${id}`);
    }
  };

  const pendingSubmissionsCount = submissions.filter((s) => s.status === 'SUBMITTED').length;

  return (
    <DashboardLayout
      profile={profile}
      roleTitle="Instructor Workspace"
      items={SIDEBAR_ITEMS}
      activeTab={activeTab}
      onSelectTab={setActiveTab}
      onSignOut={onSignOut}
    >
      {notice && (
        <div className="mb-5 flex items-center gap-2 rounded-xl border border-[#2E6F40]/20 bg-[#EDF7F0] px-4 py-3 text-xs font-medium text-[#1E4D2B]">
          <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{notice}</span>
        </div>
      )}
      {error && (
        <div className="mb-5 rounded-xl border border-[#B42318]/20 bg-[#FEF3F2] px-4 py-3 text-xs font-medium text-[#912018]">
          {error}
        </div>
      )}

      {activeTab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <div className="rounded-2xl border border-[#382D28]/10 bg-white p-5">
              <p className="text-xs text-[#6B5B53]">Registered Students</p>
              <p className="mt-2 font-serif text-3xl font-semibold text-[#382D28] tabular-nums">
                {students.length}
              </p>
            </div>
            <div className="rounded-2xl border border-[#382D28]/10 bg-white p-5">
              <p className="text-xs text-[#6B5B53]">Published Courses</p>
              <p className="mt-2 font-serif text-3xl font-semibold text-[#382D28] tabular-nums">
                {courses.length}
              </p>
            </div>
            <div className="rounded-2xl border border-[#382D28]/10 bg-white p-5">
              <p className="text-xs text-[#6B5B53]">Uploaded Resources</p>
              <p className="mt-2 font-serif text-3xl font-semibold text-[#382D28] tabular-nums">
                {materials.length}
              </p>
            </div>
            <div className="rounded-2xl border border-[#382D28]/10 bg-white p-5">
              <p className="text-xs text-[#6B5B53]">Submissions Awaiting Review</p>
              <p className="mt-2 font-serif text-3xl font-semibold text-[#A94F39] tabular-nums">
                {pendingSubmissionsCount}
              </p>
            </div>
          </div>

          <section className="rounded-2xl border border-[#382D28]/10 bg-white p-6">
            <h2 className="font-serif text-xl font-semibold text-[#382D28]">
              Quick Faculty Actions
            </h2>
            <div className="mt-4 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => setActiveTab('courses')}
                className="rounded-xl bg-[#C66B50] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#A94F39]"
              >
                Create Course or Lesson
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('materials')}
                className="rounded-xl border border-[#382D28]/20 bg-[#FAF7F1] px-4 py-2.5 text-xs font-semibold text-[#382D28] hover:bg-[#F3E8D8]"
              >
                Upload PDF / Resource
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('assessments')}
                className="rounded-xl border border-[#382D28]/20 bg-[#FAF7F1] px-4 py-2.5 text-xs font-semibold text-[#382D28] hover:bg-[#F3E8D8]"
              >
                Create Quiz or Assignment
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('submissions')}
                className="rounded-xl border border-[#382D28]/20 bg-[#FAF7F1] px-4 py-2.5 text-xs font-semibold text-[#382D28] hover:bg-[#F3E8D8]"
              >
                Grade Student Submissions ({pendingSubmissionsCount})
              </button>
            </div>
          </section>
        </div>
      )}

      {activeTab === 'students' && (
        <section className="rounded-2xl border border-[#382D28]/10 bg-white p-6">
          <h2 className="font-serif text-xl font-semibold text-[#382D28]">
            Registered Students & Progress Monitoring
          </h2>
          <p className="mt-1 text-sm text-[#6B5B53]">
            Monitor student learning levels, completed lessons, and course enrollments.
          </p>

          {students.length === 0 ? (
            <p className="mt-4 rounded-xl bg-[#FAF7F1] p-4 text-sm text-[#6B5B53]">
              No registered students found yet.
            </p>
          ) : (
            <div className="mt-5 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-[#382D28]/10 text-xs text-[#6B5B53]">
                    <th className="py-2.5 pr-4">Student Name</th>
                    <th className="py-2.5 pr-4">Email</th>
                    <th className="py-2.5 pr-4">Level</th>
                    <th className="py-2.5 pr-4 text-right">Enrollments</th>
                    <th className="py-2.5 pr-4 text-right">Completed Lessons</th>
                    <th className="py-2.5">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#382D28]/10">
                  {students.map((student) => {
                    const studEnrollments = enrollments.filter(
                      (e) => e.studentId === student.uid
                    ).length;
                    return (
                      <tr key={student.uid} className="hover:bg-[#FAF7F1]/70">
                        <td className="py-3 pr-4 font-semibold text-[#382D28]">
                          {student.fullName}
                        </td>
                        <td className="py-3 pr-4 text-xs text-[#6B5B53]">{student.email}</td>
                        <td className="py-3 pr-4 capitalize text-xs font-medium text-[#A94F39]">
                          {student.learningLevel}
                        </td>
                        <td className="py-3 pr-4 text-right tabular-nums text-[#382D28]">
                          {studEnrollments}
                        </td>
                        <td className="py-3 pr-4 text-right tabular-nums text-[#382D28]">
                          {student.completedLessonIds?.length ?? 0}
                        </td>
                        <td className="py-3 text-xs font-medium text-[#1E4D2B]">
                          {student.status}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {activeTab === 'courses' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Create Course Form */}
          <section className="rounded-2xl border border-[#382D28]/10 bg-white p-6 lg:col-span-5">
            <h2 className="font-serif text-lg font-semibold text-[#382D28]">
              Create New Course
            </h2>
            <form onSubmit={handleCreateCourse} className="mt-4 flex flex-col gap-3.5">
              <div>
                <label className="block text-xs font-semibold text-[#382D28]">Course Title</label>
                <input
                  type="text"
                  value={courseTitle}
                  onChange={(e) => setCourseTitle(e.target.value)}
                  placeholder="e.g., Business English Correspondence"
                  className="mt-1 w-full rounded-xl border border-[#382D28]/20 bg-[#FAF7F1] px-3 py-2 text-sm text-[#382D28]"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#382D28]">Level</label>
                  <select
                    value={courseLevel}
                    onChange={(e) => setCourseLevel(e.target.value as LevelId)}
                    className="mt-1 w-full rounded-xl border border-[#382D28]/20 bg-[#FAF7F1] px-3 py-2 text-sm text-[#382D28]"
                  >
                    <option value="beginner">Beginner</option>
                    <option value="intermediate">Intermediate</option>
                    <option value="advanced">Advanced</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#382D28]">Est. Hours</label>
                  <input
                    type="text"
                    value={courseHours}
                    onChange={(e) => setCourseHours(e.target.value)}
                    placeholder="12 Hours"
                    className="mt-1 w-full rounded-xl border border-[#382D28]/20 bg-[#FAF7F1] px-3 py-2 text-sm text-[#382D28]"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#382D28]">Description</label>
                <textarea
                  rows={3}
                  value={courseDesc}
                  onChange={(e) => setCourseDesc(e.target.value)}
                  placeholder="Describe the learning objectives and core focus..."
                  className="mt-1 w-full rounded-xl border border-[#382D28]/20 bg-[#FAF7F1] px-3 py-2 text-sm text-[#382D28]"
                />
              </div>
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#C66B50] py-2.5 text-xs font-semibold text-white hover:bg-[#A94F39]"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>Publish Course</span>
              </button>
            </form>
          </section>

          {/* Create Lesson Form */}
          <section className="rounded-2xl border border-[#382D28]/10 bg-white p-6 lg:col-span-7">
            <h2 className="font-serif text-lg font-semibold text-[#382D28]">
              Create New Lesson
            </h2>
            <form onSubmit={handleCreateLesson} className="mt-4 flex flex-col gap-3.5">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-[#382D28]">Target Course</label>
                  <select
                    value={lessonCourseId}
                    onChange={(e) => setLessonCourseId(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[#382D28]/20 bg-[#FAF7F1] px-3 py-2 text-sm text-[#382D28]"
                  >
                    {courses.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.title} ({c.levelId})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#382D28]">Lesson #</label>
                  <input
                    type="text"
                    value={lessonNumber}
                    onChange={(e) => setLessonNumber(e.target.value)}
                    placeholder="05"
                    className="mt-1 w-full rounded-xl border border-[#382D28]/20 bg-[#FAF7F1] px-3 py-2 text-sm text-[#382D28]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-[#382D28]">Lesson Title</label>
                  <input
                    type="text"
                    value={lessonTitle}
                    onChange={(e) => setLessonTitle(e.target.value)}
                    placeholder="e.g., Diplomatic Email Openings"
                    className="mt-1 w-full rounded-xl border border-[#382D28]/20 bg-[#FAF7F1] px-3 py-2 text-sm text-[#382D28]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#382D28]">Duration</label>
                  <input
                    type="text"
                    value={lessonDuration}
                    onChange={(e) => setLessonDuration(e.target.value)}
                    placeholder="20 min"
                    className="mt-1 w-full rounded-xl border border-[#382D28]/20 bg-[#FAF7F1] px-3 py-2 text-sm text-[#382D28]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-[#382D28]">Focus Area</label>
                  <input
                    type="text"
                    value={lessonFocus}
                    onChange={(e) => setLessonFocus(e.target.value)}
                    placeholder="Workplace Writing"
                    className="mt-1 w-full rounded-xl border border-[#382D28]/20 bg-[#FAF7F1] px-3 py-2 text-sm text-[#382D28]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#382D28]">Pattern Formula</label>
                  <input
                    type="text"
                    value={lessonPattern}
                    onChange={(e) => setLessonPattern(e.target.value)}
                    placeholder="Could we + Base Verb ... ?"
                    className="mt-1 w-full rounded-xl border border-[#382D28]/20 bg-[#FAF7F1] px-3 py-2 text-sm text-[#382D28]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#382D28]">Lesson Summary</label>
                <textarea
                  rows={2}
                  value={lessonSummary}
                  onChange={(e) => setLessonSummary(e.target.value)}
                  placeholder="Brief overview of what students will learn..."
                  className="mt-1 w-full rounded-xl border border-[#382D28]/20 bg-[#FAF7F1] px-3 py-2 text-sm text-[#382D28]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#382D28]">Key Grammar Explanation</label>
                <textarea
                  rows={2}
                  value={lessonGrammar}
                  onChange={(e) => setLessonGrammar(e.target.value)}
                  placeholder="Explain the core rule and usage clearly..."
                  className="mt-1 w-full rounded-xl border border-[#382D28]/20 bg-[#FAF7F1] px-3 py-2 text-sm text-[#382D28]"
                />
              </div>

              <button
                type="submit"
                className="self-start rounded-xl bg-[#382D28] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#382D28]/90"
              >
                Add Lesson to Course
              </button>
            </form>
          </section>

          {/* Existing Courses & Lesson Count */}
          <section className="rounded-2xl border border-[#382D28]/10 bg-white p-6 lg:col-span-12">
            <h3 className="font-serif text-lg font-semibold text-[#382D28]">
              Active Curriculum Catalog ({courses.length} Courses · {lessons.length} Lessons)
            </h3>
            <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
              {courses.map((c) => {
                const cLessons = lessons.filter((l) => l.courseId === c.id);
                return (
                  <div
                    key={c.id}
                    className="rounded-xl border border-[#382D28]/10 bg-[#FAF7F1] p-4"
                  >
                    <p className="text-xs font-medium text-[#A94F39] capitalize">
                      {c.levelId} · {c.status}
                    </p>
                    <h4 className="mt-1 font-serif text-base font-semibold text-[#382D28]">
                      {c.title}
                    </h4>
                    <p className="mt-1 text-xs text-[#6B5B53] tabular-nums">
                      {cLessons.length} lessons · Instructor: {c.instructorName}
                    </p>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      )}

      {activeTab === 'materials' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <section className="rounded-2xl border border-[#382D28]/10 bg-white p-6 lg:col-span-5">
            <h2 className="font-serif text-lg font-semibold text-[#382D28]">
              Upload PDF or Learning Material
            </h2>
            <p className="mt-1 text-xs text-[#6B5B53]">
              Attach study worksheets, grammar sheets, or reading PDFs (up to 450 KB).
            </p>
            <form onSubmit={handleUploadMaterial} className="mt-4 flex flex-col gap-3.5">
              <div>
                <label className="block text-xs font-semibold text-[#382D28]">Target Course</label>
                <select
                  value={matCourseId}
                  onChange={(e) => setMatCourseId(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#382D28]/20 bg-[#FAF7F1] px-3 py-2 text-sm text-[#382D28]"
                >
                  {courses.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.title}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#382D28]">Material Title</label>
                <input
                  type="text"
                  value={matTitle}
                  onChange={(e) => setMatTitle(e.target.value)}
                  placeholder="e.g., Irregular Verbs Reference Sheet"
                  className="mt-1 w-full rounded-xl border border-[#382D28]/20 bg-[#FAF7F1] px-3 py-2 text-sm text-[#382D28]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#382D28]">Description</label>
                <input
                  type="text"
                  value={matDesc}
                  onChange={(e) => setMatDesc(e.target.value)}
                  placeholder="Optional summary for students"
                  className="mt-1 w-full rounded-xl border border-[#382D28]/20 bg-[#FAF7F1] px-3 py-2 text-sm text-[#382D28]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#382D28]">
                  Choose PDF / Document File
                </label>
                <input
                  type="file"
                  accept=".pdf,.txt,.doc,.docx,.md"
                  onChange={handleFileChange}
                  className="mt-1 block w-full text-xs text-[#6B5B53] file:mr-3 file:rounded-lg file:border-0 file:bg-[#F3E8D8] file:px-3 file:py-2 file:text-xs file:font-semibold file:text-[#382D28] hover:file:bg-[#C66B50] hover:file:text-white"
                />
                {matFileName && (
                  <p className="mt-1.5 text-xs text-[#1E4D2B]">
                    Ready: {matFileName} ({Math.round(matFileSize / 1024)} KB)
                  </p>
                )}
              </div>
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#C66B50] py-2.5 text-xs font-semibold text-white hover:bg-[#A94F39]"
              >
                <Upload className="h-4 w-4" aria-hidden="true" />
                <span>Upload Material</span>
              </button>
            </form>
          </section>

          <section className="rounded-2xl border border-[#382D28]/10 bg-white p-6 lg:col-span-7">
            <h2 className="font-serif text-lg font-semibold text-[#382D28]">
              Uploaded Learning Materials ({materials.length})
            </h2>
            {materials.length === 0 ? (
              <p className="mt-4 rounded-xl bg-[#FAF7F1] p-4 text-sm text-[#6B5B53]">
                No PDFs or supplementary documents uploaded yet.
              </p>
            ) : (
              <div className="mt-4 space-y-3">
                {materials.map((mat) => (
                  <div
                    key={mat.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#382D28]/10 bg-[#FAF7F1] p-4"
                  >
                    <div className="flex items-start gap-3">
                      <FileText className="mt-0.5 h-5 w-5 shrink-0 text-[#C66B50]" aria-hidden="true" />
                      <div>
                        <p className="text-sm font-semibold text-[#382D28]">{mat.title}</p>
                        <p className="text-xs text-[#6B5B53]">
                          {mat.fileName} · Uploaded by {mat.uploadedByName}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <a
                        href={mat.resourceUrl}
                        download={mat.fileName}
                        className="rounded-lg border border-[#382D28]/15 bg-white px-3 py-1.5 text-xs font-semibold text-[#382D28] hover:bg-[#F3E8D8]"
                      >
                        Download
                      </a>
                      <button
                        type="button"
                        onClick={() => handleDeleteMaterial(mat.id)}
                        aria-label={`Delete ${mat.title}`}
                        className="rounded-lg p-1.5 text-[#912018] hover:bg-[#FEF3F2]"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}

      {activeTab === 'assessments' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <section className="rounded-2xl border border-[#382D28]/10 bg-white p-6 lg:col-span-6">
            <h2 className="font-serif text-lg font-semibold text-[#382D28]">
              Create Quiz or Assignment
            </h2>
            <form onSubmit={handleCreateAssessment} className="mt-4 flex flex-col gap-3.5">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-[#382D28]">Course</label>
                  <select
                    value={assessCourseId}
                    onChange={(e) => setAssessCourseId(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[#382D28]/20 bg-[#FAF7F1] px-3 py-2 text-sm text-[#382D28]"
                  >
                    {courses.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.title}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#382D28]">Type</label>
                  <select
                    value={assessType}
                    onChange={(e) => setAssessType(e.target.value as AssessmentType)}
                    className="mt-1 w-full rounded-xl border border-[#382D28]/20 bg-[#FAF7F1] px-3 py-2 text-sm text-[#382D28]"
                  >
                    <option value="ASSIGNMENT">Written Assignment</option>
                    <option value="QUIZ">Multiple-Choice Quiz</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#382D28]">Title</label>
                <input
                  type="text"
                  value={assessTitle}
                  onChange={(e) => setAssessTitle(e.target.value)}
                  placeholder="e.g., Conditional Clauses Writing Exercise"
                  className="mt-1 w-full rounded-xl border border-[#382D28]/20 bg-[#FAF7F1] px-3 py-2 text-sm text-[#382D28]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#382D28]">Max Score</label>
                  <input
                    type="number"
                    min={1}
                    max={1000}
                    value={assessMaxScore}
                    onChange={(e) => setAssessMaxScore(Number(e.target.value))}
                    className="mt-1 w-full rounded-xl border border-[#382D28]/20 bg-[#FAF7F1] px-3 py-2 text-sm text-[#382D28]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#382D28]">Due Date</label>
                  <input
                    type="text"
                    value={assessDueDate}
                    onChange={(e) => setAssessDueDate(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[#382D28]/20 bg-[#FAF7F1] px-3 py-2 text-sm text-[#382D28]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#382D28]">Instructions</label>
                <textarea
                  rows={2}
                  value={assessInstructions}
                  onChange={(e) => setAssessInstructions(e.target.value)}
                  placeholder="Provide clear instructions for students..."
                  className="mt-1 w-full rounded-xl border border-[#382D28]/20 bg-[#FAF7F1] px-3 py-2 text-sm text-[#382D28]"
                />
              </div>

              {assessType === 'QUIZ' && (
                <div className="rounded-xl border border-[#382D28]/10 bg-[#FAF7F1] p-4 space-y-3">
                  <p className="text-xs font-semibold text-[#A94F39]">
                    Quiz Questions ({draftQuestions.length} added)
                  </p>
                  <input
                    type="text"
                    value={quizPrompt}
                    onChange={(e) => setQuizPrompt(e.target.value)}
                    placeholder="Question prompt..."
                    className="w-full rounded-lg border border-[#382D28]/20 bg-white px-3 py-2 text-xs"
                  />
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                    <input
                      type="text"
                      value={quizOptA}
                      onChange={(e) => setQuizOptA(e.target.value)}
                      placeholder="Option A"
                      className="rounded-lg border border-[#382D28]/20 bg-white px-2.5 py-1.5 text-xs"
                    />
                    <input
                      type="text"
                      value={quizOptB}
                      onChange={(e) => setQuizOptB(e.target.value)}
                      placeholder="Option B"
                      className="rounded-lg border border-[#382D28]/20 bg-white px-2.5 py-1.5 text-xs"
                    />
                    <input
                      type="text"
                      value={quizOptC}
                      onChange={(e) => setQuizOptC(e.target.value)}
                      placeholder="Option C (opt)"
                      className="rounded-lg border border-[#382D28]/20 bg-white px-2.5 py-1.5 text-xs"
                    />
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <select
                      value={quizCorrect}
                      onChange={(e) => setQuizCorrect(Number(e.target.value))}
                      className="rounded-lg border border-[#382D28]/20 bg-white px-2.5 py-1.5 text-xs"
                    >
                      <option value={0}>Correct: Option A</option>
                      <option value={1}>Correct: Option B</option>
                      <option value={2}>Correct: Option C</option>
                    </select>
                    <button
                      type="button"
                      onClick={handleAddQuizQuestion}
                      className="rounded-lg bg-[#382D28] px-3 py-1.5 text-xs font-semibold text-white"
                    >
                      Add Question
                    </button>
                  </div>
                </div>
              )}

              <button
                type="submit"
                className="rounded-xl bg-[#C66B50] py-2.5 text-xs font-semibold text-white hover:bg-[#A94F39]"
              >
                Publish {assessType === 'QUIZ' ? 'Quiz' : 'Assignment'}
              </button>
            </form>
          </section>

          <section className="rounded-2xl border border-[#382D28]/10 bg-white p-6 lg:col-span-6">
            <h2 className="font-serif text-lg font-semibold text-[#382D28]">
              Published Assessments ({assessments.length})
            </h2>
            <div className="mt-4 space-y-3">
              {assessments.map((a) => (
                <div
                  key={a.id}
                  className="rounded-xl border border-[#382D28]/10 bg-[#FAF7F1] p-4"
                >
                  <p className="text-xs font-medium text-[#A94F39] capitalize">
                    {a.type} · {a.levelId} · Max {a.maxScore} pts
                  </p>
                  <h3 className="mt-1 font-semibold text-[#382D28]">{a.title}</h3>
                  <p className="mt-1 text-xs text-[#6B5B53]">{a.instructions}</p>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {activeTab === 'submissions' && (
        <section className="rounded-2xl border border-[#382D28]/10 bg-white p-6">
          <h2 className="font-serif text-xl font-semibold text-[#382D28]">
            Student Submissions & Grading
          </h2>
          <p className="mt-1 text-sm text-[#6B5B53]">
            Review student assignments, assign grades, and write personalized feedback.
          </p>

          {submissions.length === 0 ? (
            <p className="mt-4 rounded-xl bg-[#FAF7F1] p-4 text-sm text-[#6B5B53]">
              No student submissions recorded yet.
            </p>
          ) : (
            <div className="mt-5 space-y-4">
              {submissions.map((sub) => {
                const isEditing = gradingId === sub.id;
                return (
                  <div
                    key={sub.id}
                    className="rounded-xl border border-[#382D28]/10 bg-[#FAF7F1] p-5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <p className="text-xs font-medium text-[#A94F39]">
                          {sub.assessmentType} · {sub.status} · Student: {sub.studentName}
                        </p>
                        <h3 className="mt-0.5 font-serif text-lg font-semibold text-[#382D28]">
                          {sub.assessmentTitle}
                        </h3>
                      </div>

                      <div className="flex items-center gap-3">
                        <span className="font-mono text-sm font-semibold text-[#382D28] tabular-nums">
                          {sub.status === 'GRADED' ? `${sub.score}/${sub.maxScore}` : 'Ungraded'}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setGradingId(isEditing ? null : sub.id);
                            setGradeScore(sub.score || Math.round(sub.maxScore * 0.85));
                            setGradeFeedback(sub.feedback || '');
                          }}
                          className="rounded-xl bg-[#C66B50] px-4 py-2 text-xs font-semibold text-white hover:bg-[#A94F39]"
                        >
                          {isEditing ? 'Cancel' : sub.status === 'GRADED' ? 'Edit Grade' : 'Grade'}
                        </button>
                      </div>
                    </div>

                    {sub.writtenResponse && (
                      <div className="mt-3 rounded-xl border border-[#382D28]/10 bg-white p-4 text-sm text-[#382D28]">
                        {sub.writtenResponse}
                      </div>
                    )}

                    {sub.feedback && !isEditing && (
                      <p className="mt-3 text-xs text-[#6B5B53]">
                        <span className="font-semibold text-[#382D28]">Feedback:</span> {sub.feedback}
                      </p>
                    )}

                    {isEditing && (
                      <div className="mt-4 grid grid-cols-1 gap-3 border-t border-[#382D28]/10 pt-4 sm:grid-cols-12">
                        <div className="sm:col-span-3">
                          <label className="block text-xs font-semibold text-[#382D28]">
                            Score (Max {sub.maxScore})
                          </label>
                          <input
                            type="number"
                            min={0}
                            max={sub.maxScore}
                            value={gradeScore}
                            onChange={(e) => setGradeScore(Number(e.target.value))}
                            className="mt-1 w-full rounded-xl border border-[#382D28]/20 bg-white px-3 py-2 text-sm"
                          />
                        </div>
                        <div className="sm:col-span-7">
                          <label className="block text-xs font-semibold text-[#382D28]">
                            Instructor Feedback
                          </label>
                          <input
                            type="text"
                            value={gradeFeedback}
                            onChange={(e) => setGradeFeedback(e.target.value)}
                            placeholder="Constructive academic feedback..."
                            className="mt-1 w-full rounded-xl border border-[#382D28]/20 bg-white px-3 py-2 text-sm"
                          />
                        </div>
                        <div className="flex items-end sm:col-span-2">
                          <button
                            type="button"
                            onClick={() => handleSaveGrade(sub)}
                            className="w-full rounded-xl bg-[#382D28] py-2 text-xs font-semibold text-white hover:bg-[#382D28]/90"
                          >
                            Save Grade
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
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
