import { FormEvent, useState } from 'react';
import { ArrowLeft, Eye, EyeOff, Loader2, ShieldCheck } from 'lucide-react';
import { formatFirebaseAuthError, useAuth } from '../../context/AuthContext';
import { PageView, UserRole } from '../../types/learning';

interface StaffSignInPageProps {
  onNavigate: (view: PageView) => void;
  onAuthRedirect: (role: UserRole) => void;
}

export function StaffSignInPage({ onNavigate, onAuthRedirect }: StaffSignInPageProps) {
  const { signInWithEmail, signInWithGoogle } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter your staff email address.');
      return;
    }
    if (!password) {
      setError('Please enter your password.');
      return;
    }

    setSubmitting(true);
    try {
      const account = await signInWithEmail(email, password, 'staff');
      onAuthRedirect(account.role);
    } catch (err) {
      setError(formatFirebaseAuthError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleStaffSignIn = async () => {
    setError(null);
    setSubmitting(true);
    try {
      const account = await signInWithGoogle('beginner', 'staff');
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

        <section className="mt-6 rounded-2xl border border-[#382D28]/15 bg-white p-6 sm:p-10 shadow-xs">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#382D28] text-white">
              <ShieldCheck className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <p className="text-xs font-medium text-[#A94F39]">Staff Portal</p>
              <h1 className="font-display text-2xl font-semibold text-[#382D28]">
                Instructor & Admin Sign In
              </h1>
            </div>
          </div>

          <p className="mt-3 text-sm leading-relaxed text-[#6B5B53]">
            Authorized portal for LinguaLearn Instructors and Platform Administrators. Student
            accounts cannot access staff workspaces.
          </p>

          <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-4" noValidate>
            <div>
              <label htmlFor="staff-email" className="block text-xs font-semibold text-[#382D28]">
                Staff Email Address
              </label>
              <input
                id="staff-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="faculty@lingualearn.edu"
                className="mt-1.5 w-full rounded-xl border border-[#382D28]/20 bg-[#FAF7F1] px-3.5 py-2.5 text-sm text-[#382D28] placeholder:text-[#6B5B53]/60 focus:border-[#C66B50] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <div className="flex items-center justify-between">
                <label
                  htmlFor="staff-password"
                  className="block text-xs font-semibold text-[#382D28]"
                >
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => onNavigate('reset-password')}
                  className="text-xs font-medium text-[#A94F39] hover:underline underline-offset-4"
                >
                  Reset password
                </button>
              </div>
              <div className="relative mt-1.5">
                <input
                  id="staff-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your staff password"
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
              className="mt-1 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#382D28] py-3 text-sm font-semibold text-white hover:bg-[#382D28]/90 disabled:opacity-60 transition-colors"
            >
              {submitting && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
              <span>Sign In to Staff Workspace</span>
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
            onClick={handleGoogleStaffSignIn}
            className="w-full rounded-xl border border-[#382D28]/20 bg-white py-2.5 text-sm font-semibold text-[#382D28] hover:bg-[#F3E8D8] disabled:opacity-60 transition-colors"
          >
            Staff Sign In with Google
          </button>

          <div className="mt-6 border-t border-[#382D28]/10 pt-5 text-center text-sm text-[#6B5B53]">
            Looking for student access?{' '}
            <button
              type="button"
              onClick={() => onNavigate('signin')}
              className="font-semibold text-[#A94F39] hover:underline underline-offset-4"
            >
              Student Sign In
            </button>
          </div>
        </section>
      </div>
    </main>
  );
}
