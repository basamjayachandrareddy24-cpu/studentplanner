import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Clock,
  FileCheck2,
  FileUp,
  GraduationCap,
  Loader2,
  Plus,
  Rocket,
  Sparkles,
  Target,
  Trash2,
  User,
  Wand2,
  Wrench,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

const SUGGESTED_SKILLS = [
  'Python',
  'JavaScript',
  'TypeScript',
  'React',
  'Node.js',
  'SQL',
  'Java',
  'C++',
  'HTML/CSS',
  'Git',
  'Machine Learning',
  'Data Analysis',
  'Figma / UI Design',
  'Docker',
  'Cloud (AWS/GCP)',
  'Excel / Power BI',
  'Communication',
];

const DREAM_CAREER_CHIPS = [
  'Full-Stack AI Engineer',
  'Machine Learning Engineer',
  'Data Scientist',
  'Product Designer (UI/UX)',
  'Cloud & DevOps Engineer',
  'Cybersecurity Analyst',
];

export const INITIAL_PROFILE = {
  basic: {
    name: '',
    age: '',
    country: 'India',
    language: 'English',
  },
  education: {
    level: 'Degree',
    institution: '',
    courseBranch: '',
    yearOfStudy: '3rd Year',
    score: '',
  },
  skills: {
    selected: [
      { name: 'Python', level: 'Beginner' },
      { name: 'HTML/CSS', level: 'Intermediate' },
    ],
    projects: '',
    certifications: '',
  },
  resume: null,
  ambition: {
    dreamCareer: '',
    timeframe: '1 year',
    workType: 'job',
  },
  preferences: {
    budget: 'free only',
    weeklyHours: 12,
    learningStyle: 'projects',
  },
};

export const DEMO_SAMPLE_PROFILE = {
  basic: {
    name: 'Aarav Sharma',
    age: '20',
    country: 'India (Telangana)',
    language: 'English',
  },
  education: {
    level: 'Degree',
    institution: 'National Institute of Technology',
    courseBranch: 'B.Tech Computer Science & Engineering',
    yearOfStudy: '3rd Year',
    score: '8.4 CGPA',
  },
  skills: {
    selected: [
      { name: 'Python', level: 'Intermediate' },
      { name: 'JavaScript', level: 'Intermediate' },
      { name: 'HTML/CSS', level: 'Advanced' },
      { name: 'Git', level: 'Beginner' },
    ],
    projects: 'Built a student notes organizer in React and a weather CLI tool in Python.',
    certifications: 'freeCodeCamp Responsive Web Design',
  },
  ambition: {
    dreamCareer: 'Full-Stack AI Engineer',
    timeframe: '1 year',
    workType: 'job',
  },
  preferences: {
    budget: 'free only',
    weeklyHours: 14,
    learningStyle: 'projects',
  },
};

const STEP_ICONS = [User, GraduationCap, Wrench, Target, Clock];

export default function OnboardingWizard({ onSubmit, errorMsg }) {
  const { t } = useApp();
  const [step, setStep] = useState(0);
  const [profile, setProfile] = useState(INITIAL_PROFILE);
  const [customSkill, setCustomSkill] = useState('');
  const [validationError, setValidationError] = useState('');
  const [resumeParsing, setResumeParsing] = useState(false);
  const [resumeMeta, setResumeMeta] = useState(null);

  const handleResumeUpload = async (file) => {
    if (!file) return;
    const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
    if (!isPdf) {
      setValidationError('Resume must be a PDF file (.pdf).');
      return;
    }

    setValidationError('');
    setResumeParsing(true);
    try {
      const formData = new FormData();
      formData.append('resume', file);

      const res = await fetch('/api/resume/parse-pdf', {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to parse resume PDF.');
      }

      setProfile((prev) => {
        const existingNames = new Set(prev.skills.selected.map((s) => s.name.toLowerCase()));
        const added = (data.detectedSkills || [])
          .filter((name) => !existingNames.has(name.toLowerCase()))
          .map((name) => ({ name, level: 'Intermediate' }));

        return {
          ...prev,
          resume: {
            fileName: data.fileName,
            text: data.extractedText,
          },
          skills: {
            ...prev.skills,
            selected: [...prev.skills.selected, ...added],
          },
        };
      });

      setResumeMeta({
        fileName: data.fileName,
        pageCount: data.pageCount,
        detectedSkills: data.detectedSkills || [],
      });
    } catch (err) {
      setValidationError(err.message || 'Could not read PDF resume.');
    } finally {
      setResumeParsing(false);
    }
  };

  const stepTitles = t.stepLabels;
  const progressPct = Math.round(((step + 1) / stepTitles.length) * 100);

  const updateSection = (section, patch) => {
    setProfile((prev) => ({
      ...prev,
      [section]: { ...prev[section], ...patch },
    }));
    setValidationError('');
  };

  const toggleSkill = (skillName) => {
    const exists = profile.skills.selected.find(
      (s) => s.name.toLowerCase() === skillName.toLowerCase()
    );
    const next = exists
      ? profile.skills.selected.filter((s) => s.name.toLowerCase() !== skillName.toLowerCase())
      : [...profile.skills.selected, { name: skillName, level: 'Beginner' }];
    updateSection('skills', { selected: next });
  };

  const updateSkillLevel = (skillName, level) => {
    const next = profile.skills.selected.map((s) =>
      s.name === skillName ? { ...s, level } : s
    );
    updateSection('skills', { selected: next });
  };

  const handleAddCustomSkill = () => {
    const clean = customSkill.trim();
    if (!clean) return;
    if (!profile.skills.selected.some((s) => s.name.toLowerCase() === clean.toLowerCase())) {
      updateSection('skills', {
        selected: [...profile.skills.selected, { name: clean, level: 'Beginner' }],
      });
    }
    setCustomSkill('');
  };

  const validateCurrentStep = () => {
    if (step === 0) {
      if (!profile.basic.name.trim()) return 'Please enter your name.';
      if (!profile.basic.country.trim()) return 'Please enter your country or state.';
    }
    if (step === 1) {
      if (!profile.education.level) return 'Please choose your current education level.';
    }
    if (step === 2) {
      if (profile.skills.selected.length === 0) {
        return 'Please select at least one skill (or add a custom tag).';
      }
    }
    if (step === 3) {
      if (!profile.ambition.dreamCareer.trim()) {
        return 'Please enter your dream career or target goal.';
      }
    }
    return '';
  };

  const handleNext = () => {
    const err = validateCurrentStep();
    if (err) {
      setValidationError(err);
      return;
    }
    if (step < stepTitles.length - 1) {
      setStep((s) => s + 1);
    } else {
      onSubmit(profile);
    }
  };

  const handleQuickFill = () => {
    setProfile(DEMO_SAMPLE_PROFILE);
    setValidationError('');
  };

  return (
    <section className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <div className="glass-panel-strong rounded-3xl p-6 sm:p-8">
        {/* Top Header + Quick Fill */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="font-mono-num text-xs font-semibold uppercase tracking-widest text-[var(--accent-cyan)]">
              Step {step + 1} of {stepTitles.length}
            </span>
            <h2 className="mt-1 text-2xl font-bold sm:text-3xl">{stepTitles[step]}</h2>
          </div>

          <button
            type="button"
            onClick={handleQuickFill}
            className="inline-flex items-center gap-2 rounded-xl border border-[var(--border-glow)] bg-[var(--bg-subtle)] px-3.5 py-2 text-xs font-semibold text-[var(--accent-cyan)] transition hover:bg-[var(--bg-subtle-hover)]"
          >
            <Wand2 className="h-3.5 w-3.5" />
            Quick Fill Sample Profile
          </button>
        </div>

        {/* Step Indicator + Progress Bar */}
        <div className="mt-6">
          <div className="mb-3 grid grid-cols-5 gap-2">
            {stepTitles.map((title, idx) => {
              const Icon = STEP_ICONS[idx];
              const done = idx < step;
              const active = idx === step;
              return (
                <button
                  key={title}
                  type="button"
                  onClick={() => idx <= step && setStep(idx)}
                  disabled={idx > step}
                  className={`flex items-center justify-center gap-1.5 rounded-xl border px-2 py-2 text-xs font-medium transition ${
                    active
                      ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)]/12 text-[var(--accent-primary)]'
                      : done
                        ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-400'
                        : 'border-[var(--border-glass)] bg-[var(--bg-subtle)] text-[var(--text-muted)] opacity-70'
                  }`}
                >
                  {done ? <Check className="h-3.5 w-3.5 shrink-0" /> : <Icon className="h-3.5 w-3.5 shrink-0" />}
                  <span className="hidden truncate sm:inline">{title}</span>
                </button>
              );
            })}
          </div>
          <div className="h-1.5 overflow-hidden rounded-full bg-[var(--bg-subtle-hover)]">
            <motion.div
              className="h-full rounded-full bg-[var(--accent-primary)]"
              initial={false}
              animate={{ width: `${progressPct}%` }}
              transition={{ duration: 0.35 }}
            />
          </div>
        </div>

        {/* Step Content */}
        <div className="mt-8 min-h-[320px]">
          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -16 }}
              transition={{ duration: 0.22 }}
              className="space-y-5"
            >
              {step === 0 && (
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="wiz-name" className="mb-1.5 block text-sm font-medium">
                      Full Name <span className="text-rose-400">*</span>
                    </label>
                    <input
                      id="wiz-name"
                      type="text"
                      placeholder="e.g., Aarav Sharma"
                      value={profile.basic.name}
                      onChange={(e) => updateSection('basic', { name: e.target.value })}
                      className="w-full rounded-xl border border-[var(--border-glass)] bg-[var(--bg-subtle)] px-4 py-2.5 text-sm"
                    />
                  </div>
                  <div>
                    <label htmlFor="wiz-age" className="mb-1.5 block text-sm font-medium">
                      Age
                    </label>
                    <input
                      id="wiz-age"
                      type="number"
                      min="13"
                      max="90"
                      placeholder="e.g., 20"
                      value={profile.basic.age}
                      onChange={(e) => updateSection('basic', { age: e.target.value })}
                      className="w-full rounded-xl border border-[var(--border-glass)] bg-[var(--bg-subtle)] px-4 py-2.5 text-sm"
                    />
                  </div>
                  <div>
                    <label htmlFor="wiz-country" className="mb-1.5 block text-sm font-medium">
                      Country / State <span className="text-rose-400">*</span>
                    </label>
                    <input
                      id="wiz-country"
                      type="text"
                      placeholder="e.g., India (Telangana) or USA (California)"
                      value={profile.basic.country}
                      onChange={(e) => updateSection('basic', { country: e.target.value })}
                      className="w-full rounded-xl border border-[var(--border-glass)] bg-[var(--bg-subtle)] px-4 py-2.5 text-sm"
                    />
                  </div>
                  <div>
                    <label htmlFor="wiz-lang" className="mb-1.5 block text-sm font-medium">
                      Preferred Roadmap Language
                    </label>
                    <select
                      id="wiz-lang"
                      value={profile.basic.language}
                      onChange={(e) => updateSection('basic', { language: e.target.value })}
                      className="w-full rounded-xl border border-[var(--border-glass)] bg-[var(--bg-subtle)] px-4 py-2.5 text-sm"
                    >
                      {['English', 'Hindi', 'Telugu', 'Tamil', 'Spanish', 'French'].map((lang) => (
                        <option key={lang} value={lang} className="bg-slate-900 text-slate-100">
                          {lang}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              )}

              {step === 1 && (
                <div className="space-y-4">
                  <div>
                    <span className="mb-2 block text-sm font-medium">Current Level</span>
                    <div className="flex flex-wrap gap-2">
                      {['School', 'Diploma', 'Degree', 'Postgrad', 'Working'].map((lvl) => (
                        <button
                          key={lvl}
                          type="button"
                          onClick={() => updateSection('education', { level: lvl })}
                          className={`rounded-xl border px-4 py-2 text-sm font-medium transition ${
                            profile.education.level === lvl
                              ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)]/12 text-[var(--accent-primary)]'
                              : 'border-[var(--border-glass)] bg-[var(--bg-subtle)] hover:bg-[var(--bg-subtle-hover)]'
                          }`}
                        >
                          {lvl}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="wiz-inst" className="mb-1.5 block text-sm font-medium">
                        Institution / Organization
                      </label>
                      <input
                        id="wiz-inst"
                        type="text"
                        placeholder="e.g., NIT Warangal / ABC High School"
                        value={profile.education.institution}
                        onChange={(e) => updateSection('education', { institution: e.target.value })}
                        className="w-full rounded-xl border border-[var(--border-glass)] bg-[var(--bg-subtle)] px-4 py-2.5 text-sm"
                      />
                    </div>
                    <div>
                      <label htmlFor="wiz-branch" className="mb-1.5 block text-sm font-medium">
                        Course / Branch / Domain
                      </label>
                      <input
                        id="wiz-branch"
                        type="text"
                        placeholder="e.g., B.Tech CSE / Commerce / Mechanical"
                        value={profile.education.courseBranch}
                        onChange={(e) => updateSection('education', { courseBranch: e.target.value })}
                        className="w-full rounded-xl border border-[var(--border-glass)] bg-[var(--bg-subtle)] px-4 py-2.5 text-sm"
                      />
                    </div>
                    <div>
                      <label htmlFor="wiz-year" className="mb-1.5 block text-sm font-medium">
                        Year of Study / Experience
                      </label>
                      <input
                        id="wiz-year"
                        type="text"
                        placeholder="e.g., 2nd Year / Final Year / 2 yrs exp"
                        value={profile.education.yearOfStudy}
                        onChange={(e) => updateSection('education', { yearOfStudy: e.target.value })}
                        className="w-full rounded-xl border border-[var(--border-glass)] bg-[var(--bg-subtle)] px-4 py-2.5 text-sm"
                      />
                    </div>
                    <div>
                      <label htmlFor="wiz-score" className="mb-1.5 block text-sm font-medium">
                        CGPA or Percentage
                      </label>
                      <input
                        id="wiz-score"
                        type="text"
                        placeholder="e.g., 8.5 CGPA or 86%"
                        value={profile.education.score}
                        onChange={(e) => updateSection('education', { score: e.target.value })}
                        className="w-full rounded-xl border border-[var(--border-glass)] bg-[var(--bg-subtle)] px-4 py-2.5 text-sm"
                      />
                    </div>
                  </div>
                </div>
              )}

              {step === 2 && (
                <div className="space-y-5">
                  <div>
                    <span className="mb-2 block text-sm font-medium">
                      Pick Your Current Skills <span className="text-rose-400">*</span>
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {SUGGESTED_SKILLS.map((skill) => {
                        const selected = profile.skills.selected.some((s) => s.name === skill);
                        return (
                          <button
                            key={skill}
                            type="button"
                            onClick={() => toggleSkill(skill)}
                            className={`rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                              selected
                                ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)]/12 text-[var(--accent-primary)]'
                                : 'border-[var(--border-glass)] bg-[var(--bg-subtle)] hover:bg-[var(--bg-subtle-hover)]'
                            }`}
                          >
                            {selected ? '✓ ' : '+ '}
                            {skill}
                          </button>
                        );
                      })}
                    </div>

                    {/* Add custom skill */}
                    <div className="mt-3 flex gap-2">
                      <input
                        type="text"
                        value={customSkill}
                        onChange={(e) => setCustomSkill(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            handleAddCustomSkill();
                          }
                        }}
                        placeholder="Add another skill (e.g., Rust, Blender, Public Speaking)"
                        aria-label="Add custom skill"
                        className="flex-1 rounded-xl border border-[var(--border-glass)] bg-[var(--bg-subtle)] px-3.5 py-2 text-sm"
                      />
                      <button
                        type="button"
                        onClick={handleAddCustomSkill}
                        className="inline-flex items-center gap-1 rounded-xl border border-[var(--border-glass)] bg-[var(--bg-subtle-hover)] px-3.5 py-2 text-xs font-semibold"
                      >
                        <Plus className="h-4 w-4" />
                        Add
                      </button>
                    </div>
                  </div>

                  {/* Self-rated skill levels */}
                  {profile.skills.selected.length > 0 && (
                    <div className="space-y-2 rounded-2xl border border-[var(--border-glass)] bg-[var(--bg-subtle)] p-4">
                      <div className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                        Rate Your Proficiency Level
                      </div>
                      <div className="grid gap-2.5 sm:grid-cols-2">
                        {profile.skills.selected.map((skill) => (
                          <div
                            key={skill.name}
                            className="flex items-center justify-between gap-2 rounded-xl border border-[var(--border-glass)] bg-[var(--bg-elevated)] px-3 py-2"
                          >
                            <span className="truncate text-xs font-semibold">{skill.name}</span>
                            <div className="flex items-center gap-1">
                              {['Beginner', 'Intermediate', 'Advanced'].map((lvl) => (
                                <button
                                  key={lvl}
                                  type="button"
                                  onClick={() => updateSkillLevel(skill.name, lvl)}
                                  className={`rounded-lg px-2 py-1 text-[10px] font-semibold transition ${
                                    skill.level === lvl
                                      ? 'bg-[var(--accent-violet)] text-white'
                                      : 'text-[var(--text-secondary)] hover:bg-[var(--bg-subtle-hover)]'
                                  }`}
                                >
                                  {lvl.slice(0, 3)}
                                </button>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Resume PDF Upload */}
                  <div className="rounded-2xl border border-dashed border-[var(--border-glow)] bg-[var(--bg-subtle)] p-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2 text-sm font-semibold">
                          <FileUp className="h-4 w-4 text-[var(--accent-cyan)]" />
                          <span>Upload Resume (PDF only · Optional)</span>
                        </div>
                        <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                          We extract skills & experience from your PDF so your roadmap skips what you already know.
                        </p>
                      </div>

                      {!profile.resume ? (
                        <label className="cursor-pointer rounded-xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-3.5 py-2 text-xs font-semibold text-[var(--accent-primary)] transition hover:bg-[var(--bg-subtle-hover)]">
                          {resumeParsing ? (
                            <span className="inline-flex items-center gap-1.5">
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                              Parsing PDF...
                            </span>
                          ) : (
                            'Choose PDF File'
                          )}
                          <input
                            type="file"
                            accept="application/pdf,.pdf"
                            disabled={resumeParsing}
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) handleResumeUpload(file);
                              e.target.value = '';
                            }}
                            className="sr-only"
                          />
                        </label>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            setProfile((p) => ({ ...p, resume: null }));
                            setResumeMeta(null);
                          }}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/40 bg-rose-500/10 px-3 py-1.5 text-xs font-semibold text-rose-400"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Remove PDF
                        </button>
                      )}
                    </div>

                    {profile.resume && (
                      <div className="mt-3 flex flex-wrap items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs">
                        <FileCheck2 className="h-4 w-4 text-emerald-400" />
                        <span className="font-semibold text-emerald-300">
                          {profile.resume.fileName}
                        </span>
                        {resumeMeta && (
                          <span className="text-[var(--text-secondary)]">
                            · {resumeMeta.pageCount} page{resumeMeta.pageCount === 1 ? '' : 's'} parsed
                            {resumeMeta.detectedSkills.length > 0
                              ? ` · Auto-tagged ${resumeMeta.detectedSkills.length} skills`
                              : ''}
                          </span>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="wiz-proj" className="mb-1.5 block text-sm font-medium">
                        Projects Done (Optional)
                      </label>
                      <textarea
                        id="wiz-proj"
                        rows={2}
                        placeholder="Briefly describe 1–2 projects you built..."
                        value={profile.skills.projects}
                        onChange={(e) => updateSection('skills', { projects: e.target.value })}
                        className="w-full rounded-xl border border-[var(--border-glass)] bg-[var(--bg-subtle)] px-3.5 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label htmlFor="wiz-cert" className="mb-1.5 block text-sm font-medium">
                        Certifications (Optional)
                      </label>
                      <textarea
                        id="wiz-cert"
                        rows={2}
                        placeholder="e.g., NPTEL Python, AWS Cloud Practitioner..."
                        value={profile.skills.certifications}
                        onChange={(e) => updateSection('skills', { certifications: e.target.value })}
                        className="w-full rounded-xl border border-[var(--border-glass)] bg-[var(--bg-subtle)] px-3.5 py-2 text-sm"
                      />
                    </div>
                  </div>
                </div>
              )}

              {step === 3 && (
                <div className="space-y-5">
                  <div>
                    <label htmlFor="wiz-dream" className="mb-1.5 block text-sm font-medium">
                      Dream Career or Goal <span className="text-rose-400">*</span>
                    </label>
                    <input
                      id="wiz-dream"
                      type="text"
                      placeholder="e.g., Full-Stack AI Engineer, Product Manager, IAS / Govt Tech Officer"
                      value={profile.ambition.dreamCareer}
                      onChange={(e) => updateSection('ambition', { dreamCareer: e.target.value })}
                      className="w-full rounded-xl border border-[var(--border-glass)] bg-[var(--bg-subtle)] px-4 py-3 text-sm"
                    />
                    <div className="mt-2.5 flex flex-wrap gap-2">
                      {DREAM_CAREER_CHIPS.map((chip) => (
                        <button
                          key={chip}
                          type="button"
                          onClick={() => updateSection('ambition', { dreamCareer: chip })}
                          className="rounded-full border border-[var(--border-glass)] bg-[var(--bg-subtle)] px-3 py-1 text-xs text-[var(--text-secondary)] hover:border-[var(--border-glow)] hover:text-[var(--accent-cyan)]"
                        >
                          <Sparkles className="mr-1 inline h-3 w-3" />
                          {chip}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <span className="mb-2 block text-sm font-medium">Target Timeframe</span>
                    <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                      {['6 months', '1 year', '3 years', '5 years'].map((tf) => (
                        <button
                          key={tf}
                          type="button"
                          onClick={() => updateSection('ambition', { timeframe: tf })}
                          className={`rounded-xl border px-3 py-2.5 text-sm font-semibold transition ${
                            profile.ambition.timeframe === tf
                              ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)]/12 text-[var(--accent-primary)]'
                              : 'border-[var(--border-glass)] bg-[var(--bg-subtle)] hover:bg-[var(--bg-subtle-hover)]'
                          }`}
                        >
                          {tf}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <span className="mb-2 block text-sm font-medium">Preferred Work Type</span>
                    <div className="flex flex-wrap gap-2.5">
                      {[
                        { id: 'job', label: 'Tech / Corporate Job' },
                        { id: 'startup', label: 'Startup / Founder' },
                        { id: 'research', label: 'Research / Higher Studies' },
                        { id: 'freelance', label: 'Freelance / Independent' },
                        { id: 'government', label: 'Government / Public Sector' },
                      ].map((wt) => (
                        <button
                          key={wt.id}
                          type="button"
                          onClick={() => updateSection('ambition', { workType: wt.id })}
                          className={`rounded-xl border px-4 py-2 text-sm font-medium transition ${
                            profile.ambition.workType === wt.id
                              ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)]/12 text-[var(--accent-primary)]'
                              : 'border-[var(--border-glass)] bg-[var(--bg-subtle)] hover:bg-[var(--bg-subtle-hover)]'
                          }`}
                        >
                          {wt.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {step === 4 && (
                <div className="space-y-6">
                  <div>
                    <span className="mb-2 block text-sm font-medium">Course & Resource Budget</span>
                    <div className="grid gap-3 sm:grid-cols-3">
                      {[
                        { id: 'free only', title: 'Free Only', desc: '100% free certs, NPTEL & YouTube' },
                        { id: 'low', title: 'Low Budget', desc: 'Free + occasional ₹500/$15 courses' },
                        { id: 'flexible', title: 'Flexible', desc: 'Best ROI across free & paid tracks' },
                      ].map((b) => (
                        <button
                          key={b.id}
                          type="button"
                          onClick={() => updateSection('preferences', { budget: b.id })}
                          className={`rounded-2xl border p-4 text-left transition ${
                            profile.preferences.budget === b.id
                              ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)]/12'
                              : 'border-[var(--border-glass)] bg-[var(--bg-subtle)] hover:bg-[var(--bg-subtle-hover)]'
                          }`}
                        >
                          <div className="text-sm font-bold">{b.title}</div>
                          <div className="mt-1 text-xs text-[var(--text-secondary)]">{b.desc}</div>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <div className="mb-2 flex items-center justify-between text-sm font-medium">
                      <label htmlFor="wiz-hours">Weekly Hours Available</label>
                      <span className="font-mono-num rounded-lg bg-[var(--bg-subtle-hover)] px-2.5 py-0.5 text-xs font-bold text-[var(--accent-primary)]">
                        {profile.preferences.weeklyHours} hrs / week
                      </span>
                    </div>
                    <input
                      id="wiz-hours"
                      type="range"
                      min="3"
                      max="50"
                      value={profile.preferences.weeklyHours}
                      onChange={(e) =>
                        updateSection('preferences', { weeklyHours: Number(e.target.value) })
                      }
                      className="w-full cursor-pointer"
                    />
                    <div className="mt-1 flex justify-between text-[11px] text-[var(--text-muted)]">
                      <span>3 hrs (Light)</span>
                      <span>15 hrs (Steady)</span>
                      <span>30+ hrs (Intensive)</span>
                    </div>
                  </div>

                  <div>
                    <span className="mb-2 block text-sm font-medium">Preferred Learning Style</span>
                    <div className="grid gap-3 sm:grid-cols-3">
                      {[
                        { id: 'videos', title: 'Video-First', desc: 'Visual lectures & playlists' },
                        { id: 'reading', title: 'Reading & Docs', desc: 'Official docs, books & blogs' },
                        { id: 'projects', title: 'Build-First', desc: 'Hands-on projects & challenges' },
                      ].map((ls) => (
                        <button
                          key={ls.id}
                          type="button"
                          onClick={() => updateSection('preferences', { learningStyle: ls.id })}
                          className={`rounded-2xl border p-4 text-left transition ${
                            profile.preferences.learningStyle === ls.id
                              ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)]/12'
                              : 'border-[var(--border-glass)] bg-[var(--bg-subtle)] hover:bg-[var(--bg-subtle-hover)]'
                          }`}
                        >
                          <div className="text-sm font-bold">{ls.title}</div>
                          <div className="mt-1 text-xs text-[var(--text-secondary)]">{ls.desc}</div>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Validation / Server Errors */}
        {(validationError || errorMsg) && (
          <div
            role="alert"
            className="mt-5 flex items-center justify-between gap-2 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-2.5 text-sm text-rose-400"
          >
            <span>{validationError || errorMsg}</span>
            <button
              type="button"
              onClick={() => setValidationError('')}
              aria-label="Dismiss error"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Footer Controls */}
        <div className="mt-8 flex items-center justify-between border-t border-[var(--border-glass)] pt-5">
          <button
            type="button"
            onClick={() => setStep((s) => Math.max(0, s - 1))}
            disabled={step === 0}
            className="inline-flex items-center gap-2 rounded-xl border border-[var(--border-glass)] bg-[var(--bg-subtle)] px-4 py-2.5 text-sm font-medium transition hover:bg-[var(--bg-subtle-hover)] disabled:opacity-40"
          >
            <ArrowLeft className="h-4 w-4" />
            Back
          </button>

          <button
            type="button"
            onClick={handleNext}
            className="btn-primary-glow inline-flex items-center gap-2 rounded-xl px-6 py-2.5 text-sm font-semibold"
          >
            {step === stepTitles.length - 1 ? (
              <>
                <Rocket className="h-4 w-4" />
                Generate AI Roadmap
              </>
            ) : (
              <>
                Next Step
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>
        </div>
      </div>
    </section>
  );
}
