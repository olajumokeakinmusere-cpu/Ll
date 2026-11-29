import { useEffect, useState } from 'react';
import { Loader2, ShieldAlert } from 'lucide-react';
import { AboutSection } from './components/AboutSection';
import { Footer } from './components/Footer';
import { HeroSection } from './components/HeroSection';
import { InfoModal } from './components/InfoModal';
import { LearningProcessSection } from './components/LearningProcessSection';
import { LevelsSection } from './components/LevelsSection';
import { LevelWorkspace } from './components/LevelWorkspace';
import { Navbar } from './components/Navbar';
import { PlacementModal } from './components/PlacementModal';
import { SchemaSetupModal } from './components/SchemaSetupModal';
import { WhyChooseSection } from './components/WhyChooseSection';
import { RegisterPage } from './components/auth/RegisterPage';
import { ResetPasswordPage } from './components/auth/ResetPasswordPage';
import { SignInPage } from './components/auth/SignInPage';
import { StaffSignInPage } from './components/auth/StaffSignInPage';
import { AdminDashboard } from './components/dashboards/AdminDashboard';
import { InstructorDashboard } from './components/dashboards/InstructorDashboard';
import { StudentDashboard } from './components/dashboards/StudentDashboard';
import { useAuth } from './context/AuthContext';
import { tryMarkPracticeLessonCompleted } from './lib/supabaseData';
import {
  InfoModalType,
  LevelId,
  PageView,
  ProgressState,
  UserRole,
} from './types/learning';

const PROGRESS_STORAGE_KEY = 'lingualearn_progress_v1';

const INITIAL_PROGRESS: ProgressState = {
  completedLessonIds: [],
  exerciseScores: {},
};

function getDashboardForRole(role: UserRole): PageView {
  if (role === 'ADMINISTRATOR') return 'admin-dashboard';
  if (role === 'INSTRUCTOR') return 'instructor-dashboard';
  return 'student-dashboard';
}

export default function App() {
  const {
    authUser,
    profile,
    authReady,
    schemaError,
    passwordRecoveryMode,
    refreshProfile,
    signOutUser,
  } = useAuth();

  const [activeView, setActiveView] = useState<PageView>('home');
  const [placementOpen, setPlacementOpen] = useState(false);
  const [infoModal, setInfoModal] = useState<InfoModalType>(null);
  const [schemaModalOpen, setSchemaModalOpen] = useState(() => {
    if (typeof window === 'undefined') return false;
    return new URLSearchParams(window.location.search).get('schema') === '1';
  });

  const [progress, setProgress] = useState<ProgressState>(() => {
    try {
      const saved = localStorage.getItem(PROGRESS_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as ProgressState) : INITIAL_PROGRESS;
    } catch {
      return INITIAL_PROGRESS;
    }
  });

  // Sync local progress display with Supabase profile completedLessonIds when signed in
  useEffect(() => {
    if (profile?.completedLessonIds?.length) {
      setProgress((prev) => ({
        ...prev,
        completedLessonIds: Array.from(
          new Set([...prev.completedLessonIds, ...profile.completedLessonIds])
        ),
      }));
    }
  }, [profile?.completedLessonIds]);

  useEffect(() => {
    try {
      localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Ignore storage errors
    }
  }, [progress]);

  // Redirect into password recovery view when arriving from a Supabase reset link
  useEffect(() => {
    if (passwordRecoveryMode && activeView !== 'reset-password') {
      setActiveView('reset-password');
    }
  }, [passwordRecoveryMode, activeView]);

  // Redirect signed-in user away from auth pages to their role dashboard
  useEffect(() => {
    if (!authReady || !profile || passwordRecoveryMode) return;
    if (
      activeView === 'signin' ||
      activeView === 'register' ||
      activeView === 'staff-signin' ||
      activeView === 'reset-password'
    ) {
      setActiveView(getDashboardForRole(profile.role));
    }
  }, [authReady, profile, activeView, passwordRecoveryMode]);

  const handleNavigate = (view: PageView) => {
    setActiveView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleExploreCourses = () => {
    if (activeView !== 'home') {
      setActiveView('home');
      setTimeout(() => {
        document.getElementById('levels')?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
    } else {
      document.getElementById('levels')?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleStartLearning = () => {
    if (profile) {
      handleNavigate(getDashboardForRole(profile.role));
    } else {
      setPlacementOpen(true);
    }
  };

  const handleAuthRedirect = (role: UserRole) => {
    handleNavigate(getDashboardForRole(role));
  };

  const handleOpenDashboard = () => {
    if (!profile) {
      handleNavigate('signin');
      return;
    }
    handleNavigate(getDashboardForRole(profile.role));
  };

  const handleSignOut = async () => {
    await signOutUser();
    handleNavigate('home');
  };

  const handleCompleteLesson = (lessonId: string, correct: number, total: number) => {
    setProgress((prev) => {
      const alreadyDone = prev.completedLessonIds.includes(lessonId);
      const prevBest = prev.exerciseScores[lessonId];
      const nextBest =
        !prevBest || correct >= prevBest.correct ? { correct, total } : prevBest;
      const updatedIds = alreadyDone
        ? prev.completedLessonIds
        : [...prev.completedLessonIds, lessonId];

      if (profile && profile.status === 'ACTIVE') {
        void tryMarkPracticeLessonCompleted(profile.uid, lessonId).then((synced) => {
          if (synced) {
            void refreshProfile();
          }
        });
      }

      return {
        completedLessonIds: updatedIds,
        exerciseScores: {
          ...prev.exerciseScores,
          [lessonId]: nextBest,
        },
      };
    });
  };

  const handleChooseLevelFromModal = (level: LevelId) => {
    handleNavigate(level);
  };

  const isDashboardView =
    activeView === 'student-dashboard' ||
    activeView === 'instructor-dashboard' ||
    activeView === 'admin-dashboard';

  const renderProtectedDashboard = () => {
    if (!authReady) {
      return (
        <main className="flex min-h-screen items-center justify-center bg-[#FAF7F1] pt-20">
          <div className="flex items-center gap-3 text-sm font-medium text-[#6B5B53]">
            <Loader2 className="h-5 w-5 animate-spin text-[#C66B50]" aria-hidden="true" />
            <span>Verifying your LinguaLearn session...</span>
          </div>
        </main>
      );
    }

    if (!profile) {
      if (authUser && schemaError) {
        return (
          <main className="flex min-h-screen items-center justify-center bg-[#FAF7F1] px-4 pt-24 pb-16">
            <div className="max-w-lg rounded-2xl border border-[#C66B50]/25 bg-white p-8 text-center shadow-xs">
              <ShieldAlert className="mx-auto h-10 w-10 text-[#A94F39]" aria-hidden="true" />
              <h1 className="mt-4 font-serif text-2xl font-semibold text-[#382D28]">
                Database Schema Setup Required
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-[#6B5B53]">{schemaError}</p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={() => setSchemaModalOpen(true)}
                  className="rounded-xl bg-[#382D28] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#382D28]/90"
                >
                  Copy / Download SQL Schema
                </button>
                <button
                  type="button"
                  onClick={() => void refreshProfile()}
                  className="rounded-xl bg-[#C66B50] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#A94F39]"
                >
                  Retry Connection
                </button>
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="rounded-xl border border-[#382D28]/20 bg-white px-5 py-2.5 text-sm font-semibold text-[#382D28] hover:bg-[#F3E8D8]"
                >
                  Sign Out
                </button>
              </div>
            </div>
          </main>
        );
      }

      return (
        <SignInPage onNavigate={handleNavigate} onAuthRedirect={handleAuthRedirect} />
      );
    }

    if (profile.status === 'SUSPENDED' || profile.status === 'DEACTIVATED') {
      return (
        <main className="flex min-h-screen items-center justify-center bg-[#FAF7F1] px-4 pt-24 pb-16">
          <div className="max-w-md rounded-2xl border border-[#B42318]/20 bg-white p-8 text-center shadow-xs">
            <ShieldAlert className="mx-auto h-10 w-10 text-[#B42318]" aria-hidden="true" />
            <h1 className="mt-4 font-serif text-2xl font-semibold text-[#382D28]">
              {profile.status === 'DEACTIVATED' ? 'Account Deactivated' : 'Account Suspended'}
            </h1>
            <p className="mt-2 text-sm text-[#6B5B53]">
              {profile.status === 'DEACTIVATED'
                ? 'This account has been deactivated while preserving historical learning records. Please contact LinguaLearn support for assistance.'
                : 'Your account has been suspended by an administrator. Please contact LinguaLearn support for assistance.'}
            </p>
            <button
              type="button"
              onClick={handleSignOut}
              className="mt-6 rounded-xl bg-[#382D28] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#382D28]/90"
            >
              Sign Out
            </button>
          </div>
        </main>
      );
    }

    // Strict RBAC Enforcement
    if (activeView === 'student-dashboard') {
      return (
        <StudentDashboard
          profile={profile}
          onOpenLevelPractice={(lvl) => handleNavigate(lvl)}
          onSignOut={handleSignOut}
        />
      );
    }

    if (activeView === 'instructor-dashboard') {
      if (profile.role !== 'INSTRUCTOR' && profile.role !== 'ADMINISTRATOR') {
        return (
          <main className="flex min-h-screen items-center justify-center bg-[#FAF7F1] px-4 pt-24 pb-16">
            <div className="max-w-md rounded-2xl border border-[#382D28]/15 bg-white p-8 text-center">
              <ShieldAlert className="mx-auto h-10 w-10 text-[#A94F39]" aria-hidden="true" />
              <h1 className="mt-4 font-serif text-2xl font-semibold text-[#382D28]">
                Instructor Access Required
              </h1>
              <p className="mt-2 text-sm text-[#6B5B53]">
                Your account has the <span className="font-semibold">{profile.role}</span> role and
                cannot access the Instructor Dashboard.
              </p>
              <button
                type="button"
                onClick={() => handleNavigate(getDashboardForRole(profile.role))}
                className="mt-6 rounded-xl bg-[#C66B50] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#A94F39]"
              >
                Go to My Dashboard
              </button>
            </div>
          </main>
        );
      }
      return <InstructorDashboard profile={profile} onSignOut={handleSignOut} />;
    }

    if (activeView === 'admin-dashboard') {
      if (profile.role !== 'ADMINISTRATOR') {
        return (
          <main className="flex min-h-screen items-center justify-center bg-[#FAF7F1] px-4 pt-24 pb-16">
            <div className="max-w-md rounded-2xl border border-[#382D28]/15 bg-white p-8 text-center">
              <ShieldAlert className="mx-auto h-10 w-10 text-[#A94F39]" aria-hidden="true" />
              <h1 className="mt-4 font-serif text-2xl font-semibold text-[#382D28]">
                Administrator Access Required
              </h1>
              <p className="mt-2 text-sm text-[#6B5B53]">
                Administrator privileges are required to view this console. Your current role is{' '}
                <span className="font-semibold">{profile.role}</span>.
              </p>
              <button
                type="button"
                onClick={() => handleNavigate(getDashboardForRole(profile.role))}
                className="mt-6 rounded-xl bg-[#C66B50] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#A94F39]"
              >
                Return to My Dashboard
              </button>
            </div>
          </main>
        );
      }
      return <AdminDashboard profile={profile} onSignOut={handleSignOut} />;
    }

    return null;
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#FAF7F1] text-[#382D28]">
      <Navbar
        activeView={activeView}
        onNavigate={handleNavigate}
        profile={profile}
        onOpenDashboard={handleOpenDashboard}
        onSignOut={handleSignOut}
      />

      <div className="flex-1">
        {activeView === 'home' && (
          <main>
            <HeroSection
              onStartLearning={handleStartLearning}
              onExploreCourses={handleExploreCourses}
            />
            <AboutSection />
            <LevelsSection onSelectLevel={handleNavigate} progress={progress} />
            <WhyChooseSection />
            <LearningProcessSection onStartLearning={handleStartLearning} />
          </main>
        )}

        {(activeView === 'beginner' ||
          activeView === 'intermediate' ||
          activeView === 'advanced') && (
          <LevelWorkspace
            levelId={activeView}
            onChangeLevel={handleNavigate}
            onBackHome={() => handleNavigate('home')}
            progress={progress}
            onCompleteLesson={handleCompleteLesson}
          />
        )}

        {activeView === 'signin' && (
          <SignInPage onNavigate={handleNavigate} onAuthRedirect={handleAuthRedirect} />
        )}

        {activeView === 'register' && (
          <RegisterPage onNavigate={handleNavigate} onAuthRedirect={handleAuthRedirect} />
        )}

        {activeView === 'reset-password' && (
          <ResetPasswordPage onNavigate={handleNavigate} />
        )}

        {activeView === 'staff-signin' && (
          <StaffSignInPage onNavigate={handleNavigate} onAuthRedirect={handleAuthRedirect} />
        )}

        {isDashboardView && renderProtectedDashboard()}
      </div>

      {!isDashboardView && (
        <Footer onNavigate={handleNavigate} onOpenInfo={setInfoModal} />
      )}

      <PlacementModal
        isOpen={placementOpen}
        onClose={() => setPlacementOpen(false)}
        onChooseLevel={handleChooseLevelFromModal}
      />

      <InfoModal infoType={infoModal} onClose={() => setInfoModal(null)} />

      <SchemaSetupModal isOpen={schemaModalOpen} onClose={() => setSchemaModalOpen(false)} />
    </div>
  );
}
