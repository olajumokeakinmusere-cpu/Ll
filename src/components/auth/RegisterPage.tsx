import { FormEvent, useState } from 'react';
import { ArrowLeft, BookOpen, CheckCircle2, Eye, EyeOff, Loader2 } from 'lucide-react';
import { formatSupabaseAuthError, useAuth } from '../../context/AuthContext';
import { LevelId, PageView, UserRole } from '../../types/learning';

interface RegisterPageProps {
  onNavigate: (view: PageView) => void;
  onAuthRedirect: (role: UserRole) => void;
}

export function RegisterPage({ onNavigate, onAuthRedirect }: RegisterPageProps) {
  const { registerStudent, signInWithGoogle } = useAuth();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [learningLevel, setLearningLevel] = useState<LevelId>('beginner');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [confirmationPending, setConfirmationPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (fullName.trim().length < 2) {
      setError('Please enter your full name (at least 2 characters).');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match. Please re-enter carefully.');
      return;
    }

    setSubmitting(true);
    try {
      const result = await registerStudent({
        fullName,
        email,
        password,
        learningLevel,
      });
      if (result.requiresEmailConfirmation || !result.account) {
        setConfirmationPending(true);
      } else {
        onAuthRedirect(result.account.role);
      }
    } catch (err) {
      setError(formatSupabaseAuthError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleSignUp = async () => {
    setError(null);
    setSubmitting(true);
    try {
      await signInWithGoogle(learningLevel, 'student');
    } catch (err) {
      setError(formatSupabaseAuthError(err));
      setSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#FAF7F1] pt-24 pb-16 sm:pt-28">
      <div className="mx-auto max-w-lg px-4 sm:px-6">
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="inline-flex items-center gap-2 text-sm font-medium text-[#6B5B53] hover:text-[#382D28] transition-colors"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to LinguaLearn</span>
        </button>

        <section className="mt-6 rounded-2xl border border-[#382D28]/10 bg-white p-6 sm:p-10 shadow-xs">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F3E8D8] text-[#A94F39]">
              <BookOpen className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <p className="text-xs font-medium text-[#A94F39]">Student Registration</p>
              <h1 className="font-display text-2xl font-semibold text-[#382D28] sm:text-3xl">
                Create Your Account
              </h1>
            </div>
          </div>

          <p className="mt-3 text-sm leading-relaxed text-[#6B5B53]">
            Join LinguaLearn to enrol in structured English courses, complete graded assessments,
            and monitor your progress.
          </p>

          {confirmationPending ? (
            <div className="mt-6 rounded-xl border border-[#2E6F40]/20 bg-[#EDF7F0] p-5 text-[#1E4D2B]">
              <div className="flex items-center gap-2 font-semibold text-sm">
                <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden="true" />
                <span>Account created — confirm your email</span>
              </div>
              <p className="mt-2 text-xs leading-relaxed">
                We have sent a verification link to <span className="font-semibold">{email}</span>.
                Please confirm your email address, then return here to sign in to your Student
                dashboard.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('signin')}
                className="mt-4 rounded-xl bg-[#382D28] px-4 py-2 text-xs font-semibold text-white hover:bg-[#382D28]/90"
              >
                Go to Sign In
              </button>
            </div>
          ) : (
            <>
              <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-4" noValidate>
                <div>
                  <label htmlFor="reg-name" className="block text-xs font-semibold text-[#382D28]">
                    Full Name
                  </label>
                  <input
                    id="reg-name"
                    type="text"
                    autoComplete="name"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Amara Okafor"
                    className="mt-1.5 w-full rounded-xl border border-[#382D28]/20 bg-[#FAF7F1] px-3.5 py-2.5 text-sm text-[#382D28] placeholder:text-[#6B5B53]/60 focus:border-[#C66B50] focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="reg-email" className="block text-xs font-semibold text-[#382D28]">
                    Email Address
                  </label>
                  <input
                    id="reg-email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="mt-1.5 w-full rounded-xl border border-[#382D28]/20 bg-[#FAF7F1] px-3.5 py-2.5 text-sm text-[#382D28] placeholder:text-[#6B5B53]/60 focus:border-[#C66B50] focus:bg-white focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="reg-password" className="block text-xs font-semibold text-[#382D28]">
                      Password
                    </label>
                    <div className="relative mt-1.5">
                      <input
                        id="reg-password"
                        type={showPassword ? 'text' : 'password'}
                        autoComplete="new-password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Min. 6 characters"
                        className="w-full rounded-xl border border-[#382D28]/20 bg-[#FAF7F1] py-2.5 pl-3.5 pr-10 text-sm text-[#382D28] focus:border-[#C66B50] focus:bg-white focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((p) => !p)}
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#6B5B53] hover:text-[#382D28]"
                      >
                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="reg-confirm-password"
                      className="block text-xs font-semibold text-[#382D28]"
                    >
                      Confirm Password
                    </label>
                    <input
                      id="reg-confirm-password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="new-password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Re-enter password"
                      className="mt-1.5 w-full rounded-xl border border-[#382D28]/20 bg-[#FAF7F1] px-3.5 py-2.5 text-sm text-[#382D28] focus:border-[#C66B50] focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="reg-level" className="block text-xs font-semibold text-[#382D28]">
                    Learning Level Selection
                  </label>
                  <select
                    id="reg-level"
                    value={learningLevel}
                    onChange={(e) => setLearningLevel(e.target.value as LevelId)}
                    className="mt-1.5 w-full rounded-xl border border-[#382D28]/20 bg-[#FAF7F1] px-3.5 py-2.5 text-sm text-[#382D28] focus:border-[#C66B50] focus:bg-white focus:outline-none"
                  >
                    <option value="beginner">Beginner (CEFR A1 – A2)</option>
                    <option value="intermediate">Intermediate (CEFR B1 – B2)</option>
                    <option value="advanced">Advanced (CEFR C1 – C2)</option>
                  </select>
                </div>

                {error && (
                  <p
                    role="alert"
                    className="rounded-xl border border-[#B42318]/20 bg-[#FEF3F2] px-4 py-3 text-xs leading-relaxed text-[#912018]"
                  >
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#C66B50] py-3 text-sm font-semibold text-white hover:bg-[#A94F39] disabled:opacity-60 transition-colors"
                >
                  {submitting && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
                  <span>Create Student Account</span>
                </button>
              </form>

              <div className="my-5 flex items-center gap-3 text-xs text-[#6B5B53]">
                <span className="h-px flex-1 bg-[#382D28]/10" />
                <span>or</span>
                <span className="h-px flex-1 bg-[#382D28]/10" />
              </div>

              <button
                type="button"
                disabled={submitting}
                onClick={handleGoogleSignUp}
                className="w-full rounded-xl border border-[#382D28]/20 bg-white py-2.5 text-sm font-semibold text-[#382D28] hover:bg-[#F3E8D8] disabled:opacity-60 transition-colors"
              >
                Continue with Google
              </button>
            </>
          )}

          <div className="mt-6 border-t border-[#382D28]/10 pt-5 text-center text-sm text-[#6B5B53]">
            Already have an account?{' '}
            <button
              type="button"
              onClick={() => onNavigate('signin')}
              className="font-semibold text-[#A94F39] hover:underline underline-offset-4"
            >
              Sign In
            </button>
          </div>
        </section>
      </div>
    </main>
  );
}
