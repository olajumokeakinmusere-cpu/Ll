import { FormEvent, useState } from 'react';
import { CheckCircle2, X } from 'lucide-react';
import { InfoModalType } from '../types/learning';

interface InfoModalProps {
  infoType: InfoModalType;
  onClose: () => void;
}

export function InfoModal({ infoType, onClose }: InfoModalProps) {
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactMessage, setContactMessage] = useState('');
  const [contactError, setContactError] = useState<string | null>(null);
  const [contactSent, setContactSent] = useState(false);

  if (!infoType) return null;

  const handleContactSubmit = (event: FormEvent) => {
    event.preventDefault();
    setContactError(null);

    if (contactName.trim().length < 2) {
      setContactError('Please enter your name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactEmail.trim())) {
      setContactError('Please enter a valid email address.');
      return;
    }
    if (contactMessage.trim().length < 10) {
      setContactError('Please include a brief message (at least 10 characters).');
      return;
    }

    setContactSent(true);
  };

  const titles: Record<Exclude<InfoModalType, null>, string> = {
    about: 'About LinguaLearn',
    contact: 'Contact LinguaLearn',
    privacy: 'Privacy Policy',
    terms: 'Terms of Service',
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="info-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#382D28]/50 p-4 backdrop-blur-xs"
    >
      <div className="relative max-h-[88vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-[#382D28]/10 bg-white p-6 sm:p-8 shadow-xl">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close dialog"
          className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-lg text-[#6B5B53] hover:bg-[#FAF7F1] hover:text-[#382D28]"
        >
          <X className="h-5 w-5" />
        </button>

        <h2
          id="info-modal-title"
          className="font-serif text-2xl font-semibold text-[#382D28]"
        >
          {titles[infoType]}
        </h2>

        {infoType === 'about' && (
          <div className="mt-4 space-y-4 text-sm leading-relaxed text-[#6B5B53]">
            <p>
              LinguaLearn is an English language learning platform created to make structured,
              academic-quality instruction welcoming and accessible to learners worldwide.
            </p>
            <p>
              Our curriculum spans three progressive levels—Beginner (A1–A2), Intermediate
              (B1–B2), and Advanced (C1–C2)—combining concise grammar explanations, real-world
              context, spoken pronunciation examples, and interactive self-checks.
            </p>
          </div>
        )}

        {infoType === 'contact' && (
          <div className="mt-4">
            {contactSent ? (
              <div className="rounded-xl border border-[#2E6F40]/20 bg-[#EDF7F0] p-5 text-[#1E4D2B]">
                <div className="flex items-center gap-2 font-semibold">
                  <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
                  <span>Message received</span>
                </div>
                <p className="mt-2 text-sm">
                  Thank you, {contactName}. Our academic support team will reply to {contactEmail} within one business day.
                </p>
              </div>
            ) : (
              <form onSubmit={handleContactSubmit} className="flex flex-col gap-4" noValidate>
                <p className="text-sm text-[#6B5B53]">
                  Have a question about course placement or curriculum access? Send us a note below.
                </p>
                <div>
                  <label htmlFor="contact-name" className="block text-xs font-semibold text-[#382D28]">
                    Name
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    placeholder="Your name"
                    className="mt-1.5 w-full rounded-xl border border-[#382D28]/20 bg-[#FAF7F1] px-3.5 py-2.5 text-sm text-[#382D28] focus:border-[#C66B50] focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="contact-email" className="block text-xs font-semibold text-[#382D28]">
                    Email
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    value={contactEmail}
                    onChange={(e) => setContactEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="mt-1.5 w-full rounded-xl border border-[#382D28]/20 bg-[#FAF7F1] px-3.5 py-2.5 text-sm text-[#382D28] focus:border-[#C66B50] focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="contact-message" className="block text-xs font-semibold text-[#382D28]">
                    Message
                  </label>
                  <textarea
                    id="contact-message"
                    rows={3}
                    value={contactMessage}
                    onChange={(e) => setContactMessage(e.target.value)}
                    placeholder="How can we help with your English studies?"
                    className="mt-1.5 w-full rounded-xl border border-[#382D28]/20 bg-[#FAF7F1] px-3.5 py-2.5 text-sm text-[#382D28] focus:border-[#C66B50] focus:bg-white focus:outline-none"
                  />
                </div>
                {contactError && (
                  <p role="alert" className="rounded-lg bg-[#FEF3F2] px-3 py-2 text-xs font-medium text-[#912018]">
                    {contactError}
                  </p>
                )}
                <button
                  type="submit"
                  className="rounded-xl bg-[#C66B50] py-3 text-sm font-semibold text-white hover:bg-[#A94F39] transition-colors"
                >
                  Send Message
                </button>
              </form>
            )}
          </div>
        )}

        {infoType === 'privacy' && (
          <div className="mt-4 space-y-3 text-sm leading-relaxed text-[#6B5B53]">
            <p>
              LinguaLearn respects your privacy. Learner profile details and lesson completion
              records entered in this session are stored locally in your browser to preserve your
              study progress.
            </p>
            <p>
              We do not sell personal learning records or share student progress data with third-party
              advertisers.
            </p>
          </div>
        )}

        {infoType === 'terms' && (
          <div className="mt-4 space-y-3 text-sm leading-relaxed text-[#6B5B53]">
            <p>
              All LinguaLearn lessons, grammar frameworks, and practice exercises are provided for
              personal and educational English study.
            </p>
            <p>
              Learners agree to use the platform respectfully and refrain from redistributing course
              materials commercially without written permission.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
