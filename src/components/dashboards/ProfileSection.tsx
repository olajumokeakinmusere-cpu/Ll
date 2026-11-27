import { FormEvent, useState } from 'react';
import { CheckCircle2, KeyRound, Loader2, MailCheck } from 'lucide-react';
import { formatFirebaseAuthError, useAuth } from '../../context/AuthContext';
import { LevelId, UserAccount } from '../../types/learning';

interface ProfileSectionProps {
  profile: UserAccount;
}

export function ProfileSection({ profile }: ProfileSectionProps) {
  const {
    firebaseUser,
    updateUserProfile,
    sendPasswordReset,
    resendVerificationEmail,
    refreshVerificationStatus,
  } = useAuth();

  const [fullName, setFullName] = useState(profile.fullName);
  const [learningLevel, setLearningLevel] = useState<LevelId>(profile.learningLevel);
  const [bio, setBio] = useState(profile.bio || '');
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [resetSent, setResetSent] = useState(false);
  const [verifyMessage, setVerifyMessage] = useState<string | null>(null);
  const [isEmailVerified, setIsEmailVerified] = useState(
    firebaseUser?.emailVerified ?? false
  );

  const handleSaveProfile = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSaveMessage(null);
    setSaving(true);

    try {
      await updateUserProfile({ fullName, learningLevel, bio });
      setSaveMessage('Your profile changes have been saved.');
    } catch (err) {
      setError(formatFirebaseAuthError(err));
    } finally {
      setSaving(false);
    }
  };

  const handleSendPasswordReset = async () => {
    setError(null);
    try {
      await sendPasswordReset(profile.email);
      setResetSent(true);
    } catch (err) {
      setError(formatFirebaseAuthError(err));
    }
  };

  const handleResendVerification = async () => {
    setVerifyMessage(null);
    try {
      await resendVerificationEmail();
      setVerifyMessage('Verification email sent. Check your inbox and refresh status below.');
    } catch (err) {
      setVerifyMessage(formatFirebaseAuthError(err));
    }
  };

  const handleRefreshVerify = async () => {
    const verified = await refreshVerificationStatus();
    setIsEmailVerified(verified);
    setVerifyMessage(
      verified ? 'Email verified successfully.' : 'Email is not yet verified. Check your inbox.'
    );
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <section className="rounded-2xl border border-[#382D28]/10 bg-white p-6 sm:p-8 lg:col-span-7">
        <h2 className="font-serif text-xl font-semibold text-[#382D28]">
          Account & Profile Details
        </h2>
        <p className="mt-1 text-sm text-[#6B5B53]">
          Update your display name, learning preferences, and study biography.
        </p>

        <form onSubmit={handleSaveProfile} className="mt-6 flex flex-col gap-4">
          <div>
            <label htmlFor="profile-name" className="block text-xs font-semibold text-[#382D28]">
              Full Name
            </label>
            <input
              id="profile-name"
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-[#382D28]/20 bg-[#FAF7F1] px-3.5 py-2.5 text-sm text-[#382D28] focus:border-[#C66B50] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="profile-email" className="block text-xs font-semibold text-[#382D28]">
                Email Address
              </label>
              <input
                id="profile-email"
                type="email"
                value={profile.email}
                disabled
                className="mt-1.5 w-full rounded-xl border border-[#382D28]/10 bg-[#F3E8D8]/60 px-3.5 py-2.5 text-sm text-[#6B5B53]"
              />
            </div>

            <div>
              <label htmlFor="profile-role" className="block text-xs font-semibold text-[#382D28]">
                Assigned Role
              </label>
              <input
                id="profile-role"
                type="text"
                value={profile.role}
                disabled
                className="mt-1.5 w-full rounded-xl border border-[#382D28]/10 bg-[#F3E8D8]/60 px-3.5 py-2.5 text-sm font-medium text-[#382D28]"
              />
            </div>
          </div>

          {profile.role === 'STUDENT' && (
            <div>
              <label htmlFor="profile-level" className="block text-xs font-semibold text-[#382D28]">
                Selected Learning Level
              </label>
              <select
                id="profile-level"
                value={learningLevel}
                onChange={(e) => setLearningLevel(e.target.value as LevelId)}
                className="mt-1.5 w-full rounded-xl border border-[#382D28]/20 bg-[#FAF7F1] px-3.5 py-2.5 text-sm text-[#382D28] focus:border-[#C66B50] focus:bg-white focus:outline-none"
              >
                <option value="beginner">Beginner (CEFR A1 – A2)</option>
                <option value="intermediate">Intermediate (CEFR B1 – B2)</option>
                <option value="advanced">Advanced (CEFR C1 – C2)</option>
              </select>
            </div>
          )}

          <div>
            <label htmlFor="profile-bio" className="block text-xs font-semibold text-[#382D28]">
              Bio / Learning Goals
            </label>
            <textarea
              id="profile-bio"
              rows={3}
              maxLength={400}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Share your English learning objectives or academic focus..."
              className="mt-1.5 w-full rounded-xl border border-[#382D28]/20 bg-[#FAF7F1] px-3.5 py-2.5 text-sm text-[#382D28] focus:border-[#C66B50] focus:bg-white focus:outline-none"
            />
          </div>

          {error && (
            <p role="alert" className="rounded-xl bg-[#FEF3F2] px-4 py-2.5 text-xs text-[#912018]">
              {error}
            </p>
          )}
          {saveMessage && (
            <p className="flex items-center gap-2 rounded-xl bg-[#EDF7F0] px-4 py-2.5 text-xs font-medium text-[#1E4D2B]">
              <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{saveMessage}</span>
            </p>
          )}

          <div>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-xl bg-[#C66B50] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#A94F39] disabled:opacity-60 transition-colors"
            >
              {saving && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
              <span>Save Profile Changes</span>
            </button>
          </div>
        </form>
      </section>

      <aside className="flex flex-col gap-6 lg:col-span-5">
        {/* Password Security Card */}
        <div className="rounded-2xl border border-[#382D28]/10 bg-white p-6">
          <div className="flex items-center gap-2.5">
            <KeyRound className="h-5 w-5 text-[#C66B50]" aria-hidden="true" />
            <h3 className="font-serif text-lg font-semibold text-[#382D28]">
              Password & Security
            </h3>
          </div>
          <p className="mt-2 text-sm text-[#6B5B53]">
            Send a password reset link directly to <span className="font-medium text-[#382D28]">{profile.email}</span>.
          </p>
          {resetSent ? (
            <p className="mt-4 rounded-xl bg-[#EDF7F0] px-3.5 py-2.5 text-xs font-medium text-[#1E4D2B]">
              Password reset instructions sent to your email.
            </p>
          ) : (
            <button
              type="button"
              onClick={handleSendPasswordReset}
              className="mt-4 rounded-xl border border-[#382D28]/20 bg-[#FAF7F1] px-4 py-2.5 text-xs font-semibold text-[#382D28] hover:bg-[#F3E8D8] transition-colors"
            >
              Send Password Reset Email
            </button>
          )}
        </div>

        {/* Email Verification Status */}
        <div className="rounded-2xl border border-[#382D28]/10 bg-white p-6">
          <div className="flex items-center gap-2.5">
            <MailCheck className="h-5 w-5 text-[#C66B50]" aria-hidden="true" />
            <h3 className="font-serif text-lg font-semibold text-[#382D28]">
              Email Verification
            </h3>
          </div>
          <p className="mt-2 text-sm text-[#6B5B53]">
            Status:{' '}
            <span
              className={`font-semibold ${
                isEmailVerified ? 'text-[#1E4D2B]' : 'text-[#A94F39]'
              }`}
            >
              {isEmailVerified ? 'Verified' : 'Pending Verification'}
            </span>
          </p>

          {!isEmailVerified && (
            <div className="mt-4 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleResendVerification}
                className="rounded-xl bg-[#F3E8D8] px-3.5 py-2 text-xs font-semibold text-[#382D28] hover:bg-[#C66B50] hover:text-white transition-colors"
              >
                Resend Verification Email
              </button>
              <button
                type="button"
                onClick={handleRefreshVerify}
                className="rounded-xl border border-[#382D28]/15 px-3.5 py-2 text-xs font-semibold text-[#382D28] hover:bg-[#FAF7F1] transition-colors"
              >
                Refresh Status
              </button>
            </div>
          )}

          {verifyMessage && (
            <p className="mt-3 text-xs text-[#6B5B53]">{verifyMessage}</p>
          )}
        </div>
      </aside>
    </div>
  );
}
