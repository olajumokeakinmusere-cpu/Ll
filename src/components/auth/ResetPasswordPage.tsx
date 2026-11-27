import { FormEvent, useState } from 'react';
import { ArrowLeft, CheckCircle2, KeyRound, Loader2 } from 'lucide-react';
import { formatFirebaseAuthError, useAuth } from '../../context/AuthContext';
import { PageView } from '../../types/learning';

interface ResetPasswordPageProps {
  onNavigate: (view: PageView) => void;
}

export function ResetPasswordPage({ onNavigate }: ResetPasswordPageProps) {
  const { sendPasswordReset } = useAuth();

  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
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
            Reset Your Password
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[#6B5B53]">
            Enter the email address associated with your LinguaLearn account and we will send you
            a secure password reset link.
          </p>

          {sent ? (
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
