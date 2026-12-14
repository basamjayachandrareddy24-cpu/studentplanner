import { useState } from 'react';
import {
  Award,
  CheckCircle2,
  FileCheck2,
  FileText,
  Flame,
  HelpCircle,
  Loader2,
  Mic,
  Printer,
  Send,
  Sparkles,
  Trophy,
} from 'lucide-react';
import { BADGE_CATALOG, useApp } from '../../context/AppContext';

export default function CareerToolsTab({ roadmapEntry }) {
  const { gamification, awardProgress } = useApp();
  const targetRole = roadmapEntry.data?.meta?.targetRole || 'Software Engineer';
  const skills = roadmapEntry.profile?.skills?.selected || [];

  const [activeTool, setActiveTool] = useState('quiz');

  // Quiz State
  const [quizLoading, setQuizLoading] = useState(false);
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);

  // Mock Interview State
  const interviewPrompts = [
    `Tell me about a challenging technical problem you solved while preparing for ${targetRole}.`,
    `How would you design and validate a scalable API workflow for a high-traffic ${targetRole} application?`,
    `Describe a time you had to learn an unfamiliar tool quickly to meet a deadline.`,
  ];
  const [selectedQ, setSelectedQ] = useState(interviewPrompts[0]);
  const [interviewAnswer, setInterviewAnswer] = useState('');
  const [interviewLoading, setInterviewLoading] = useState(false);
  const [interviewFeedback, setInterviewFeedback] = useState(null);

  // Resume Analyzer & Builder State
  const [resumeMode, setResumeMode] = useState('analyze');
  const [resumeText, setResumeText] = useState(
    roadmapEntry.profile?.resume?.text ||
      `${roadmapEntry.profile?.basic?.name || 'Candidate'}\nTarget: ${targetRole}\nEducation: ${roadmapEntry.profile?.education?.courseBranch || 'Computer Science'} (${roadmapEntry.profile?.education?.score || '8.4 CGPA'})\nSkills: ${skills.map((s) => s.name).join(', ')}\nProjects: ${roadmapEntry.profile?.skills?.projects || 'Built responsive web tools and Python automation scripts.'}`
  );
  const [resumeLoading, setResumeLoading] = useState(false);
  const [resumeResult, setResumeResult] = useState(null);

  const [builder, setBuilder] = useState({
    fullName: roadmapEntry.profile?.basic?.name || 'Your Name',
    headline: targetRole,
    email: 'you@example.com',
    location: roadmapEntry.profile?.basic?.country || 'India',
    summary: roadmapEntry.data?.meta?.summary || '',
    education: `${roadmapEntry.profile?.education?.courseBranch || 'B.Tech CS'} — ${roadmapEntry.profile?.education?.institution || 'University'} (${roadmapEntry.profile?.education?.score || '8.5 CGPA'})`,
    skillsLine: skills.map((s) => s.name).join(' · '),
    projectBullet:
      roadmapEntry.data?.portfolioProjects?.[0]?.resumeImpact ||
      'Built production-ready applications with automated validation and high Lighthouse scores.',
  });

  const handleLoadQuiz = async () => {
    setQuizLoading(true);
    setQuizSubmitted(false);
    setAnswers({});
    try {
      const res = await fetch('/api/quiz', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ skills, targetRole }),
      });
      const data = await res.json();
      setQuestions(data.questions || []);
    } catch {
      setQuestions([]);
    } finally {
      setQuizLoading(false);
    }
  };

  const handleSubmitQuiz = () => {
    setQuizSubmitted(true);
    const correctCount = questions.filter((q) => answers[q.id] === q.correctIndex).length;
    if (correctCount >= Math.ceil(questions.length / 2)) {
      awardProgress(50, 'quiz-verified', {
        quizzesPassed: (gamification.quizzesPassed || 0) + 1,
      });
    } else {
      awardProgress(15);
    }
  };

  const handleEvaluateInterview = async () => {
    if (interviewAnswer.trim().length < 10) return;
    setInterviewLoading(true);
    try {
      const res = await fetch('/api/interview/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: selectedQ,
          answer: interviewAnswer,
          targetRole,
        }),
      });
      const data = await res.json();
      setInterviewFeedback(data);
      awardProgress(45, 'interview-ready', {
        interviewsCompleted: (gamification.interviewsCompleted || 0) + 1,
      });
    } finally {
      setInterviewLoading(false);
    }
  };

  const handleAnalyzeResume = async () => {
    if (resumeText.trim().length < 30) return;
    setResumeLoading(true);
    try {
      const res = await fetch('/api/resume/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ resumeText, targetRole }),
      });
      const data = await res.json();
      setResumeResult(data);
      awardProgress(40, 'ats-master');
    } finally {
      setResumeLoading(false);
    }
  };

  const toolTabs = [
    { id: 'quiz', label: 'Skill Validation Quiz', icon: HelpCircle },
    { id: 'interview', label: 'Mock Interview Coach', icon: Mic },
    { id: 'resume', label: 'Resume Analyzer & Builder', icon: FileText },
    { id: 'badges', label: 'Streaks & Badges', icon: Trophy },
  ];

  const quizScore = questions.filter((q) => answers[q.id] === q.correctIndex).length;

  return (
    <div className="space-y-6">
      {/* Sub-navigation */}
      <div className="flex flex-wrap gap-2">
        {toolTabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeTool === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTool(tab.id)}
              className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-semibold transition ${
                active
                  ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)]/12 text-[var(--accent-primary)]'
                  : 'border-[var(--border-glass)] bg-[var(--bg-subtle)] hover:bg-[var(--bg-subtle-hover)]'
              }`}
            >
              <Icon className="h-4 w-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* 1. Skill Validation Mini-Quiz */}
      {activeTool === 'quiz' && (
        <div className="glass-panel rounded-3xl p-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h3 className="text-lg font-bold">Skill Assessment Mini-Quiz</h3>
              <p className="mt-1 text-xs text-[var(--text-secondary)]">
                Validate your self-rated skills for <strong>{targetRole}</strong> and earn +50 XP.
              </p>
            </div>
            <button
              type="button"
              onClick={handleLoadQuiz}
              disabled={quizLoading}
              className="btn-primary-glow inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold"
            >
              {quizLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
              {questions.length ? 'Regenerate Quiz' : 'Start Skill Quiz'}
            </button>
          </div>

          {questions.length > 0 && (
            <div className="mt-6 space-y-5">
              {questions.map((q, qIdx) => (
                <div
                  key={q.id}
                  className="rounded-2xl border border-[var(--border-glass)] bg-[var(--bg-subtle)] p-4"
                >
                  <div className="text-xs font-semibold text-[var(--accent-cyan)]">
                    Q{qIdx + 1} · {q.skill}
                  </div>
                  <p className="mt-1 text-sm font-semibold">{q.question}</p>
                  <div className="mt-3 grid gap-2 sm:grid-cols-2">
                    {q.options.map((opt, idx) => {
                      const chosen = answers[q.id] === idx;
                      const isCorrect = idx === q.correctIndex;
                      let stateClass = 'border-[var(--border-glass)] bg-[var(--bg-elevated)]';
                      if (quizSubmitted) {
                        if (isCorrect) stateClass = 'border-emerald-500 bg-emerald-500/15';
                        else if (chosen) stateClass = 'border-rose-500 bg-rose-500/15';
                      } else if (chosen) {
                        stateClass = 'border-[var(--accent-primary)] bg-[var(--accent-primary)]/12';
                      }
                      return (
                        <button
                          key={idx}
                          type="button"
                          disabled={quizSubmitted}
                          onClick={() => setAnswers((p) => ({ ...p, [q.id]: idx }))}
                          className={`rounded-xl border px-3.5 py-2.5 text-left text-xs transition ${stateClass}`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                  {quizSubmitted && (
                    <p className="mt-2.5 text-xs text-[var(--text-secondary)]">
                      <strong>Explanation:</strong> {q.explanation}
                    </p>
                  )}
                </div>
              ))}

              {!quizSubmitted ? (
                <button
                  type="button"
                  onClick={handleSubmitQuiz}
                  className="btn-primary-glow rounded-xl px-5 py-2.5 text-xs font-semibold"
                >
                  Submit Quiz Answers
                </button>
              ) : (
                <div className="rounded-2xl border border-emerald-500/35 bg-emerald-500/10 p-4 text-sm font-semibold">
                  You scored {quizScore} / {questions.length}! (+{quizScore >= 2 ? 50 : 15} XP awarded)
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* 2. Mock Interview Coach */}
      {activeTool === 'interview' && (
        <div className="glass-panel rounded-3xl p-6 space-y-5">
          <div>
            <h3 className="text-lg font-bold">Mock Interview Practice with AI Feedback</h3>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">
              Choose a prompt, type your STAR-method response, and get structured recruiter feedback.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {interviewPrompts.map((p, i) => (
              <button
                key={i}
                type="button"
                onClick={() => {
                  setSelectedQ(p);
                  setInterviewFeedback(null);
                }}
                className={`rounded-xl border px-3 py-2 text-left text-xs transition ${
                  selectedQ === p
                    ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)]/12 text-[var(--accent-primary)]'
                    : 'border-[var(--border-glass)] bg-[var(--bg-subtle)]'
                }`}
              >
                Prompt {i + 1}
              </button>
            ))}
          </div>

          <div className="rounded-2xl border border-[var(--border-glass)] bg-[var(--bg-subtle)] p-4 text-sm font-medium">
            “{selectedQ}”
          </div>

          <div>
            <label htmlFor="mock-answer" className="mb-1.5 block text-xs font-semibold">
              Your Response
            </label>
            <textarea
              id="mock-answer"
              rows={4}
              value={interviewAnswer}
              onChange={(e) => setInterviewAnswer(e.target.value)}
              placeholder="Explain the Situation, Task, Action, and measurable Result..."
              className="w-full rounded-2xl border border-[var(--border-glass)] bg-[var(--bg-subtle)] p-4 text-sm"
            />
          </div>

          <button
            type="button"
            onClick={handleEvaluateInterview}
            disabled={interviewLoading || interviewAnswer.trim().length < 10}
            className="btn-primary-glow inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-semibold disabled:opacity-50"
          >
            {interviewLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
            Evaluate My Answer
          </button>

          {interviewFeedback && (
            <div className="grid gap-4 rounded-2xl border border-[var(--border-glow)] bg-[var(--bg-subtle)] p-5 md:grid-cols-2">
              <div className="space-y-3">
                <div className="font-mono-num text-2xl font-bold text-[var(--accent-cyan)]">
                  Score: {interviewFeedback.score}/100
                </div>
                <div>
                  <div className="text-xs font-bold text-emerald-400">Strengths</div>
                  <ul className="mt-1 list-disc pl-4 text-xs text-[var(--text-secondary)]">
                    {(interviewFeedback.strengths || []).map((s, i) => (
                      <li key={i}>{s}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <div className="text-xs font-bold text-amber-400">Improvements</div>
                  <ul className="mt-1 list-disc pl-4 text-xs text-[var(--text-secondary)]">
                    {(interviewFeedback.improvements || []).map((s, i) => (
                      <li key={i}>{s}</li>
                    ))}
                  </ul>
                </div>
              </div>
              <div className="space-y-3 text-xs">
                <div>
                  <div className="font-bold text-[var(--accent-violet)]">Sample Strong Answer</div>
                  <p className="mt-1 leading-relaxed text-[var(--text-secondary)]">
                    {interviewFeedback.sampleStrongAnswer}
                  </p>
                </div>
                <div className="rounded-xl border border-[var(--border-glass)] bg-[var(--bg-elevated)] p-3">
                  <span className="font-bold">Follow-up:</span> {interviewFeedback.followUpQuestion}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* 3. Resume Analyzer & Builder */}
      {activeTool === 'resume' && (
        <div className="glass-panel rounded-3xl p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-lg font-bold">ATS Resume Analyzer & Quick Builder</h3>
              <p className="mt-1 text-xs text-[var(--text-secondary)]">
                Check keyword alignment for <strong>{targetRole}</strong> or assemble a clean printable resume.
              </p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setResumeMode('analyze')}
                className={`rounded-xl border px-3 py-1.5 text-xs font-semibold ${
                  resumeMode === 'analyze'
                    ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)]/12 text-[var(--accent-primary)]'
                    : 'border-[var(--border-glass)] bg-[var(--bg-subtle)]'
                }`}
              >
                Analyzer
              </button>
              <button
                type="button"
                onClick={() => setResumeMode('build')}
                className={`rounded-xl border px-3 py-1.5 text-xs font-semibold ${
                  resumeMode === 'build'
                    ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)]/12 text-[var(--accent-primary)]'
                    : 'border-[var(--border-glass)] bg-[var(--bg-subtle)]'
                }`}
              >
                Resume Builder
              </button>
            </div>
          </div>

          {resumeMode === 'analyze' ? (
            <div className="space-y-4">
              <textarea
                rows={6}
                value={resumeText}
                onChange={(e) => setResumeText(e.target.value)}
                aria-label="Paste your resume text"
                className="w-full rounded-2xl border border-[var(--border-glass)] bg-[var(--bg-subtle)] p-4 font-mono text-xs"
              />
              <button
                type="button"
                onClick={handleAnalyzeResume}
                disabled={resumeLoading || resumeText.trim().length < 30}
                className="btn-primary-glow inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-semibold"
              >
                {resumeLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <FileCheck2 className="h-4 w-4" />
                )}
                Run ATS & Impact Check
              </button>

              {resumeResult && (
                <div className="grid gap-4 rounded-2xl border border-[var(--border-glow)] bg-[var(--bg-subtle)] p-5 md:grid-cols-2">
                  <div className="space-y-3">
                    <div className="font-mono-num text-2xl font-bold text-emerald-400">
                      ATS Match: {resumeResult.atsScore}%
                    </div>
                    <div className="text-xs">
                      <span className="font-bold text-emerald-400">Matched Keywords: </span>
                      {(resumeResult.matchedKeywords || []).join(', ')}
                    </div>
                    <div className="text-xs">
                      <span className="font-bold text-amber-400">Suggested Keywords to Add: </span>
                      {(resumeResult.missingKeywords || []).join(', ')}
                    </div>
                  </div>
                  <div className="space-y-2 text-xs">
                    <div className="font-bold text-[var(--accent-cyan)]">AI-Rewritten Impact Bullets</div>
                    <ul className="list-disc space-y-1 pl-4 text-[var(--text-secondary)]">
                      {(resumeResult.improvedBullets || []).map((b, i) => (
                        <li key={i}>{b}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="grid gap-6 lg:grid-cols-2">
              <div className="space-y-3 text-xs">
                {[
                  { key: 'fullName', label: 'Full Name' },
                  { key: 'headline', label: 'Target Headline' },
                  { key: 'email', label: 'Email / Links' },
                  { key: 'education', label: 'Education' },
                  { key: 'skillsLine', label: 'Skills' },
                ].map((f) => (
                  <div key={f.key}>
                    <label className="mb-1 block font-semibold">{f.label}</label>
                    <input
                      type="text"
                      value={builder[f.key]}
                      onChange={(e) => setBuilder((p) => ({ ...p, [f.key]: e.target.value }))}
                      className="w-full rounded-xl border border-[var(--border-glass)] bg-[var(--bg-subtle)] px-3 py-2"
                    />
                  </div>
                ))}
                <div>
                  <label className="mb-1 block font-semibold">Key Project Impact Bullet</label>
                  <textarea
                    rows={2}
                    value={builder.projectBullet}
                    onChange={(e) => setBuilder((p) => ({ ...p, projectBullet: e.target.value }))}
                    className="w-full rounded-xl border border-[var(--border-glass)] bg-[var(--bg-subtle)] px-3 py-2"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="btn-primary-glow inline-flex items-center gap-2 rounded-xl px-4 py-2 font-semibold"
                >
                  <Printer className="h-4 w-4" />
                  Print / Save Resume as PDF
                </button>
              </div>

              {/* Clean Live Resume Sheet Preview */}
              <div className="rounded-2xl border border-slate-300 bg-white p-6 text-slate-900 shadow-sm">
                <h4 className="text-xl font-bold">{builder.fullName}</h4>
                <p className="text-xs font-semibold text-sky-700">
                  {builder.headline} · {builder.location} · {builder.email}
                </p>
                <hr className="my-3 border-slate-200" />
                <div className="space-y-3 text-xs">
                  <div>
                    <div className="font-bold uppercase tracking-wider text-slate-500">Summary</div>
                    <p className="mt-1 leading-relaxed">{builder.summary}</p>
                  </div>
                  <div>
                    <div className="font-bold uppercase tracking-wider text-slate-500">Education</div>
                    <p className="mt-1">{builder.education}</p>
                  </div>
                  <div>
                    <div className="font-bold uppercase tracking-wider text-slate-500">Skills</div>
                    <p className="mt-1">{builder.skillsLine}</p>
                  </div>
                  <div>
                    <div className="font-bold uppercase tracking-wider text-slate-500">
                      Featured Impact
                    </div>
                    <p className="mt-1">• {builder.projectBullet}</p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* 4. Gamification & Badges */}
      {activeTool === 'badges' && (
        <div className="glass-panel rounded-3xl p-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h3 className="text-lg font-bold">Career Streaks & Achievement Badges</h3>
              <p className="mt-1 text-xs text-[var(--text-secondary)]">
                Complete roadmap tasks, pass quizzes, and practice mock interviews to level up.
              </p>
            </div>
            <div className="flex items-center gap-3">
              <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 px-4 py-2 text-center">
                <div className="font-mono-num flex items-center gap-1 text-lg font-bold text-amber-400">
                  <Flame className="h-4 w-4" />
                  {gamification.streak}d
                </div>
                <div className="text-[10px] uppercase text-[var(--text-secondary)]">Streak</div>
              </div>
              <div className="rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-subtle)] px-4 py-2 text-center">
                <div className="font-mono-num text-lg font-bold text-[var(--accent-primary)]">
                  {gamification.xp} XP
                </div>
                <div className="text-[10px] uppercase text-[var(--text-secondary)]">
                  Level {Math.floor(gamification.xp / 150) + 1}
                </div>
              </div>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {BADGE_CATALOG.map((badge) => {
              const unlocked = gamification.badges.includes(badge.id);
              return (
                <div
                  key={badge.id}
                  className={`rounded-2xl border p-4 transition ${
                    unlocked
                      ? 'border-emerald-500/40 bg-emerald-500/10'
                      : 'border-[var(--border-glass)] bg-[var(--bg-subtle)] opacity-60'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <Award
                      className={`h-6 w-6 ${unlocked ? 'text-emerald-400' : 'text-[var(--text-muted)]'}`}
                    />
                    {unlocked && <CheckCircle2 className="h-4 w-4 text-emerald-400" />}
                  </div>
                  <div className="mt-3 text-sm font-bold">{badge.name}</div>
                  <div className="mt-1 text-xs text-[var(--text-secondary)]">{badge.desc}</div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
