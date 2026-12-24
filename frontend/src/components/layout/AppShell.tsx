import { useState, type ReactNode } from 'react';
import {
  Activity,
  BarChart3,
  BookOpen,
  Database,
  FileSearch,
  Github,
  Layers,
  Library,
  Menu,
  Moon,
  Plus,
  ScanEye,
  ShieldCheck,
  SlidersHorizontal,
  Sun,
  User,
  X,
} from 'lucide-react';
import type { NavGroupKey, ResearchModuleDef, RoutePath } from '@/src/types/research';
import type { Theme } from '@/src/hooks/useTheme';
import { RESEARCH_MODULES } from '@/src/lib/data/platform';
import { DEVELOPER_PROFILE } from '@/src/lib/data/developer';
import { cn } from '@/src/lib/utils/cn';
import { ArogyaWordmark } from '@/src/components/shared/ArogyaLogo';

interface AppShellProps {
  currentRoute: RoutePath;
  onNavigate: (route: RoutePath) => void;
  theme: Theme;
  onToggleTheme: () => void;
  children: ReactNode;
}

const MODULE_ICONS: Record<ResearchModuleDef['iconKey'], typeof Activity> = {
  overview: Activity,
  workspace: Plus,
  image: ScanEye,
  numerical: SlidersHorizontal,
  ml: BarChart3,
  dataset: Database,
  explainability: ShieldCheck,
  methodology: Layers,
  biology: BookOpen,
  rag: FileSearch,
  resources: Library,
  developer: User,
};

type DomainTabKey = Exclude<NavGroupKey, 'developer'>;

const DOMAIN_TABS: { key: DomainTabKey; label: string; defaultRoute: RoutePath }[] = [
  { key: 'workspace', label: 'Workspace', defaultRoute: '/overview' },
  { key: 'research', label: 'Research', defaultRoute: '/research' },
  { key: 'knowledge', label: 'Knowledge', defaultRoute: '/biology' },
];

export function AppShell({
  currentRoute,
  onNavigate,
  theme,
  onToggleTheme,
  children,
}: AppShellProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const activeModule =
    RESEARCH_MODULES.find((m) => m.route === currentRoute) ?? RESEARCH_MODULES[0];
  const isDeveloperRoute = activeModule.navGroup === 'developer';
  const activeDomain: DomainTabKey = isDeveloperRoute
    ? 'workspace'
    : (activeModule.navGroup as DomainTabKey);

  const subModules = isDeveloperRoute
    ? []
    : RESEARCH_MODULES.filter((m) => m.navGroup === activeDomain);

  const handleLinkClick = (route: RoutePath) => {
    onNavigate(route);
    setMobileMenuOpen(false);
  };

  return (
    <div className="min-h-screen bg-[#F3F6FA] text-slate-900 dark:bg-[#050A12] dark:text-slate-100 flex flex-col">
      {/* Top Clinical Navigation Bar */}
      <header className="sticky top-0 z-40 border-b border-slate-200/90 dark:border-[#182740] bg-[#F3F6FA]/92 dark:bg-[#050A12]/92 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-[1380px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          {/* Left: Brand Wordmark */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-300/80 dark:border-[#233756] text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-[#0A1220]"
            >
              <Menu className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => handleLinkClick('/')}
              title="Return to AROGYA landing page"
              className="text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500/60 rounded-full"
            >
              <ArogyaWordmark size="sm" />
            </button>
          </div>

          {/* Center: Sleek Cylindrical Domain Tab Switcher (Workspace | Research | Knowledge) */}
          <nav
            aria-label="Primary domain tabs"
            className="hidden lg:inline-flex items-center rounded-full border border-slate-200/90 dark:border-[#182740] bg-white/80 dark:bg-[#0A1220] p-1 gap-1"
          >
            {DOMAIN_TABS.map((tab) => {
              const isSelected = !isDeveloperRoute && activeDomain === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => handleLinkClick(tab.defaultRoute)}
                  aria-current={isSelected ? 'true' : undefined}
                  className={cn(
                    'rounded-full px-5 py-1.5 text-xs font-semibold tracking-wide transition-all duration-150 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500/60',
                    isSelected
                      ? 'bg-gradient-to-r from-teal-700 to-cyan-700 text-white shadow-sm dark:from-teal-500 dark:to-sky-500 dark:text-slate-950'
                      : 'text-slate-600 hover:text-slate-950 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-slate-100 dark:hover:bg-[#101B2E]',
                  )}
                >
                  {tab.label}
                </button>
              );
            })}
          </nav>

          {/* Right: Separated Developer Link, New Analysis CTA, and Top-Right Theme Toggle */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => handleLinkClick('/developer')}
              aria-current={isDeveloperRoute ? 'page' : undefined}
              className={cn(
                'hidden sm:inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap',
                isDeveloperRoute
                  ? 'border-teal-600 bg-teal-50 text-teal-800 dark:border-teal-400 dark:bg-teal-500/15 dark:text-teal-300'
                  : 'border-slate-200 dark:border-[#182740] bg-white dark:bg-[#0A1220] text-slate-600 hover:text-slate-950 dark:text-slate-300 dark:hover:text-white',
              )}
            >
              <User className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Developer</span>
            </button>

            {currentRoute !== '/workspace' && (
              <button
                type="button"
                onClick={() => handleLinkClick('/workspace')}
                className="hidden md:inline-flex items-center gap-1.5 rounded-full bg-teal-700 px-4 py-1.5 text-xs font-semibold text-white hover:bg-teal-800 dark:bg-teal-400 dark:text-slate-950 dark:hover:bg-teal-300 transition-colors whitespace-nowrap"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>New Analysis</span>
              </button>
            )}

            {/* Theme toggle placed prominently at top right */}
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
              title={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
              className="inline-flex h-9 items-center gap-1.5 rounded-full border border-slate-200 dark:border-[#182740] bg-white dark:bg-[#0A1220] px-3 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-teal-500/60 transition-colors whitespace-nowrap"
            >
              {theme === 'dark' ? (
                <>
                  <Sun className="h-3.5 w-3.5 text-teal-400" aria-hidden="true" />
                  <span className="hidden xl:inline">Light</span>
                </>
              ) : (
                <>
                  <Moon className="h-3.5 w-3.5 text-sky-700" aria-hidden="true" />
                  <span className="hidden xl:inline">Dark</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Slim Secondary Cylindrical Module Tabs */}
        {!isDeveloperRoute && subModules.length > 0 && (
          <div className="hidden lg:block border-t border-slate-200/70 dark:border-[#142033]">
            <div className="mx-auto flex max-w-[1380px] items-center gap-1.5 px-4 sm:px-6 lg:px-8 py-2 overflow-x-auto">
              {subModules.map((mod) => {
                const Icon = MODULE_ICONS[mod.iconKey];
                const isActive = currentRoute === mod.route;
                return (
                  <button
                    key={mod.id}
                    type="button"
                    onClick={() => handleLinkClick(mod.route)}
                    aria-current={isActive ? 'page' : undefined}
                    className={cn(
                      'inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500/60',
                      isActive
                        ? 'border border-teal-600/40 bg-teal-600/10 text-teal-800 dark:border-teal-400/40 dark:bg-teal-500/12 dark:text-teal-300'
                        : 'border border-transparent text-slate-600 hover:bg-slate-200/60 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-[#101B2E] dark:hover:text-slate-100',
                    )}
                  >
                    <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{mod.title}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </header>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden flex"
          role="dialog"
          aria-modal="true"
          aria-label="Application navigation"
        >
          <div
            className="fixed inset-0 bg-slate-950/65"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative z-10 w-72 max-w-[85vw] h-full bg-white dark:bg-[#0A1220] border-r border-slate-200 dark:border-[#182740] shadow-2xl flex flex-col">
            <div className="flex h-16 items-center justify-between px-4 border-b border-slate-200 dark:border-[#182740]">
              <button type="button" onClick={() => handleLinkClick('/')}>
                <ArogyaWordmark size="sm" />
              </button>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close navigation menu"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#101B2E]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
              {DOMAIN_TABS.map((group) => {
                const items = RESEARCH_MODULES.filter((m) => m.navGroup === group.key);
                return (
                  <div key={group.key} className="space-y-1">
                    <p className="px-3 pb-1 text-[10px] font-semibold tracking-widest text-slate-500 dark:text-slate-400">
                      {group.label.toUpperCase()}
                    </p>
                    {items.map((mod) => {
                      const Icon = MODULE_ICONS[mod.iconKey];
                      const isActive = currentRoute === mod.route;
                      return (
                        <button
                          key={mod.id}
                          type="button"
                          onClick={() => handleLinkClick(mod.route)}
                          className={cn(
                            'flex w-full items-center gap-2.5 rounded-full px-3.5 py-2 text-left text-xs font-medium transition-colors',
                            isActive
                              ? 'bg-teal-600/12 text-teal-800 dark:bg-teal-500/15 dark:text-teal-300'
                              : 'text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-[#101B2E]',
                          )}
                        >
                          <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                          <span>{mod.title}</span>
                        </button>
                      );
                    })}
                  </div>
                );
              })}

              <div className="border-t border-slate-200 dark:border-[#182740] pt-4">
                <button
                  type="button"
                  onClick={() => handleLinkClick('/developer')}
                  className={cn(
                    'flex w-full items-center gap-2.5 rounded-full px-3.5 py-2 text-left text-xs font-medium transition-colors',
                    isDeveloperRoute
                      ? 'bg-teal-600/12 text-teal-800 dark:bg-teal-500/15 dark:text-teal-300'
                      : 'text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-[#101B2E]',
                  )}
                >
                  <User className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Meet the Developer</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <main className="flex-1 w-full px-4 sm:px-6 lg:px-8 py-6 lg:py-8">
        <div className="mx-auto w-full max-w-[1380px]">{children}</div>
      </main>

      {/* Clean Minimal Footer with Separate Developer Attribution */}
      <footer className="border-t border-slate-200/90 dark:border-[#182740] bg-white/70 dark:bg-[#070D18] px-4 sm:px-6 lg:px-8 py-4">
        <div className="mx-auto flex w-full max-w-[1380px] flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between text-[11px] text-slate-500 dark:text-slate-400">
          <p>
            AROGYA · Developed by{' '}
            <button
              type="button"
              onClick={() => onNavigate('/developer')}
              className="font-semibold text-teal-700 hover:underline dark:text-teal-400"
            >
              {DEVELOPER_PROFILE.name}
            </button>
            {' '}· Research workspace only
          </p>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <a
              href={DEVELOPER_PROFILE.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 hover:text-teal-700 dark:hover:text-teal-400 transition-colors whitespace-nowrap"
            >
              <Github className="h-3 w-3" aria-hidden="true" />
              <span>{DEVELOPER_PROFILE.githubHandle}</span>
            </a>
            <button
              type="button"
              onClick={() => onNavigate('/')}
              className="hover:text-teal-700 dark:hover:text-teal-400 transition-colors whitespace-nowrap"
            >
              Landing Page
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
