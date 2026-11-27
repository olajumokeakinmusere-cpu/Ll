import { useState } from 'react';
import { BookOpen, LayoutDashboard, Menu, X } from 'lucide-react';
import { PageView, UserAccount } from '../types/learning';

interface NavbarProps {
  activeView: PageView;
  onNavigate: (view: PageView) => void;
  profile: UserAccount | null;
  onOpenDashboard: () => void;
  onSignOut: () => void;
}

const NAV_ITEMS: { id: PageView; label: string }[] = [
  { id: 'home', label: 'Home' },
  { id: 'beginner', label: 'Beginner' },
  { id: 'intermediate', label: 'Intermediate' },
  { id: 'advanced', label: 'Advanced' },
];

export function Navbar({
  activeView,
  onNavigate,
  profile,
  onOpenDashboard,
  onSignOut,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNavClick = (view: PageView) => {
    onNavigate(view);
    setMobileOpen(false);
  };

  return (
    <header className="fixed inset-x-0 top-0 z-40 border-b border-[#382D28]/10 bg-[#FAF7F1]/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-4 sm:px-6 lg:h-[72px] lg:px-8">
        {/* Left: Logo & Website Name */}
        <button
          type="button"
          onClick={() => handleNavClick('home')}
          className="flex items-center gap-2.5 text-left whitespace-nowrap shrink-0 rounded-lg py-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C66B50]"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#C66B50] text-white shadow-xs">
            <BookOpen className="h-5 w-5" aria-hidden="true" />
          </span>
          <span className="font-serif text-xl font-semibold tracking-tight text-[#382D28]">
            LinguaLearn
          </span>
        </button>

        {/* Center: Primary Navigation Links */}
        <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-7">
          {NAV_ITEMS.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className={`relative py-2 text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C66B50] ${
                  isActive ? 'text-[#A94F39]' : 'text-[#382D28]/80 hover:text-[#382D28]'
                }`}
              >
                {item.label}
                <span
                  aria-hidden="true"
                  className={`absolute inset-x-0 bottom-0 h-0.5 rounded-full bg-[#C66B50] transition-transform duration-200 origin-left ${
                    isActive ? 'scale-x-100' : 'scale-x-0'
                  }`}
                />
              </button>
            );
          })}
        </nav>

        {/* Right: Auth / Dashboard Actions */}
        <div className="hidden md:flex items-center gap-4 shrink-0">
          {profile ? (
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={onOpenDashboard}
                className="inline-flex items-center gap-2 rounded-lg bg-[#C66B50] px-4 py-2 text-sm font-semibold text-white hover:bg-[#A94F39] transition-colors whitespace-nowrap shrink-0"
              >
                <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
                <span className="max-w-[140px] truncate">{profile.fullName}</span>
              </button>
              <button
                type="button"
                onClick={onSignOut}
                className="rounded-lg border border-[#382D28]/20 bg-white px-3.5 py-2 text-sm font-medium text-[#382D28] hover:bg-[#F3E8D8] transition-colors whitespace-nowrap shrink-0"
              >
                Sign Out
              </button>
            </div>
          ) : (
            <>
              <button
                type="button"
                onClick={() => handleNavClick('signin')}
                className="px-2 py-2 text-sm font-medium text-[#382D28] hover:text-[#A94F39] transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C66B50]"
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => handleNavClick('register')}
                className="rounded-lg bg-[#C66B50] px-5 py-2.5 text-sm font-semibold text-white shadow-xs hover:bg-[#A94F39] transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#382D28]"
              >
                Get Started
              </button>
            </>
          )}
        </div>

        {/* Mobile Menu Trigger */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          className="flex md:hidden h-11 w-11 items-center justify-center rounded-lg border border-[#382D28]/15 bg-white text-[#382D28] hover:bg-[#F3E8D8] transition-colors"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-[#382D28]/10 bg-[#FAF7F1] px-4 pb-5 pt-3 shadow-md">
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => {
              const isActive = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item.id)}
                  className={`flex h-11 items-center justify-between rounded-lg px-3 text-left text-base font-medium transition-colors ${
                    isActive
                      ? 'bg-[#F3E8D8] text-[#A94F39]'
                      : 'text-[#382D28] hover:bg-[#F3E8D8]/60'
                  }`}
                >
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="mt-4 flex flex-col gap-2.5 border-t border-[#382D28]/10 pt-4">
            {profile ? (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    onOpenDashboard();
                  }}
                  className="h-11 rounded-lg bg-[#C66B50] px-4 text-sm font-semibold text-white hover:bg-[#A94F39]"
                >
                  Open Dashboard ({profile.fullName})
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    onSignOut();
                  }}
                  className="h-11 rounded-lg border border-[#382D28]/20 bg-white px-4 text-sm font-medium text-[#382D28]"
                >
                  Sign Out
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => handleNavClick('signin')}
                  className="h-11 rounded-lg border border-[#382D28]/20 bg-white px-4 text-sm font-medium text-[#382D28] hover:bg-[#F3E8D8]"
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => handleNavClick('register')}
                  className="h-11 rounded-lg bg-[#C66B50] px-4 text-sm font-semibold text-white hover:bg-[#A94F39]"
                >
                  Get Started
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
