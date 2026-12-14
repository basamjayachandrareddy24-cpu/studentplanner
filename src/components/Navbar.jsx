import { useState } from 'react';
import {
  Compass,
  Flame,
  Globe,
  Layers,
  Menu,
  Moon,
  ShieldCheck,
  Sparkles,
  Sun,
  Trash2,
  UserCheck,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SUPPORTED_LANGUAGES } from '../i18n/translations';

export default function Navbar({ currentView, onNavigate, onOpenPrivacy, onOpenAuth }) {
  const {
    resolvedTheme,
    toggleTheme,
    language,
    setLanguage,
    t,
    gamification,
    savedRoadmaps,
    activeRoadmap,
    setActiveRoadmapId,
    deleteSavedRoadmap,
    userProfileAccount,
  } = useApp();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [savedOpen, setSavedOpen] = useState(false);

  const navItems = [
    { id: 'landing', label: t.navHome },
    { id: 'wizard', label: t.navWizard },
    ...(savedRoadmaps.length > 0 ? [{ id: 'dashboard', label: t.navDashboard }] : []),
  ];

  return (
    <header className="no-print surface-header sticky top-0 z-40">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        {/* Brand */}
        <button
          type="button"
          onClick={() => onNavigate('landing')}
          className="flex items-center gap-2.5 rounded-xl px-2 py-1 text-left transition hover:opacity-90"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--accent-primary)] text-white shadow-sm">
            <Compass className="h-5 w-5" />
          </span>
          <span>
            <span className="font-display block text-lg font-semibold leading-tight tracking-tight">
              {t.brand}
            </span>
            <span className="block text-[11px] font-medium text-[var(--text-secondary)]">
              Career Roadmap Studio
            </span>
          </span>
        </button>

        {/* Desktop Nav */}
        <nav aria-label="Primary navigation" className="hidden items-center gap-1 md:flex">
          {navItems.map((item) => {
            const active = currentView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`rounded-xl px-3.5 py-2 text-sm font-medium transition ${
                  active
                    ? 'bg-[var(--bg-subtle-hover)] text-[var(--accent-cyan)]'
                    : 'text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Right Controls */}
        <div className="flex items-center gap-2">
          {/* Streak + XP pill */}
          <div
            className="hidden items-center gap-2 rounded-full border border-[var(--border-glass)] bg-[var(--bg-subtle)] px-3 py-1.5 text-xs font-medium sm:flex"
            title="Daily streak and Career XP"
          >
            <Flame className="h-3.5 w-3.5 text-amber-500" />
            <span className="font-mono-num">{gamification.streak}d</span>
            <span className="text-[var(--border-strong)]">|</span>
            <Sparkles className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
            <span className="font-mono-num">{gamification.xp} XP</span>
          </div>

          {/* Saved Roadmaps Switcher */}
          {savedRoadmaps.length > 0 && (
            <div className="relative">
              <button
                type="button"
                onClick={() => setSavedOpen((v) => !v)}
                className="flex items-center gap-1.5 rounded-xl border border-[var(--border-glass)] bg-[var(--bg-subtle)] px-2.5 py-1.5 text-xs font-medium transition hover:bg-[var(--bg-subtle-hover)]"
                aria-expanded={savedOpen}
              >
                <Layers className="h-3.5 w-3.5 text-[var(--accent-violet)]" />
                <span className="hidden sm:inline">Saved ({savedRoadmaps.length})</span>
              </button>

              {savedOpen && (
                <div className="glass-panel-strong absolute right-0 mt-2 w-72 rounded-2xl p-2 shadow-2xl">
                  <p className="px-2 py-1 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                    Your Saved Roadmaps
                  </p>
                  <div className="max-h-64 space-y-1 overflow-y-auto">
                    {savedRoadmaps.map((rm) => {
                      const isActive = activeRoadmap?.id === rm.id;
                      return (
                        <div
                          key={rm.id}
                          className={`flex items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-xs ${
                            isActive
                              ? 'bg-[var(--bg-subtle-hover)] text-[var(--accent-cyan)]'
                              : 'hover:bg-[var(--bg-subtle)]'
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => {
                              setActiveRoadmapId(rm.id);
                              setSavedOpen(false);
                              onNavigate('dashboard');
                            }}
                            className="min-w-0 flex-1 text-left"
                          >
                            <div className="truncate font-semibold">
                              {rm.data?.meta?.targetRole || 'Career Roadmap'}
                            </div>
                            <div className="text-[11px] text-[var(--text-secondary)]">
                              {new Date(rm.createdAt).toLocaleDateString()} ·{' '}
                              {rm.data?.meta?.estimatedTotalDuration}
                            </div>
                          </button>
                          <button
                            type="button"
                            aria-label={`Delete ${rm.data?.meta?.targetRole} roadmap`}
                            onClick={() => deleteSavedRoadmap(rm.id)}
                            className="rounded-lg p-1 text-[var(--text-muted)] hover:bg-rose-500/15 hover:text-rose-400"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Language Picker */}
          <label className="sr-only" htmlFor="lang-select">
            Select interface language
          </label>
          <div className="relative hidden items-center sm:flex">
            <Globe className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-[var(--text-secondary)]" />
            <select
              id="lang-select"
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="rounded-xl border border-[var(--border-glass)] bg-[var(--bg-subtle)] py-1.5 pl-8 pr-2.5 text-xs font-medium text-[var(--text-primary)] transition hover:bg-[var(--bg-subtle-hover)]"
            >
              {SUPPORTED_LANGUAGES.map((l) => (
                <option key={l.code} value={l.code} className="bg-slate-900 text-slate-100">
                  {l.native}
                </option>
              ))}
            </select>
          </div>

          {/* Theme Toggle */}
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={resolvedTheme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            title={resolvedTheme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border-glass)] bg-[var(--bg-subtle)] transition hover:bg-[var(--bg-subtle-hover)]"
          >
            {resolvedTheme === 'dark' ? (
              <Sun className="h-4 w-4 text-amber-400" />
            ) : (
              <Moon className="h-4 w-4 text-[var(--accent-secondary)]" />
            )}
          </button>

          {/* Privacy Trigger */}
          <button
            type="button"
            onClick={onOpenPrivacy}
            aria-label={t.navPrivacy}
            title={t.navPrivacy}
            className="hidden h-9 w-9 items-center justify-center rounded-xl border border-[var(--border-glass)] bg-[var(--bg-subtle)] transition hover:bg-[var(--bg-subtle-hover)] sm:flex"
          >
            <ShieldCheck className="h-4 w-4 text-emerald-400" />
          </button>

          {/* Optional Account Sync */}
          <button
            type="button"
            onClick={onOpenAuth}
            className="hidden items-center gap-1.5 rounded-xl border border-[var(--border-glass)] bg-[var(--bg-subtle)] px-3 py-1.5 text-xs font-medium transition hover:bg-[var(--bg-subtle-hover)] lg:flex"
          >
            <UserCheck className="h-3.5 w-3.5 text-[var(--accent-cyan)]" />
            <span>{userProfileAccount ? userProfileAccount.name.split(' ')[0] : 'Sign In'}</span>
          </button>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle menu"
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border-glass)] bg-[var(--bg-subtle)] md:hidden"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-[var(--border-glass)] px-4 py-3 md:hidden">
          <div className="flex flex-col gap-1.5">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onNavigate(item.id);
                  setMobileOpen(false);
                }}
                className="rounded-xl px-3 py-2 text-left text-sm font-medium hover:bg-[var(--bg-subtle)]"
              >
                {item.label}
              </button>
            ))}
            <div className="mt-2 flex items-center justify-between gap-2 border-t border-[var(--border-glass)] pt-2">
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                aria-label="Language"
                className="rounded-xl border border-[var(--border-glass)] bg-[var(--bg-subtle)] px-3 py-1.5 text-xs"
              >
                {SUPPORTED_LANGUAGES.map((l) => (
                  <option key={l.code} value={l.code} className="bg-slate-900 text-slate-100">
                    {l.native}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => {
                  onOpenPrivacy();
                  setMobileOpen(false);
                }}
                className="flex items-center gap-1 rounded-xl border border-[var(--border-glass)] px-3 py-1.5 text-xs"
              >
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
                {t.navPrivacy}
              </button>
              <button
                type="button"
                onClick={() => {
                  onOpenAuth();
                  setMobileOpen(false);
                }}
                className="flex items-center gap-1 rounded-xl border border-[var(--border-glass)] px-3 py-1.5 text-xs"
              >
                <UserCheck className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
                {userProfileAccount ? userProfileAccount.name : 'Sign In'}
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
