import { FormEvent, useState } from 'react';
import { ArrowLeft, Eye, EyeOff, Loader2, Shield } from 'lucide-react';
import { formatFirebaseAuthError, useAuth } from '../../context/AuthContext';
import { PageView, UserRole } from '../../types/learning';

interface SignInPageProps {
  onNavigate: (view: PageView) => void;
  onAuthRedirect: (role: UserRole) => void;
}

export function SignInPage({ onNavigate, onAuthRedirect }: SignInPageProps) {
  const { signInWithEmail, signInWithGoogle, sessionExpiredNotice, clearSessionNotice } =
    useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    clearSessionNotice();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!password) {
      setError('Please enter your password.');
      return;
    }

    setSubmitting(true);
    try {
      const account = await signInWithEmail(email, password, 'student');
      onAuthRedirect(account.role);
    } catch (err) {
      setError(formatFirebaseAuthError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleLogin = async () => {
    setError(null);
    clearSessionNotice();
    setSubmitting(true);
    try {
      const account = await signInWithGoogle('beginner', 'student');
      onAuthRedirect(account.role);
    } catch (err) {
      setError(formatFirebaseAuthError(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#FAF7F1] pt-24 pb-16 sm:pt-28">
      <div className="mx-auto max-w-md px-4 sm:px-6">
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="inline-flex items-center gap-2 text-sm font-medium text-[#6B5B53] hover:text-[#382D28] transition-colors"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to LinguaLearn</span>
        </button>

        <section className="mt-6 rounded-2xl border border-[#382D28]/10 bg-white p-6 sm:p-10 shadow-xs">
          <p className="text-xs font-medium text-[#A94F39]">Learner Portal</p>
          <h1 className="mt-1 font-display text-2xl font-semibold text-[#382D28] sm:text-3xl">
            Sign In to LinguaLearn
          </h1>
          <p className="mt-2 text-sm text-[#6B5B53]">
            Access your personal dashboard, lessons, and assessments.
          </p>

          {sessionExpiredNotice && (
            <p
              role="status"
              className="mt-4 rounded-xl border border-[#C66B50]/30 bg-[#F3E8D8] px-4 py-3 text-xs font-medium text-[#382D28]"
            >
              {sessionExpiredNotice}
            </p>
          )}

          <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-4" noValidate>
            <div>
              <label htmlFor="signin-email" className="block text-xs font-semibold text-[#382D28]">
                Email Address
              </label>
              <input
                id="signin-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="mt-1.5 w-full rounded-xl border border-[#382D28]/20 bg-[#FAF7F1] px-3.5 py-2.5 text-sm text-[#382D28] placeholder:text-[#6B5B53]/60 focus:border-[#C66B50] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <div className="flex items-center justify-between">
                <label
                  htmlFor="signin-password"
                  className="block text-xs font-semibold text-[#382D28]"
                >
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => onNavigate('reset-password')}
                  className="text-xs font-medium text-[#A94F39] hover:underline underline-offset-4"
                >
                  Forgot password?
                </button>
              </div>
              <div className="relative mt-1.5">
                <input
                  id="signin-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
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
              className="mt-1 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#C66B50] py-3 text-sm font-semibold text-white hover:bg-[#A94F39] disabled:opacity-60 transition-colors"
            >
              {submitting && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
              <span>Sign In</span>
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
            onClick={handleGoogleLogin}
            className="w-full rounded-xl border border-[#382D28]/20 bg-white py-2.5 text-sm font-semibold text-[#382D28] hover:bg-[#F3E8D8] disabled:opacity-60 transition-colors"
          >
            Sign In with Google
          </button>

          <div className="mt-6 space-y-3 border-t border-[#382D28]/10 pt-5 text-center text-sm text-[#6B5B53]">
            <p>
              New to LinguaLearn?{' '}
              <button
                type="button"
                onClick={() => onNavigate('register')}
                className="font-semibold text-[#A94F39] hover:underline underline-offset-4"
              >
                Create an account
              </button>
            </p>
            <div className="rounded-xl bg-[#FAF7F1] px-4 py-3">
              <button
                type="button"
                onClick={() => onNavigate('staff-signin')}
                className="inline-flex items-center gap-2 text-xs font-semibold text-[#382D28] hover:text-[#A94F39] transition-colors"
              >
                <Shield className="h-4 w-4 text-[#C66B50]" aria-hidden="true" />
                <span>Instructor or Administrator? Sign in to the Staff Portal</span>
              </button>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
