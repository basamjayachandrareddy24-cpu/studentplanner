import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Circle,
  Clock,
  ExternalLink,
  Newspaper,
  Rocket,
  Sparkles,
  Target,
  Zap,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

export default function RoadmapTimelineTab({ roadmapEntry }) {
  const { completedTasksByRoadmap, toggleTaskCompleted } = useApp();
  const completedIds = completedTasksByRoadmap[roadmapEntry.id] || [];
  const { roadmap = [], skillGap = {}, latestNewsAndFastTrack } = roadmapEntry.data;
  const [expandedPhases, setExpandedPhases] = useState(() =>
    roadmap.reduce((acc, p) => ({ ...acc, [p.id]: true }), {})
  );

  const togglePhase = (phaseId) => {
    setExpandedPhases((prev) => ({ ...prev, [phaseId]: !prev[phaseId] }));
  };

  const allTasks = roadmap.flatMap((p) =>
    (p.milestones || []).flatMap((m) => m.tasks || [])
  );
  const doneCount = allTasks.filter((t) => completedIds.includes(t.id)).length;
  const progressPct = allTasks.length ? Math.round((doneCount / allTasks.length) * 100) : 0;

  return (
    <div className="space-y-8">
      {/* Overall Progress & Skill-Gap Matrix */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Progress Ring / Bar */}
        <div className="glass-panel rounded-3xl p-6 lg:col-span-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-[var(--accent-cyan)]">
              Execution Progress
            </span>
            <span className="font-mono-num text-2xl font-bold">{progressPct}%</span>
          </div>
          <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-[var(--bg-subtle-hover)]">
            <motion.div
              className="h-full rounded-full bg-[var(--accent-primary)]"
              initial={{ width: 0 }}
              animate={{ width: `${progressPct}%` }}
              transition={{ duration: 0.5 }}
            />
          </div>
          <p className="mt-3 text-xs text-[var(--text-secondary)]">
            <strong className="font-mono-num text-[var(--text-primary)]">
              {doneCount} / {allTasks.length}
            </strong>{' '}
            tasks completed · Saved automatically in your browser.
          </p>

          {roadmapEntry.data.meta?.motivationalNote && (
            <div className="mt-5 rounded-xl border border-[var(--border-glass)] bg-[var(--bg-subtle)] p-3.5 text-xs leading-relaxed">
              <Sparkles className="mr-1.5 inline h-3.5 w-3.5 text-[var(--accent-primary)]" />
              {roadmapEntry.data.meta.motivationalNote}
            </div>
          )}
        </div>

        {/* Skill-Gap Analysis */}
        <div className="glass-panel rounded-3xl p-6 lg:col-span-8">
          <div className="flex items-center gap-2">
            <Target className="h-5 w-5 text-[var(--accent-violet)]" />
            <h3 className="text-lg font-bold">Skill-Gap Matrix</h3>
          </div>

          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <div className="rounded-2xl border border-emerald-500/25 bg-emerald-500/5 p-4">
              <div className="mb-2.5 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-400">
                <CheckCircle2 className="h-4 w-4" />
                Skills You Have ({skillGap.skillsYouHave?.length || 0})
              </div>
              <div className="space-y-2">
                {(skillGap.skillsYouHave || []).map((skill) => (
                  <div
                    key={skill.name}
                    className="rounded-xl border border-[var(--border-glass)] bg-[var(--bg-elevated)] px-3 py-2 text-xs"
                  >
                    <div className="flex items-center justify-between font-semibold">
                      <span>{skill.name}</span>
                      <span className="rounded-md bg-emerald-500/15 px-2 py-0.5 text-[10px] text-emerald-400">
                        {skill.level}
                      </span>
                    </div>
                    <p className="mt-1 text-[11px] text-[var(--text-secondary)]">
                      {skill.relevance}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-amber-500/25 bg-amber-500/5 p-4">
              <div className="mb-2.5 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-400">
                <AlertTriangle className="h-4 w-4" />
                Skills You Need ({skillGap.skillsYouNeed?.length || 0})
              </div>
              <div className="space-y-2">
                {(skillGap.skillsYouNeed || []).map((gap) => (
                  <div
                    key={gap.name}
                    className="rounded-xl border border-[var(--border-glass)] bg-[var(--bg-elevated)] px-3 py-2 text-xs"
                  >
                    <div className="flex items-center justify-between gap-2 font-semibold">
                      <span>{gap.name}</span>
                      <span
                        className={`shrink-0 rounded-md px-2 py-0.5 text-[10px] ${
                          gap.priority === 'High'
                            ? 'bg-rose-500/15 text-rose-400'
                            : gap.priority === 'Medium'
                              ? 'bg-amber-500/15 text-amber-400'
                              : 'bg-[var(--bg-subtle)] text-[var(--accent-secondary)]'
                        }`}
                      >
                        {gap.priority}
                      </span>
                    </div>
                    <p className="mt-1 text-[11px] text-[var(--text-secondary)]">
                      Target: {gap.targetLevel} · {gap.reason}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Current AI Generation & Latest News Fast-Track */}
      {latestNewsAndFastTrack && (
        <div className="glass-panel-strong rounded-3xl border border-[var(--border-glow)] p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Rocket className="h-5 w-5 text-[var(--accent-cyan)]" />
              <h3 className="text-lg font-bold">
                Current AI Generation & Latest News Fast-Track
              </h3>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-3 py-1 text-[11px] font-semibold text-emerald-400">
              <Zap className="h-3.5 w-3.5" />
              {latestNewsAndFastTrack.isLiveSearchGrounded
                ? 'Live Google Search Grounded'
                : latestNewsAndFastTrack.currentDateContext}
            </span>
          </div>

          <p className="mt-3 rounded-2xl border border-[var(--border-glass)] bg-[var(--bg-subtle)] p-4 text-sm leading-relaxed">
            <strong className="text-[var(--accent-cyan)]">Fast-Track Shortcut: </strong>
            {latestNewsAndFastTrack.fastTrackStrategy}
          </p>

          <div className="mt-5 grid gap-4 lg:grid-cols-2">
            <div className="space-y-2.5">
              <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[var(--accent-violet)]">
                <Newspaper className="h-4 w-4" />
                Latest Industry & Hiring Signals
              </div>
              {(latestNewsAndFastTrack.latestIndustryNews || []).map((news, idx) => (
                <div
                  key={idx}
                  className="rounded-2xl border border-[var(--border-glass)] bg-[var(--bg-subtle)] p-3.5 text-xs"
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-bold text-[var(--text-primary)]">{news.headline}</span>
                    <span className="shrink-0 rounded-md bg-[var(--bg-elevated)] px-2 py-0.5 text-[10px] font-medium text-[var(--accent-secondary)]">
                      {news.dateLabel}
                    </span>
                  </div>
                  <p className="mt-1 text-[var(--text-secondary)]">{news.impactOnUser}</p>
                  <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                    <span className="font-semibold text-emerald-400">
                      Action: {news.actionToTake}
                    </span>
                    {news.url && (
                      <a
                        href={news.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--accent-cyan)] hover:underline"
                      >
                        Verify News <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <div className="space-y-2.5">
              <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[var(--accent-cyan)]">
                <Sparkles className="h-4 w-4" />
                Modern AI-Era Accelerators to Reach Your Goal Faster
              </div>
              {(latestNewsAndFastTrack.aiEraAccelerators || []).map((acc, idx) => (
                <div
                  key={idx}
                  className="rounded-2xl border border-[var(--border-glass)] bg-[var(--bg-subtle)] p-3.5 text-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold">{acc.toolOrSkill}</span>
                    <span className="font-mono-num rounded-md bg-[var(--bg-elevated)] px-2 py-0.5 text-[10px] font-semibold text-[var(--accent-primary)]">
                      {acc.timeSavedOrBoost}
                    </span>
                  </div>
                  <p className="mt-1 text-[var(--text-secondary)]">{acc.whyNow}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Interactive Timeline */}
      <div className="space-y-5">
        <h3 className="text-xl font-bold">Interactive Career Roadmap Timeline</h3>

        <div className="relative space-y-6 before:absolute before:bottom-4 before:left-5 before:top-4 before:hidden before:w-px before:bg-[var(--border-strong)] sm:before:block">
          {roadmap.map((phase) => {
            const phaseTasks = (phase.milestones || []).flatMap((m) => m.tasks || []);
            const phaseDone = phaseTasks.filter((t) => completedIds.includes(t.id)).length;
            const phasePct = phaseTasks.length
              ? Math.round((phaseDone / phaseTasks.length) * 100)
              : 0;
            const expanded = expandedPhases[phase.id] !== false;

            return (
              <div key={phase.id} className="relative sm:pl-14">
                {/* Timeline Node */}
                <div className="font-mono-num absolute left-1 top-6 hidden h-8 w-8 items-center justify-center rounded-full border-2 border-[var(--accent-cyan)] bg-[var(--bg-canvas)] text-xs font-bold text-[var(--accent-cyan)] shadow-md sm:flex">
                  {phase.phaseNumber}
                </div>

                <div className="neon-border-card rounded-3xl p-5 sm:p-6">
                  <button
                    type="button"
                    onClick={() => togglePhase(phase.id)}
                    aria-expanded={expanded}
                    className="flex w-full items-start justify-between gap-4 text-left"
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono-num rounded-full bg-[var(--bg-subtle)] px-2.5 py-0.5 text-xs font-semibold text-[var(--accent-primary)]">
                          Phase {phase.phaseNumber}
                        </span>
                        <span className="flex items-center gap-1 text-xs text-[var(--text-secondary)]">
                          <Clock className="h-3.5 w-3.5" />
                          {phase.duration}
                        </span>
                        <span className="font-mono-num text-xs font-semibold text-emerald-400">
                          {phasePct}% done
                        </span>
                      </div>
                      <h4 className="mt-2 text-lg font-bold sm:text-xl">{phase.title}</h4>
                      <p className="mt-1 text-sm text-[var(--text-secondary)]">{phase.objective}</p>
                    </div>
                    <span className="mt-1 rounded-xl bg-[var(--bg-subtle)] p-2">
                      {expanded ? (
                        <ChevronUp className="h-4 w-4" />
                      ) : (
                        <ChevronDown className="h-4 w-4" />
                      )}
                    </span>
                  </button>

                  {expanded && (
                    <div className="mt-5 grid gap-4 md:grid-cols-2">
                      {(phase.milestones || []).map((milestone) => (
                        <div
                          key={milestone.id}
                          className="rounded-2xl border border-[var(--border-glass)] bg-[var(--bg-subtle)] p-4"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <h5 className="text-sm font-bold">{milestone.title}</h5>
                            <span className="font-mono-num shrink-0 text-[11px] text-[var(--text-secondary)]">
                              {milestone.duration}
                            </span>
                          </div>
                          <p className="mt-1 text-xs text-[var(--text-secondary)]">
                            Outcome: {milestone.outcome}
                          </p>

                          <ul className="mt-3 space-y-2">
                            {(milestone.tasks || []).map((task) => {
                              const checked = completedIds.includes(task.id);
                              return (
                                <li key={task.id}>
                                  <button
                                    type="button"
                                    onClick={() => toggleTaskCompleted(roadmapEntry.id, task.id)}
                                    className={`flex w-full items-start gap-2.5 rounded-xl border px-3 py-2 text-left text-xs transition ${
                                      checked
                                        ? 'border-emerald-500/35 bg-emerald-500/10 text-[var(--text-secondary)] line-through'
                                        : 'border-[var(--border-glass)] bg-[var(--bg-elevated)] hover:border-[var(--border-glow)]'
                                    }`}
                                  >
                                    {checked ? (
                                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                                    ) : (
                                      <Circle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--text-muted)]" />
                                    )}
                                    <span className="flex-1">
                                      <span className="block font-medium text-[var(--text-primary)]">
                                        {task.title}
                                      </span>
                                      <span className="mt-0.5 inline-flex items-center gap-2 text-[10px] text-[var(--text-secondary)]">
                                        <span className="uppercase">{task.type}</span> ·{' '}
                                        {task.duration}
                                      </span>
                                    </span>
                                  </button>
                                </li>
                              );
                            })}
                          </ul>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
