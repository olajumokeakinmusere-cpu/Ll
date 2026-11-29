import { FormEvent, useState } from 'react';
import { ArrowLeft, CheckCircle2, Eye, EyeOff, KeyRound, Loader2 } from 'lucide-react';
import { formatSupabaseAuthError, useAuth } from '../../context/AuthContext';
import { PageView } from '../../types/learning';

interface ResetPasswordPageProps {
  onNavigate: (view: PageView) => void;
}

export function ResetPasswordPage({ onNavigate }: ResetPasswordPageProps) {
  const {
    sendPasswordReset,
    passwordRecoveryMode,
    completePasswordRecovery,
    profile,
  } = useAuth();

  const [email, setEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const [passwordUpdated, setPasswordUpdated] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }

    setSubmitting(true);
    try {
      await sendPasswordReset(email);
      setSent(true);
    } catch (err) {
      setError(formatSupabaseAuthError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdatePassword = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (newPassword.length < 6) {
      setError('New password must be at least 6 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match. Please re-enter carefully.');
      return;
    }

    setSubmitting(true);
    try {
      await completePasswordRecovery(newPassword);
      setPasswordUpdated(true);
    } catch (err) {
      setError(formatSupabaseAuthError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const getPostResetDestination = (): PageView => {
    if (!profile) return 'signin';
    if (profile.role === 'ADMINISTRATOR') return 'admin-dashboard';
    if (profile.role === 'INSTRUCTOR') return 'instructor-dashboard';
    return 'student-dashboard';
  };

  return (
    <main className="min-h-screen bg-[#FAF7F1] pt-24 pb-16 sm:pt-28">
      <div className="mx-auto max-w-md px-4 sm:px-6">
        <button
          type="button"
          onClick={() => onNavigate('signin')}
          className="inline-flex items-center gap-2 text-sm font-medium text-[#6B5B53] hover:text-[#382D28] transition-colors"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to Sign In</span>
        </button>

        <section className="mt-6 rounded-2xl border border-[#382D28]/10 bg-white p-6 sm:p-10 shadow-xs">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#F3E8D8] text-[#A94F39]">
            <KeyRound className="h-5 w-5" aria-hidden="true" />
          </div>

          <h1 className="mt-4 font-display text-2xl font-semibold text-[#382D28]">
            {passwordRecoveryMode ? 'Choose a New Password' : 'Reset Your Password'}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[#6B5B53]">
            {passwordRecoveryMode
              ? 'Enter your new LinguaLearn password below to complete account recovery.'
              : 'Enter the email address associated with your LinguaLearn account and we will send you a secure password reset link.'}
          </p>

          {passwordUpdated ? (
            <div className="mt-6 rounded-xl border border-[#2E6F40]/20 bg-[#EDF7F0] p-5 text-[#1E4D2B]">
              <div className="flex items-center gap-2 font-semibold text-sm">
                <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden="true" />
                <span>Password updated</span>
              </div>
              <p className="mt-2 text-xs leading-relaxed">
                Your new password is active. You can now continue to your LinguaLearn workspace.
              </p>
              <button
                type="button"
                onClick={() => onNavigate(getPostResetDestination())}
                className="mt-4 rounded-xl bg-[#382D28] px-4 py-2 text-xs font-semibold text-white hover:bg-[#382D28]/90"
              >
                {profile ? 'Open Dashboard' : 'Return to Sign In'}
              </button>
            </div>
          ) : passwordRecoveryMode ? (
            <form onSubmit={handleUpdatePassword} className="mt-6 flex flex-col gap-4" noValidate>
              <div>
                <label htmlFor="new-password" className="block text-xs font-semibold text-[#382D28]">
                  New Password
                </label>
                <div className="relative mt-1.5">
                  <input
                    id="new-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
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
                  htmlFor="confirm-new-password"
                  className="block text-xs font-semibold text-[#382D28]"
                >
                  Confirm New Password
                </label>
                <input
                  id="confirm-new-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter new password"
                  className="mt-1.5 w-full rounded-xl border border-[#382D28]/20 bg-[#FAF7F1] px-3.5 py-2.5 text-sm text-[#382D28] focus:border-[#C66B50] focus:bg-white focus:outline-none"
                />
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
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#C66B50] py-3 text-sm font-semibold text-white hover:bg-[#A94F39] disabled:opacity-60 transition-colors"
              >
                {submitting && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
                <span>Update Password</span>
              </button>
            </form>
          ) : sent ? (
            <div className="mt-6 rounded-xl border border-[#2E6F40]/20 bg-[#EDF7F0] p-5 text-[#1E4D2B]">
              <div className="flex items-center gap-2 font-semibold text-sm">
                <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden="true" />
                <span>Password reset email sent</span>
              </div>
              <p className="mt-2 text-xs leading-relaxed">
                Check the inbox for <span className="font-semibold">{email}</span> and follow the
                link to choose a new password.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('signin')}
                className="mt-4 rounded-xl bg-[#382D28] px-4 py-2 text-xs font-semibold text-white hover:bg-[#382D28]/90"
              >
                Return to Sign In
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-4" noValidate>
              <div>
                <label htmlFor="reset-email" className="block text-xs font-semibold text-[#382D28]">
                  Account Email Address
                </label>
                <input
                  id="reset-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="mt-1.5 w-full rounded-xl border border-[#382D28]/20 bg-[#FAF7F1] px-3.5 py-2.5 text-sm text-[#382D28] placeholder:text-[#6B5B53]/60 focus:border-[#C66B50] focus:bg-white focus:outline-none"
                />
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
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#C66B50] py-3 text-sm font-semibold text-white hover:bg-[#A94F39] disabled:opacity-60 transition-colors"
              >
                {submitting && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
                <span>Send Reset Link</span>
              </button>
            </form>
          )}
        </section>
      </div>
    </main>
  );
}
