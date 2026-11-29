import { ReactNode, useEffect, useState } from 'react';
import { LucideIcon, LogOut, Menu, X } from 'lucide-react';
import { resolveProfileAvatarUrl } from '../../lib/supabaseAuth';
import { UserAccount } from '../../types/learning';

export interface SidebarNavItem<T extends string> {
  id: T;
  label: string;
  icon: LucideIcon;
}

interface DashboardLayoutProps<T extends string> {
  profile: UserAccount;
  roleTitle: string;
  items: SidebarNavItem<T>[];
  activeTab: T;
  onSelectTab: (tab: T) => void;
  onSignOut: () => void;
  headerAction?: ReactNode;
  children: ReactNode;
}

function getSidebarInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'LL';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function DashboardLayout<T extends string>({
  profile,
  roleTitle,
  items,
  activeTab,
  onSelectTab,
  onSignOut,
  headerAction,
  children,
}: DashboardLayoutProps<T>) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    void resolveProfileAvatarUrl(profile.avatarPath, profile.avatarUrl).then((url) => {
      if (active) setAvatarUrl(url);
    });
    return () => {
      active = false;
    };
  }, [profile.avatarPath, profile.avatarUrl]);

  const activeLabel = items.find((i) => i.id === activeTab)?.label ?? 'Dashboard';

  const renderSidebarContent = () => (
    <div className="flex h-full flex-col justify-between p-5">
      <div>
        <div className="flex items-center gap-3 border-b border-[#382D28]/10 pb-4">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#382D28]/15 bg-[#F3E8D8] font-serif text-sm font-semibold text-[#382D28]">
            {avatarUrl ? (
              <img src={avatarUrl} alt={profile.fullName} className="h-full w-full object-cover" />
            ) : (
              <span>{getSidebarInitials(profile.fullName)}</span>
            )}
          </div>
          <div className="min-w-0">
            <p className="text-xs font-medium text-[#A94F39]">{roleTitle}</p>
            <p className="mt-0.5 truncate font-serif text-base font-semibold text-[#382D28]">
              {profile.fullName}
            </p>
            <p className="truncate text-xs text-[#6B5B53]">{profile.email}</p>
          </div>
        </div>

        <nav aria-label={`${roleTitle} navigation`} className="mt-5 flex flex-col gap-1">
          {items.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelectTab(item.id);
                  setSidebarOpen(false);
                }}
                className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-left text-sm font-medium transition-colors duration-150 whitespace-nowrap ${
                  isActive
                    ? 'bg-[#C66B50] text-white'
                    : 'text-[#382D28]/85 hover:bg-[#F3E8D8] hover:text-[#382D28]'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      <div className="border-t border-[#382D28]/10 pt-4">
        <button
          type="button"
          onClick={onSignOut}
          className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-left text-sm font-medium text-[#912018] hover:bg-[#FEF3F2] transition-colors whitespace-nowrap"
        >
          <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#FAF7F1] pt-16 lg:pt-[72px]">
      <div className="mx-auto flex max-w-7xl">
        {/* Desktop Fixed-Width Sidebar */}
        <aside className="hidden lg:block w-64 shrink-0 border-r border-[#382D28]/10 bg-white min-h-[calc(100vh-72px)]">
          <div className="sticky top-[72px] h-[calc(100vh-72px)] overflow-y-auto">
            {renderSidebarContent()}
          </div>
        </aside>

        {/* Mobile Sidebar Drawer */}
        {sidebarOpen && (
          <div className="fixed inset-0 z-50 flex lg:hidden">
            <div
              className="fixed inset-0 bg-[#382D28]/40 backdrop-blur-xs"
              onClick={() => setSidebarOpen(false)}
            />
            <aside className="relative z-10 w-72 max-w-[85vw] bg-white shadow-xl">
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                aria-label="Close dashboard menu"
                className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-lg text-[#6B5B53] hover:bg-[#FAF7F1]"
              >
                <X className="h-5 w-5" />
              </button>
              {renderSidebarContent()}
            </aside>
          </div>
        )}

        {/* Main Workspace Viewport */}
        <main className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-10 lg:py-8">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-[#382D28]/10 pb-5">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                aria-label="Open dashboard menu"
                className="flex lg:hidden h-10 w-10 items-center justify-center rounded-xl border border-[#382D28]/15 bg-white text-[#382D28]"
              >
                <Menu className="h-5 w-5" />
              </button>
              <div>
                <p className="text-xs font-medium text-[#6B5B53]">
                  {roleTitle} / {activeLabel}
                </p>
                <h1 className="font-display text-2xl font-semibold text-[#382D28]">
                  {activeLabel}
                </h1>
              </div>
            </div>
            {headerAction && <div className="shrink-0">{headerAction}</div>}
          </div>

          {children}
        </main>
      </div>
    </div>
  );
}
