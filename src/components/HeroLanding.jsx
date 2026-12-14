import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ArrowRight,
  Bot,
  Briefcase,
  CheckCircle2,
  Compass,
  Cpu,
  FileText,
  GraduationCap,
  LineChart,
  Mic,
  Play,
  Shield,
  Sparkles,
  Target,
  Zap,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

gsap.registerPlugin(ScrollTrigger);

const ROLES = [
  'AI Systems Engineer',
  'Full-Stack Developer',
  'Machine Learning Researcher',
  'Cloud & DevOps Architect',
  'Product & UX Technologist',
];

function AnimatedCounter({ target, suffix = '' }) {
  const [val, setVal] = useState(0);
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setVal(target);
      return;
    }

    let started = false;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !started) {
          started = true;
          const start = performance.now();
          const duration = 1200;
          const step = (now) => {
            const p = Math.min(1, (now - start) / duration);
            const eased = 1 - Math.pow(1 - p, 3);
            setVal(Math.round(eased * target));
            if (p < 1) requestAnimationFrame(step);
          };
          requestAnimationFrame(step);
          observer.disconnect();
        }
      },
      { threshold: 0.3 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [target]);

  return (
    <span ref={ref} className="font-mono-num">
      {val.toLocaleString()}
      {suffix}
    </span>
  );
}

export default function HeroLanding({ onStartWizard, onRunDemo, aiHealth }) {
  const { t } = useApp();
  const [roleIdx, setRoleIdx] = useState(0);
  const [typedText, setTypedText] = useState('');
  const [deleting, setDeleting] = useState(false);
  const sectionsRef = useRef(null);

  // Typewriter effect
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const full = ROLES[roleIdx];
    if (reduced) {
      setTypedText(full);
      return;
    }

    const speed = deleting ? 36 : 62;
    const timer = setTimeout(() => {
      if (!deleting) {
        const next = full.slice(0, typedText.length + 1);
        setTypedText(next);
        if (next === full) {
          setTimeout(() => setDeleting(true), 1400);
        }
      } else {
        const next = full.slice(0, Math.max(0, typedText.length - 1));
        setTypedText(next);
        if (next === '') {
          setDeleting(false);
          setRoleIdx((i) => (i + 1) % ROLES.length);
        }
      }
    }, speed);

    return () => clearTimeout(timer);
  }, [typedText, deleting, roleIdx]);

  // GSAP scroll reveals
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced || !sectionsRef.current) return;

    const ctx = gsap.context(() => {
      gsap.from('.gsap-reveal', {
        y: 28,
        opacity: 0,
        duration: 0.7,
        stagger: 0.12,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: '.gsap-reveal-group',
          start: 'top 82%',
          once: true,
        },
      });
    }, sectionsRef);

    return () => ctx.revert();
  }, []);

  const features = [
    {
      icon: Compass,
      title: 'Visual Phase Timeline',
      desc: 'Phases, milestones & checkable tasks with persistent progress tracking.',
      accent: 'text-[var(--accent-primary)]',
    },
    {
      icon: Target,
      title: 'Skill-Gap Matrix',
      desc: 'Instant breakdown of skills you already hold vs high-priority gaps to close.',
      accent: 'text-[var(--accent-secondary)]',
    },
    {
      icon: GraduationCap,
      title: 'Verified Course Curation',
      desc: 'Filter Free, Paid & YouTube playlists with verified platform search links.',
      accent: 'text-[var(--accent-emerald)]',
    },
    {
      icon: Briefcase,
      title: 'Smart Internship Match',
      desc: 'Honest % match scores with missing skills and direct Internshala/LinkedIn/Unstop searches.',
      accent: 'text-[var(--accent-amber)]',
    },
    {
      icon: Bot,
      title: '24/7 AI Career Mentor',
      desc: 'Context-aware assistant answering questions tailored to your roadmap.',
      accent: 'text-[var(--accent-primary)]',
    },
    {
      icon: Mic,
      title: 'Mock Interview & Quiz Lab',
      desc: 'Validate skills via mini-quizzes and get structured feedback on interview answers.',
      accent: 'text-[var(--accent-rose)]',
    },
    {
      icon: FileText,
      title: 'ATS Resume Analyzer & PDF Input',
      desc: 'Upload your PDF resume during onboarding, check ATS keywords, and download your plan as PDF.',
      accent: 'text-[var(--accent-secondary)]',
    },
    {
      icon: LineChart,
      title: 'Salary & Weekly Study Planner',
      desc: 'Regional compensation insights plus a 7-day study grid tuned to your weekly hours.',
      accent: 'text-[var(--accent-emerald)]',
    },
  ];

  return (
    <div ref={sectionsRef} className="relative">
      {/* Hero Section */}
      <section className="mx-auto max-w-7xl px-4 pb-20 pt-10 sm:px-6 lg:pt-16">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55 }}
            className="lg:col-span-7"
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-[var(--border-glass)] bg-[var(--bg-elevated)] px-3.5 py-1.5 text-xs font-medium text-[var(--text-secondary)] shadow-xs">
              <Sparkles className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
              <span>{t.heroBadge}</span>
              <span className="ml-1 rounded-full bg-emerald-600/12 px-2 py-0.5 text-[10px] font-semibold text-[var(--accent-emerald)]">
                {aiHealth?.aiConfigured ? 'Live Search + AI' : 'Interactive Demo'}
              </span>
            </div>

            <h1 className="mt-6 text-4xl font-semibold leading-[1.06] tracking-tight sm:text-5xl lg:text-[3.6rem]">
              {t.heroTitlePrefix}
              <br />
              <span className="editorial-accent inline-block min-h-[1.18em]">
                {typedText}
                <span className="ml-1 inline-block h-10 w-[2px] animate-pulse bg-[var(--accent-primary)] align-middle" />
              </span>
            </h1>

            <p className="mt-5 max-w-2xl text-base leading-relaxed text-[var(--text-secondary)] sm:text-lg">
              {t.heroSubtitle}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <button
                type="button"
                onClick={onStartWizard}
                className="btn-primary-glow inline-flex items-center gap-2.5 rounded-xl px-6 py-3.5 text-sm font-semibold sm:text-base"
              >
                <span>{t.ctaStart}</span>
                <ArrowRight className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={onRunDemo}
                className="surface-card inline-flex items-center gap-2.5 rounded-xl px-5 py-3.5 text-sm font-semibold transition hover:border-[var(--border-strong)] sm:text-base"
              >
                <Play className="h-4 w-4 text-[var(--accent-primary)]" />
                <span>{t.ctaDemo}</span>
              </button>
            </div>

            {/* Metrics Strip */}
            <div className="mt-10 grid grid-cols-3 gap-4 border-t border-[var(--border-glass)] pt-7 sm:max-w-lg">
              <div>
                <div className="text-2xl font-bold sm:text-3xl">
                  <AnimatedCounter target={5} />
                </div>
                <div className="text-xs text-[var(--text-secondary)]">Onboarding Steps</div>
              </div>
              <div>
                <div className="text-2xl font-bold sm:text-3xl">
                  <AnimatedCounter target={12} suffix="+" />
                </div>
                <div className="text-xs text-[var(--text-secondary)]">Career Studio Tools</div>
              </div>
              <div>
                <div className="text-2xl font-bold sm:text-3xl">
                  <AnimatedCounter target={100} suffix="%" />
                </div>
                <div className="text-xs text-[var(--text-secondary)]">Verified Search Links</div>
              </div>
            </div>
          </motion.div>

          {/* Right Editorial Plan Sheet Preview */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="relative lg:col-span-5"
          >
            <div className="animate-float-slow surface-card-strong relative rounded-2xl p-6">
              <div className="flex items-center justify-between border-b border-[var(--border-glass)] pb-4">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--bg-subtle)] text-[var(--accent-primary)]">
                    <Cpu className="h-5 w-5" />
                  </span>
                  <div>
                    <div className="text-sm font-bold">Sample Career Blueprint</div>
                    <div className="text-xs text-[var(--text-secondary)]">
                      Grounded in 2026 Hiring Signals
                    </div>
                  </div>
                </div>
                <span className="font-mono-num rounded-md bg-emerald-600/12 px-2.5 py-1 text-xs font-semibold text-[var(--accent-emerald)]">
                  92% Match
                </span>
              </div>

              <div className="mt-5 space-y-3">
                {[
                  { phase: 'Phase 01', label: 'Core Foundations & Algorithms', pct: '100%', done: true },
                  { phase: 'Phase 02', label: 'Full-Stack APIs & TypeScript', pct: '68%', done: false },
                  { phase: 'Phase 03', label: 'AI Capstone & Cloud CI/CD', pct: '25%', done: false },
                ].map((row) => (
                  <div
                    key={row.phase}
                    className="rounded-xl border border-[var(--border-glass)] bg-[var(--bg-subtle)] p-3.5"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-mono-num font-semibold text-[var(--accent-primary)]">
                        {row.phase}
                      </span>
                      <span className="font-mono-num text-[var(--text-secondary)]">{row.pct}</span>
                    </div>
                    <div className="mt-1 flex items-center gap-2 text-sm font-semibold">
                      <CheckCircle2
                        className={`h-4 w-4 ${
                          row.done ? 'text-[var(--accent-emerald)]' : 'text-[var(--text-muted)]'
                        }`}
                      />
                      <span>{row.label}</span>
                    </div>
                    <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-[var(--bg-subtle-hover)]">
                      <div
                        className="h-full rounded-full bg-[var(--accent-primary)]"
                        style={{ width: row.pct }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-5 flex items-center justify-between rounded-xl border border-[var(--border-glass)] bg-[var(--bg-subtle)] px-4 py-3 text-xs">
                <span className="flex items-center gap-2 font-medium text-[var(--text-secondary)]">
                  <Zap className="h-4 w-4 text-[var(--accent-primary)]" />
                  PDF Resume Parsing · Live Trends · PDF Export
                </span>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Bento Feature Grid */}
      <section className="gsap-reveal-group mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <div className="mb-10 max-w-2xl">
          <span className="font-mono-num text-xs font-semibold uppercase tracking-widest text-[var(--accent-primary)]">
            Full-Spectrum Career Studio
          </span>
          <h2 className="mt-2 text-3xl font-semibold sm:text-4xl">
            Everything needed from first skill to signed offer.
          </h2>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((feat) => {
            const Icon = feat.icon;
            return (
              <div
                key={feat.title}
                className="gsap-reveal neon-border-card rounded-2xl p-5"
              >
                <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--bg-subtle)]">
                  <Icon className={`h-5 w-5 ${feat.accent}`} />
                </div>
                <h3 className="text-base font-bold">{feat.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                  {feat.desc}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* How It Works + Privacy */}
      <section className="mx-auto max-w-7xl px-4 pb-20 pt-8 sm:px-6">
        <div className="surface-card rounded-2xl p-6 sm:p-10">
          <div className="grid gap-8 md:grid-cols-3">
            {[
              {
                num: '01',
                title: 'Share Profile & PDF Resume',
                desc: 'Complete the 5-step wizard with your education, skill levels, weekly hours, and optional PDF resume.',
              },
              {
                num: '02',
                title: 'Grounded AI Synthesis',
                desc: 'Our Express backend invokes Gemini 3.8 with live Search trend grounding and strict JSON schemas.',
              },
              {
                num: '03',
                title: 'Execute & Level Up',
                desc: 'Check off tasks, track streaks, practice mock interviews, analyze your resume, and download as PDF.',
              },
            ].map((step) => (
              <div key={step.num} className="space-y-2">
                <div className="font-mono-num text-xs font-bold text-[var(--accent-secondary)]">
                  STEP {step.num}
                </div>
                <h3 className="text-lg font-bold">{step.title}</h3>
                <p className="text-sm leading-relaxed text-[var(--text-secondary)]">{step.desc}</p>
              </div>
            ))}
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--border-glass)] pt-6 text-xs text-[var(--text-secondary)]">
            <span className="flex items-center gap-2">
              <Shield className="h-4 w-4 text-[var(--accent-emerald)]" />
              Privacy-first: Your roadmaps are stored locally in your browser and you can wipe all data anytime.
            </span>
            <button
              type="button"
              onClick={onStartWizard}
              className="font-semibold text-[var(--accent-primary)] hover:underline"
            >
              Start building your roadmap →
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
