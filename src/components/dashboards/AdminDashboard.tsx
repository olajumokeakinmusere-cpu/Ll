import { FormEvent, useEffect, useMemo, useState } from 'react';
import {
  BarChart3,
  BookOpen,
  CheckCircle2,
  Layers,
  LayoutDashboard,
  Plus,
  Shield,
  Trash2,
  User,
  UserCheck,
  Users,
} from 'lucide-react';
import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import {
  adminCreateAccount,
  db,
  handleFirestoreError,
  OperationType,
} from '../../lib/firebase';
import { ensureStarterCurriculumInFirestore } from '../../lib/seedData';
import { formatFirebaseAuthError } from '../../context/AuthContext';
import {
  AccountStatus,
  AdminTab,
  CourseRecord,
  CourseStatus,
  EnrollmentRecord,
  LearningLevelRecord,
  LevelId,
  SubmissionRecord,
  UserAccount,
  UserRole,
} from '../../types/learning';
import { DashboardLayout, SidebarNavItem } from './DashboardLayout';
import { ProfileSection } from './ProfileSection';

interface AdminDashboardProps {
  profile: UserAccount;
  onSignOut: () => void;
}

const SIDEBAR_ITEMS: SidebarNavItem<AdminTab>[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'users', label: 'User Management', icon: Users },
  { id: 'instructors', label: 'Instructor Management', icon: UserCheck },
  { id: 'courses', label: 'Course Management', icon: BookOpen },
  { id: 'levels', label: 'Learning Levels', icon: Layers },
  { id: 'reports', label: 'Reports & Analytics', icon: BarChart3 },
  { id: 'profile', label: 'My Profile', icon: User },
];

export function AdminDashboard({ profile, onSignOut }: AdminDashboardProps) {
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');

  const [users, setUsers] = useState<UserAccount[]>([]);
  const [courses, setCourses] = useState<CourseRecord[]>([]);
  const [levels, setLevels] = useState<LearningLevelRecord[]>([]);
  const [enrollments, setEnrollments] = useState<EnrollmentRecord[]>([]);
  const [submissions, setSubmissions] = useState<SubmissionRecord[]>([]);

  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<'ALL' | UserRole>('ALL');
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  // Create account form
  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [newRole, setNewRole] = useState<UserRole>('INSTRUCTOR');
  const [newLevel, setNewLevel] = useState<LevelId>('beginner');

  // Edit user modal/inline state
  const [editingUserId, setEditingUserId] = useState<string | null>(null);
  const [editUserName, setEditUserName] = useState('');
  const [editUserRole, setEditUserRole] = useState<UserRole>('STUDENT');
  const [editUserLevel, setEditUserLevel] = useState<LevelId>('beginner');

  // Admin Course Creation
  const [courseTitle, setCourseTitle] = useState('');
  const [courseLevel, setCourseLevel] = useState<LevelId>('beginner');
  const [courseHours, setCourseHours] = useState('14 Hours');
  const [courseDesc, setCourseDesc] = useState('');

  // Level Editing
  const [editingLevelId, setEditingLevelId] = useState<LevelId | null>(null);
  const [lvlTitle, setLvlTitle] = useState('');
  const [lvlCefr, setLvlCefr] = useState('');
  const [lvlDesc, setLvlDesc] = useState('');
  const [lvlActive, setLvlActive] = useState(true);

  useEffect(() => {
    ensureStarterCurriculumInFirestore(profile.uid, profile.fullName).catch(() => {});

    const unsubUsers = onSnapshot(
      collection(db, 'users'),
      (snap) => setUsers(snap.docs.map((d) => d.data() as UserAccount)),
      (err) => handleFirestoreError(err, OperationType.LIST, 'users')
    );

    const unsubCourses = onSnapshot(
      collection(db, 'courses'),
      (snap) => setCourses(snap.docs.map((d) => d.data() as CourseRecord)),
      (err) => handleFirestoreError(err, OperationType.LIST, 'courses')
    );

    const unsubLevels = onSnapshot(
      collection(db, 'levels'),
      (snap) =>
        setLevels(
          snap.docs
            .map((d) => d.data() as LearningLevelRecord)
            .sort((a, b) => a.order - b.order)
        ),
      (err) => handleFirestoreError(err, OperationType.LIST, 'levels')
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
      unsubUsers();
      unsubCourses();
      unsubLevels();
      unsubEnrollments();
      unsubSubmissions();
    };
  }, [profile.uid, profile.fullName]);

  const students = useMemo(() => users.filter((u) => u.role === 'STUDENT'), [users]);
  const instructors = useMemo(() => users.filter((u) => u.role === 'INSTRUCTOR'), [users]);

  const filteredUsers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return users.filter((u) => {
      const matchesRole = roleFilter === 'ALL' || u.role === roleFilter;
      const matchesQuery =
        !q || u.fullName.toLowerCase().includes(q) || u.email.toLowerCase().includes(q);
      return matchesRole && matchesQuery;
    });
  }, [users, searchQuery, roleFilter]);

  const clearFeedback = () => {
    setNotice(null);
    setError(null);
  };

  const handleProvisionAccount = async (e: FormEvent, forcedRole?: UserRole) => {
    e.preventDefault();
    clearFeedback();
    const roleToUse = forcedRole ?? newRole;

    if (newName.trim().length < 2) {
      setError('Full name must be at least 2 characters.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(newEmail.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (newPassword.length < 6) {
      setError('Initial password must be at least 6 characters.');
      return;
    }

    setBusy(true);
    try {
      await adminCreateAccount({
        fullName: newName,
        email: newEmail,
        password: newPassword,
        role: roleToUse,
        learningLevel: newLevel,
      });
      setNotice(`Created ${roleToUse} account for ${newName.trim()}.`);
      setNewName('');
      setNewEmail('');
      setNewPassword('');
    } catch (err) {
      setError(formatFirebaseAuthError(err));
    } finally {
      setBusy(false);
    }
  };

  const handleToggleUserStatus = async (target: UserAccount) => {
    clearFeedback();
    if (target.uid === profile.uid) {
      setError('You cannot suspend your own active administrator account.');
      return;
    }
    const nextStatus: AccountStatus = target.status === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE';
    try {
      await updateDoc(doc(db, 'users', target.uid), {
        status: nextStatus,
        updatedAt: serverTimestamp(),
      });
      setNotice(`${target.fullName} is now ${nextStatus}.`);
    } catch (err) {
      setError('Failed to update user status.');
      handleFirestoreError(err, OperationType.UPDATE, `users/${target.uid}`);
    }
  };

  const handleSaveUserEdit = async (targetUid: string) => {
    clearFeedback();
    try {
      await updateDoc(doc(db, 'users', targetUid), {
        fullName: editUserName.trim(),
        role: editUserRole,
        learningLevel: editUserLevel,
        updatedAt: serverTimestamp(),
      });
      setEditingUserId(null);
      setNotice('User account updated.');
    } catch (err) {
      setError('Could not update user account.');
      handleFirestoreError(err, OperationType.UPDATE, `users/${targetUid}`);
    }
  };

  const handleDeleteUserDoc = async (target: UserAccount) => {
    clearFeedback();
    if (target.uid === profile.uid) {
      setError('You cannot delete your own active administrator account.');
      return;
    }
    try {
      await deleteDoc(doc(db, 'users', target.uid));
      setNotice(`Removed user record for ${target.fullName}.`);
    } catch (err) {
      setError('Could not delete user record.');
      handleFirestoreError(err, OperationType.DELETE, `users/${target.uid}`);
    }
  };

  const handleCreateCourse = async (e: FormEvent) => {
    e.preventDefault();
    clearFeedback();
    if (courseTitle.trim().length < 3 || courseDesc.trim().length < 10) {
      setError('Course title and description are required.');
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
        estimatedHours: courseHours.trim() || '12 Hours',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setCourseTitle('');
      setCourseDesc('');
      setNotice(`Course "${courseTitle.trim()}" published.`);
    } catch (err) {
      setError('Could not create course.');
      handleFirestoreError(err, OperationType.CREATE, `courses/${id}`);
    }
  };

  const handleUpdateCourseStatus = async (course: CourseRecord, status: CourseStatus) => {
    clearFeedback();
    try {
      await updateDoc(doc(db, 'courses', course.id), {
        status,
        updatedAt: serverTimestamp(),
      });
      setNotice(`Updated "${course.title}" status to ${status}.`);
    } catch (err) {
      setError('Failed to update course status.');
      handleFirestoreError(err, OperationType.UPDATE, `courses/${course.id}`);
    }
  };

  const handleDeleteCourse = async (course: CourseRecord) => {
    clearFeedback();
    try {
      await deleteDoc(doc(db, 'courses', course.id));
      setNotice(`Deleted course "${course.title}".`);
    } catch (err) {
      setError('Failed to delete course.');
      handleFirestoreError(err, OperationType.DELETE, `courses/${course.id}`);
    }
  };

  const handleSaveLevel = async (levelId: LevelId) => {
    clearFeedback();
    try {
      await updateDoc(doc(db, 'levels', levelId), {
        title: lvlTitle.trim(),
        cefr: lvlCefr.trim(),
        description: lvlDesc.trim(),
        isActive: lvlActive,
        updatedAt: serverTimestamp(),
      });
      setEditingLevelId(null);
      setNotice(`Updated learning level "${lvlTitle.trim()}".`);
    } catch (err) {
      setError('Could not update learning level.');
      handleFirestoreError(err, OperationType.UPDATE, `levels/${levelId}`);
    }
  };

  const gradedSubmissions = submissions.filter((s) => s.status === 'GRADED');
  const avgScorePct =
    gradedSubmissions.length > 0
      ? Math.round(
          (gradedSubmissions.reduce(
            (sum, s) => sum + (s.maxScore > 0 ? (s.score / s.maxScore) * 100 : 0),
            0
          ) /
            gradedSubmissions.length)
        )
      : 0;

  return (
    <DashboardLayout
      profile={profile}
      roleTitle="Administrator Console"
      items={SIDEBAR_ITEMS}
      activeTab={activeTab}
      onSelectTab={setActiveTab}
      onSignOut={onSignOut}
      headerAction={
        <span className="inline-flex items-center gap-1.5 rounded-xl bg-[#382D28] px-3.5 py-2 text-xs font-semibold text-white">
          <Shield className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Full Admin Privileges</span>
        </span>
      }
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
              <p className="text-xs text-[#6B5B53]">Total Registered Students</p>
              <p className="mt-2 font-serif text-3xl font-semibold text-[#382D28] tabular-nums">
                {students.length}
              </p>
            </div>
            <div className="rounded-2xl border border-[#382D28]/10 bg-white p-5">
              <p className="text-xs text-[#6B5B53]">Total Instructors</p>
              <p className="mt-2 font-serif text-3xl font-semibold text-[#382D28] tabular-nums">
                {instructors.length}
              </p>
            </div>
            <div className="rounded-2xl border border-[#382D28]/10 bg-white p-5">
              <p className="text-xs text-[#6B5B53]">Total Courses</p>
              <p className="mt-2 font-serif text-3xl font-semibold text-[#382D28] tabular-nums">
                {courses.length}
              </p>
            </div>
            <div className="rounded-2xl border border-[#382D28]/10 bg-white p-5">
              <p className="text-xs text-[#6B5B53]">Course Enrollments</p>
              <p className="mt-2 font-serif text-3xl font-semibold text-[#A94F39] tabular-nums">
                {enrollments.length}
              </p>
            </div>
          </div>

          <section className="rounded-2xl border border-[#382D28]/10 bg-white p-6">
            <h2 className="font-serif text-xl font-semibold text-[#382D28]">
              Student Activity Overview
            </h2>
            <p className="mt-1 text-sm text-[#6B5B53]">
              Recent enrollments and assessment activity across LinguaLearn.
            </p>
            <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
              <div className="rounded-xl bg-[#FAF7F1] p-4 border border-[#382D28]/10">
                <p className="text-xs text-[#6B5B53]">Active Accounts</p>
                <p className="mt-1 font-serif text-2xl font-semibold text-[#382D28] tabular-nums">
                  {users.filter((u) => u.status === 'ACTIVE').length}
                </p>
              </div>
              <div className="rounded-xl bg-[#FAF7F1] p-4 border border-[#382D28]/10">
                <p className="text-xs text-[#6B5B53]">Total Submissions</p>
                <p className="mt-1 font-serif text-2xl font-semibold text-[#382D28] tabular-nums">
                  {submissions.length}
                </p>
              </div>
              <div className="rounded-xl bg-[#FAF7F1] p-4 border border-[#382D28]/10">
                <p className="text-xs text-[#6B5B53]">Average Graded Score</p>
                <p className="mt-1 font-serif text-2xl font-semibold text-[#382D28] tabular-nums">
                  {avgScorePct}%
                </p>
              </div>
            </div>
          </section>
        </div>
      )}

      {activeTab === 'users' && (
        <div className="space-y-6">
          {/* Provision New Account */}
          <section className="rounded-2xl border border-[#382D28]/10 bg-white p-6">
            <h2 className="font-serif text-lg font-semibold text-[#382D28]">
              Create New Account
            </h2>
            <form
              onSubmit={(e) => handleProvisionAccount(e)}
              className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-6"
            >
              <input
                type="text"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Full Name"
                className="rounded-xl border border-[#382D28]/20 bg-[#FAF7F1] px-3 py-2 text-sm"
              />
              <input
                type="email"
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
                placeholder="Email Address"
                className="rounded-xl border border-[#382D28]/20 bg-[#FAF7F1] px-3 py-2 text-sm"
              />
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Initial Password"
                className="rounded-xl border border-[#382D28]/20 bg-[#FAF7F1] px-3 py-2 text-sm"
              />
              <select
                value={newRole}
                onChange={(e) => setNewRole(e.target.value as UserRole)}
                className="rounded-xl border border-[#382D28]/20 bg-[#FAF7F1] px-3 py-2 text-sm"
              >
                <option value="STUDENT">STUDENT</option>
                <option value="INSTRUCTOR">INSTRUCTOR</option>
                <option value="ADMINISTRATOR">ADMINISTRATOR</option>
              </select>
              <select
                value={newLevel}
                onChange={(e) => setNewLevel(e.target.value as LevelId)}
                className="rounded-xl border border-[#382D28]/20 bg-[#FAF7F1] px-3 py-2 text-sm"
              >
                <option value="beginner">Beginner</option>
                <option value="intermediate">Intermediate</option>
                <option value="advanced">Advanced</option>
              </select>
              <button
                type="submit"
                disabled={busy}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#C66B50] px-4 py-2 text-xs font-semibold text-white hover:bg-[#A94F39] disabled:opacity-60"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>Create</span>
              </button>
            </form>
          </section>

          {/* Users Table */}
          <section className="rounded-2xl border border-[#382D28]/10 bg-white p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-serif text-lg font-semibold text-[#382D28]">
                All Registered Accounts ({filteredUsers.length})
              </h2>
              <div className="flex flex-wrap gap-2">
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search name or email..."
                  className="rounded-xl border border-[#382D28]/20 bg-[#FAF7F1] px-3 py-1.5 text-xs"
                />
                <select
                  value={roleFilter}
                  onChange={(e) => setRoleFilter(e.target.value as 'ALL' | UserRole)}
                  className="rounded-xl border border-[#382D28]/20 bg-[#FAF7F1] px-3 py-1.5 text-xs"
                >
                  <option value="ALL">All Roles</option>
                  <option value="STUDENT">Students</option>
                  <option value="INSTRUCTOR">Instructors</option>
                  <option value="ADMINISTRATOR">Administrators</option>
                </select>
              </div>
            </div>

            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-[#382D28]/10 text-xs text-[#6B5B53]">
                    <th className="py-2.5 pr-4">Name</th>
                    <th className="py-2.5 pr-4">Email</th>
                    <th className="py-2.5 pr-4">Role</th>
                    <th className="py-2.5 pr-4">Level</th>
                    <th className="py-2.5 pr-4">Status</th>
                    <th className="py-2.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#382D28]/10">
                  {filteredUsers.map((u) => {
                    const isEditing = editingUserId === u.uid;
                    return (
                      <tr key={u.uid}>
                        <td className="py-3 pr-4 font-semibold text-[#382D28]">
                          {isEditing ? (
                            <input
                              type="text"
                              value={editUserName}
                              onChange={(e) => setEditUserName(e.target.value)}
                              className="rounded-lg border border-[#382D28]/20 px-2 py-1 text-xs"
                            />
                          ) : (
                            u.fullName
                          )}
                        </td>
                        <td className="py-3 pr-4 text-xs text-[#6B5B53]">{u.email}</td>
                        <td className="py-3 pr-4 text-xs font-medium text-[#A94F39]">
                          {isEditing ? (
                            <select
                              value={editUserRole}
                              onChange={(e) => setEditUserRole(e.target.value as UserRole)}
                              className="rounded-lg border border-[#382D28]/20 px-2 py-1 text-xs"
                            >
                              <option value="STUDENT">STUDENT</option>
                              <option value="INSTRUCTOR">INSTRUCTOR</option>
                              <option value="ADMINISTRATOR">ADMINISTRATOR</option>
                            </select>
                          ) : (
                            u.role
                          )}
                        </td>
                        <td className="py-3 pr-4 text-xs capitalize text-[#6B5B53]">
                          {isEditing ? (
                            <select
                              value={editUserLevel}
                              onChange={(e) => setEditUserLevel(e.target.value as LevelId)}
                              className="rounded-lg border border-[#382D28]/20 px-2 py-1 text-xs"
                            >
                              <option value="beginner">Beginner</option>
                              <option value="intermediate">Intermediate</option>
                              <option value="advanced">Advanced</option>
                            </select>
                          ) : (
                            u.learningLevel
                          )}
                        </td>
                        <td className="py-3 pr-4 text-xs font-semibold">
                          <span
                            className={
                              u.status === 'ACTIVE' ? 'text-[#1E4D2B]' : 'text-[#912018]'
                            }
                          >
                            {u.status}
                          </span>
                        </td>
                        <td className="py-3 text-right">
                          <div className="inline-flex items-center gap-2">
                            {isEditing ? (
                              <>
                                <button
                                  type="button"
                                  onClick={() => handleSaveUserEdit(u.uid)}
                                  className="rounded-lg bg-[#382D28] px-2.5 py-1 text-xs font-semibold text-white"
                                >
                                  Save
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setEditingUserId(null)}
                                  className="rounded-lg border border-[#382D28]/20 px-2.5 py-1 text-xs"
                                >
                                  Cancel
                                </button>
                              </>
                            ) : (
                              <>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setEditingUserId(u.uid);
                                    setEditUserName(u.fullName);
                                    setEditUserRole(u.role);
                                    setEditUserLevel(u.learningLevel);
                                  }}
                                  className="rounded-lg border border-[#382D28]/20 px-2.5 py-1 text-xs font-medium hover:bg-[#F3E8D8]"
                                >
                                  Edit
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleToggleUserStatus(u)}
                                  className="rounded-lg border border-[#382D28]/20 px-2.5 py-1 text-xs font-medium hover:bg-[#F3E8D8]"
                                >
                                  {u.status === 'ACTIVE' ? 'Suspend' : 'Activate'}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteUserDoc(u)}
                                  aria-label={`Delete ${u.fullName}`}
                                  className="rounded-lg p-1 text-[#912018] hover:bg-[#FEF3F2]"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </button>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}

      {activeTab === 'instructors' && (
        <div className="space-y-6">
          <section className="rounded-2xl border border-[#382D28]/10 bg-white p-6">
            <h2 className="font-serif text-lg font-semibold text-[#382D28]">
              Add New Instructor
            </h2>
            <form
              onSubmit={(e) => handleProvisionAccount(e, 'INSTRUCTOR')}
              className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-4"
            >
              <input
                type="text"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Instructor Full Name"
                className="rounded-xl border border-[#382D28]/20 bg-[#FAF7F1] px-3 py-2 text-sm"
              />
              <input
                type="email"
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
                placeholder="Instructor Email"
                className="rounded-xl border border-[#382D28]/20 bg-[#FAF7F1] px-3 py-2 text-sm"
              />
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Temporary Password"
                className="rounded-xl border border-[#382D28]/20 bg-[#FAF7F1] px-3 py-2 text-sm"
              />
              <button
                type="submit"
                disabled={busy}
                className="rounded-xl bg-[#C66B50] px-4 py-2 text-xs font-semibold text-white hover:bg-[#A94F39] disabled:opacity-60"
              >
                Create Instructor
              </button>
            </form>
          </section>

          <section className="rounded-2xl border border-[#382D28]/10 bg-white p-6">
            <h2 className="font-serif text-lg font-semibold text-[#382D28]">
              Faculty Roster ({instructors.length})
            </h2>
            {instructors.length === 0 ? (
              <p className="mt-3 text-sm text-[#6B5B53]">
                No instructors added yet. Create an instructor above or promote an existing user in User Management.
              </p>
            ) : (
              <div className="mt-4 space-y-3">
                {instructors.map((inst) => {
                  const instCourses = courses.filter((c) => c.instructorId === inst.uid).length;
                  return (
                    <div
                      key={inst.uid}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#382D28]/10 bg-[#FAF7F1] p-4"
                    >
                      <div>
                        <p className="font-semibold text-[#382D28]">{inst.fullName}</p>
                        <p className="text-xs text-[#6B5B53]">
                          {inst.email} · {instCourses} courses authored · Status: {inst.status}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleToggleUserStatus(inst)}
                        className="rounded-lg border border-[#382D28]/20 bg-white px-3 py-1.5 text-xs font-medium hover:bg-[#F3E8D8]"
                      >
                        {inst.status === 'ACTIVE' ? 'Suspend' : 'Reactivate'}
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      )}

      {activeTab === 'courses' && (
        <div className="space-y-6">
          <section className="rounded-2xl border border-[#382D28]/10 bg-white p-6">
            <h2 className="font-serif text-lg font-semibold text-[#382D28]">
              Add Platform Course
            </h2>
            <form onSubmit={handleCreateCourse} className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-4">
              <input
                type="text"
                value={courseTitle}
                onChange={(e) => setCourseTitle(e.target.value)}
                placeholder="Course Title"
                className="rounded-xl border border-[#382D28]/20 bg-[#FAF7F1] px-3 py-2 text-sm"
              />
              <select
                value={courseLevel}
                onChange={(e) => setCourseLevel(e.target.value as LevelId)}
                className="rounded-xl border border-[#382D28]/20 bg-[#FAF7F1] px-3 py-2 text-sm"
              >
                <option value="beginner">Beginner</option>
                <option value="intermediate">Intermediate</option>
                <option value="advanced">Advanced</option>
              </select>
              <input
                type="text"
                value={courseHours}
                onChange={(e) => setCourseHours(e.target.value)}
                placeholder="Estimated Hours"
                className="rounded-xl border border-[#382D28]/20 bg-[#FAF7F1] px-3 py-2 text-sm"
              />
              <button
                type="submit"
                className="rounded-xl bg-[#C66B50] px-4 py-2 text-xs font-semibold text-white hover:bg-[#A94F39]"
              >
                Create Course
              </button>
              <textarea
                rows={2}
                value={courseDesc}
                onChange={(e) => setCourseDesc(e.target.value)}
                placeholder="Course description..."
                className="sm:col-span-4 rounded-xl border border-[#382D28]/20 bg-[#FAF7F1] px-3 py-2 text-sm"
              />
            </form>
          </section>

          <section className="rounded-2xl border border-[#382D28]/10 bg-white p-6">
            <h2 className="font-serif text-lg font-semibold text-[#382D28]">
              All Platform Courses ({courses.length})
            </h2>
            <div className="mt-4 space-y-3">
              {courses.map((c) => (
                <div
                  key={c.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#382D28]/10 bg-[#FAF7F1] p-4"
                >
                  <div>
                    <p className="text-xs font-medium text-[#A94F39] capitalize">
                      {c.levelId} · {c.status} · Instructor: {c.instructorName}
                    </p>
                    <p className="font-semibold text-[#382D28]">{c.title}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        handleUpdateCourseStatus(
                          c,
                          c.status === 'PUBLISHED' ? 'ARCHIVED' : 'PUBLISHED'
                        )
                      }
                      className="rounded-lg border border-[#382D28]/20 bg-white px-3 py-1.5 text-xs font-medium hover:bg-[#F3E8D8]"
                    >
                      {c.status === 'PUBLISHED' ? 'Archive' : 'Publish'}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteCourse(c)}
                      aria-label={`Delete ${c.title}`}
                      className="rounded-lg p-1.5 text-[#912018] hover:bg-[#FEF3F2]"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {activeTab === 'levels' && (
        <section className="rounded-2xl border border-[#382D28]/10 bg-white p-6">
          <h2 className="font-serif text-xl font-semibold text-[#382D28]">
            Learning Level Management
          </h2>
          <p className="mt-1 text-sm text-[#6B5B53]">
            Configure proficiency level metadata, CEFR mappings, and active availability.
          </p>

          <div className="mt-5 space-y-4">
            {levels.map((lvl) => {
              const isEditing = editingLevelId === lvl.id;
              return (
                <div
                  key={lvl.id}
                  className="rounded-xl border border-[#382D28]/10 bg-[#FAF7F1] p-5"
                >
                  {isEditing ? (
                    <div className="space-y-3">
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                        <input
                          type="text"
                          value={lvlTitle}
                          onChange={(e) => setLvlTitle(e.target.value)}
                          className="rounded-xl border border-[#382D28]/20 bg-white px-3 py-2 text-sm"
                        />
                        <input
                          type="text"
                          value={lvlCefr}
                          onChange={(e) => setLvlCefr(e.target.value)}
                          className="rounded-xl border border-[#382D28]/20 bg-white px-3 py-2 text-sm"
                        />
                        <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#382D28]">
                          <input
                            type="checkbox"
                            checked={lvlActive}
                            onChange={(e) => setLvlActive(e.target.checked)}
                          />
                          <span>Active on Platform</span>
                        </label>
                      </div>
                      <textarea
                        rows={2}
                        value={lvlDesc}
                        onChange={(e) => setLvlDesc(e.target.value)}
                        className="w-full rounded-xl border border-[#382D28]/20 bg-white px-3 py-2 text-sm"
                      />
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => handleSaveLevel(lvl.id)}
                          className="rounded-xl bg-[#382D28] px-4 py-2 text-xs font-semibold text-white"
                        >
                          Save Level
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingLevelId(null)}
                          className="rounded-xl border border-[#382D28]/20 bg-white px-4 py-2 text-xs"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div>
                        <p className="text-xs font-medium text-[#A94F39]">
                          {lvl.cefr} · {lvl.isActive ? 'Active' : 'Inactive'}
                        </p>
                        <h3 className="mt-1 font-serif text-lg font-semibold text-[#382D28]">
                          {lvl.title}
                        </h3>
                        <p className="mt-1 text-sm text-[#6B5B53]">{lvl.description}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingLevelId(lvl.id);
                          setLvlTitle(lvl.title);
                          setLvlCefr(lvl.cefr);
                          setLvlDesc(lvl.description);
                          setLvlActive(lvl.isActive);
                        }}
                        className="rounded-xl border border-[#382D28]/20 bg-white px-4 py-2 text-xs font-semibold text-[#382D28] hover:bg-[#F3E8D8]"
                      >
                        Edit Level
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {activeTab === 'reports' && (
        <section className="space-y-6">
          <div className="rounded-2xl border border-[#382D28]/10 bg-white p-6">
            <h2 className="font-serif text-xl font-semibold text-[#382D28]">
              Platform Reports & Analytics
            </h2>
            <p className="mt-1 text-sm text-[#6B5B53]">
              Live enrollment distribution and grading performance across proficiency tiers.
            </p>

            <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
              {(['beginner', 'intermediate', 'advanced'] as LevelId[]).map((lvl) => {
                const lvlStudents = students.filter((s) => s.learningLevel === lvl).length;
                const lvlEnrollments = enrollments.filter((e) => e.levelId === lvl).length;
                const lvlCourses = courses.filter((c) => c.levelId === lvl).length;
                return (
                  <div
                    key={lvl}
                    className="rounded-xl border border-[#382D28]/10 bg-[#FAF7F1] p-5"
                  >
                    <p className="font-serif text-lg font-semibold capitalize text-[#382D28]">
                      {lvl}
                    </p>
                    <dl className="mt-3 space-y-2 text-xs">
                      <div className="flex justify-between">
                        <dt className="text-[#6B5B53]">Students at level</dt>
                        <dd className="font-mono font-semibold text-[#382D28] tabular-nums">
                          {lvlStudents}
                        </dd>
                      </div>
                      <div className="flex justify-between">
                        <dt className="text-[#6B5B53]">Active enrollments</dt>
                        <dd className="font-mono font-semibold text-[#382D28] tabular-nums">
                          {lvlEnrollments}
                        </dd>
                      </div>
                      <div className="flex justify-between">
                        <dt className="text-[#6B5B53]">Courses available</dt>
                        <dd className="font-mono font-semibold text-[#382D28] tabular-nums">
                          {lvlCourses}
                        </dd>
                      </div>
                    </dl>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {activeTab === 'profile' && <ProfileSection profile={profile} />}
    </DashboardLayout>
  );
}
