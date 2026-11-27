import { BookOpen } from 'lucide-react';
import { InfoModalType, PageView } from '../types/learning';

interface FooterProps {
  onNavigate: (view: PageView) => void;
  onOpenInfo: (info: InfoModalType) => void;
}

export function Footer({ onNavigate, onOpenInfo }: FooterProps) {
  return (
    <footer className="border-t border-[#382D28]/10 bg-[#382D28] text-[#FAF7F1]">
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          {/* Brand Column */}
          <div className="md:col-span-5">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="inline-flex items-center gap-2.5 text-left"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#C66B50] text-white">
                <BookOpen className="h-5 w-5" aria-hidden="true" />
              </span>
              <span className="font-serif text-xl font-semibold tracking-tight text-white">
                LinguaLearn
              </span>
            </button>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-[#F3E8D8]/80">
              An academic English learning platform helping students at Beginner, Intermediate,
              and Advanced levels build lasting fluency and confidence.
            </p>
          </div>

          {/* Learning Levels Links */}
          <div className="md:col-span-3">
            <h3 className="text-sm font-semibold text-white">Learning Levels</h3>
            <ul className="mt-4 flex flex-col gap-2.5 text-sm text-[#F3E8D8]/80">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('beginner')}
                  className="hover:text-white transition-colors"
                >
                  Beginner
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('intermediate')}
                  className="hover:text-white transition-colors"
                >
                  Intermediate
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('advanced')}
                  className="hover:text-white transition-colors"
                >
                  Advanced
                </button>
              </li>
            </ul>
          </div>

          {/* Platform, Policies & Staff Portal */}
          <div className="md:col-span-4">
            <h3 className="text-sm font-semibold text-white">Platform & Policies</h3>
            <ul className="mt-4 grid grid-cols-2 gap-x-6 gap-y-2.5 text-sm text-[#F3E8D8]/80">
              <li>
                <button
                  type="button"
                  onClick={() => onOpenInfo('about')}
                  className="hover:text-white transition-colors"
                >
                  About Us
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenInfo('contact')}
                  className="hover:text-white transition-colors"
                >
                  Contact
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenInfo('privacy')}
                  className="hover:text-white transition-colors"
                >
                  Privacy Policy
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenInfo('terms')}
                  className="hover:text-white transition-colors"
                >
                  Terms of Service
                </button>
              </li>
              <li className="col-span-2 pt-2 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => onNavigate('staff-signin')}
                  className="font-medium text-[#F3E8D8] hover:text-white underline underline-offset-4 transition-colors"
                >
                  Instructor & Administrator Sign In
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-6 text-xs text-[#F3E8D8]/70 sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} LinguaLearn. All rights reserved.</p>
          <p>Structured English Language Education · Beginner to Advanced</p>
        </div>
      </div>
    </footer>
  );
}
