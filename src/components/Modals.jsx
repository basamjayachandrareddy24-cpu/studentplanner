import { useState } from 'react';
import { LogOut, ShieldCheck, Trash2, UserCheck, X } from 'lucide-react';
import { useApp } from '../context/AppContext';

export function PrivacyModal({ open, onClose, onCleared }) {
  const { clearAllUserData, savedRoadmaps } = useApp();
  const [confirmDelete, setConfirmDelete] = useState(false);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="privacy-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
    >
      <div className="glass-panel-strong w-full max-w-lg rounded-3xl p-6 shadow-2xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-emerald-400" />
            <h2 id="privacy-title" className="text-lg font-bold">
              Privacy & Your Data Control
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close privacy dialog"
            className="rounded-lg p-1.5 hover:bg-[var(--bg-subtle)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 space-y-3 text-xs leading-relaxed text-[var(--text-secondary)]">
          <p>
            <strong className="text-[var(--text-primary)]">How your data is used:</strong> Your
            onboarding inputs (education, skills, career goal) are sent exclusively to our Node.js
            backend to generate your structured Gemini roadmap. Your Gemini API key remains strictly
            server-side and is never exposed in browser code.
          </p>
          <p>
            <strong className="text-[var(--text-primary)]">Where it lives:</strong> Generated
            roadmaps, task progress, streaks, and badges are stored locally in your browser via{' '}
            <code>localStorage</code> ({savedRoadmaps.length} saved roadmap
            {savedRoadmaps.length === 1 ? '' : 's'}). We set <code>store: false</code> on Gemini
            interactions so prompts are not stored server-side.
          </p>
        </div>

        <div className="mt-6 border-t border-[var(--border-glass)] pt-4">
          {!confirmDelete ? (
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              className="inline-flex items-center gap-2 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-2 text-xs font-semibold text-rose-400 hover:bg-rose-500/20"
            >
              <Trash2 className="h-4 w-4" />
              Delete All My Local Data
            </button>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-rose-500/40 bg-rose-500/10 p-3">
              <span className="text-xs font-semibold text-rose-400">
                Permanently erase all roadmaps, XP & progress?
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmDelete(false)}
                  className="rounded-lg border border-[var(--border-glass)] px-3 py-1 text-xs"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    clearAllUserData();
                    setConfirmDelete(false);
                    onCleared?.();
                    onClose();
                  }}
                  className="rounded-lg bg-rose-500 px-3 py-1 text-xs font-semibold text-white"
                >
                  Confirm Wipe
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function AuthModal({ open, onClose }) {
  const { userProfileAccount, setUserProfileAccount } = useApp();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');

  if (!open) return null;

  const handleSignIn = (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    setUserProfileAccount({
      name: name.trim() || email.split('@')[0],
      email: email.trim(),
      provider: 'email',
    });
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
    >
      <div className="glass-panel-strong w-full max-w-md rounded-3xl p-6 shadow-2xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <UserCheck className="h-5 w-5 text-[var(--accent-cyan)]" />
            <h2 id="auth-title" className="text-lg font-bold">
              Profile Sync
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close sign-in dialog"
            className="rounded-lg p-1.5 hover:bg-[var(--bg-subtle)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {userProfileAccount ? (
          <div className="mt-4 space-y-4">
            <div className="rounded-2xl border border-[var(--border-glass)] bg-[var(--bg-subtle)] p-4 text-xs">
              <div className="font-bold text-sm">{userProfileAccount.name}</div>
              <div className="text-[var(--text-secondary)]">{userProfileAccount.email}</div>
              <div className="mt-1 text-emerald-400">Active local profile session</div>
            </div>
            <button
              type="button"
              onClick={() => {
                setUserProfileAccount(null);
                onClose();
              }}
              className="inline-flex items-center gap-2 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-2 text-xs font-semibold text-rose-400"
            >
              <LogOut className="h-4 w-4" />
              Sign Out
            </button>
          </div>
        ) : (
          <form onSubmit={handleSignIn} className="mt-4 space-y-3">
            <p className="text-xs text-[var(--text-secondary)]">
              Save your profile label locally across multiple roadmaps (connect Supabase or Firebase
              keys in production for multi-device cloud sync).
            </p>
            <input
              type="text"
              placeholder="Your Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-xl border border-[var(--border-glass)] bg-[var(--bg-subtle)] px-3.5 py-2.5 text-sm"
            />
            <input
              type="email"
              required
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-xl border border-[var(--border-glass)] bg-[var(--bg-subtle)] px-3.5 py-2.5 text-sm"
            />
            <button
              type="submit"
              className="btn-primary-glow w-full rounded-xl py-2.5 text-xs font-semibold"
            >
              Continue with Email
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
