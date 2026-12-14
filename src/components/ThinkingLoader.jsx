import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { BrainCircuit, Compass, Sparkles } from 'lucide-react';

const STAGES = [
  'Analyzing your academic profile & resume details...',
  'Checking current AI generation & hiring news signals...',
  'Mapping high-leverage skill gaps & fast-track shortcuts...',
  'Sequencing phases, milestones & weekly study hours...',
  'Matching verified courses, YouTube tracks & internships...',
];

export default function ThinkingLoader({ targetRole = 'your dream career' }) {
  const [stageIndex, setStageIndex] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setStageIndex((prev) => (prev + 1) % STAGES.length);
    }, 1700);
    return () => clearInterval(id);
  }, []);

  return (
    <section
      aria-live="polite"
      className="mx-auto max-w-4xl px-4 py-12 sm:px-6"
    >
      <div className="surface-card-strong relative overflow-hidden rounded-2xl p-8 text-center sm:p-12">
        <div className="relative mx-auto mb-7 flex h-24 w-24 items-center justify-center">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}
            className="absolute inset-0 rounded-full border border-dashed border-[var(--border-strong)]"
          />
          <motion.div
            animate={{ rotate: -360 }}
            transition={{ duration: 5, repeat: Infinity, ease: 'linear' }}
            className="absolute inset-2.5 rounded-full border-2 border-[var(--accent-primary)] border-t-transparent"
          />
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--accent-primary)] text-white shadow-sm">
            <BrainCircuit className="h-6 w-6" />
          </div>
        </div>

        <div className="inline-flex items-center gap-2 rounded-full border border-[var(--border-glass)] bg-[var(--bg-subtle)] px-3.5 py-1 text-xs font-semibold text-[var(--text-secondary)]">
          <Sparkles className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
          PathFinder AI is drafting your career plan
        </div>

        <h2 className="mt-4 text-2xl font-semibold sm:text-3xl">
          Architecting Roadmap for <span className="editorial-accent">{targetRole}</span>
        </h2>

        <p className="mx-auto mt-3 max-w-xl text-sm text-[var(--text-secondary)]">
          {STAGES[stageIndex]}
        </p>

        {/* Skeleton Dashboard Preview */}
        <div className="mt-10 grid gap-4 text-left sm:grid-cols-3">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="rounded-xl border border-[var(--border-glass)] bg-[var(--bg-subtle)] p-4"
            >
              <div className="flex items-center gap-2">
                <Compass className="h-4 w-4 text-[var(--accent-primary)] opacity-70" />
                <div className="h-3 w-24 animate-pulse rounded bg-[var(--bg-subtle-hover)]" />
              </div>
              <div className="mt-3 h-4 w-4/5 animate-pulse rounded bg-[var(--bg-subtle-hover)]" />
              <div className="mt-2 h-3 w-3/5 animate-pulse rounded bg-[var(--bg-subtle-hover)]" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
