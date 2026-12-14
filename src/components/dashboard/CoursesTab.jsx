import { useMemo, useState } from 'react';
import { Clock, ExternalLink, Info, PlayCircle, Sparkles, Tag } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export default function CoursesTab({ courses = [] }) {
  const { t } = useApp();
  const [filter, setFilter] = useState('all');
  const [sortBy, setSortBy] = useState('relevance');

  const visibleCourses = useMemo(() => {
    const filtered =
      filter === 'all' ? courses : courses.filter((c) => c.category === filter);

    return [...filtered].sort((a, b) => {
      if (sortBy === 'price') return (a.priceNumeric ?? 0) - (b.priceNumeric ?? 0);
      if (sortBy === 'duration') return (a.durationHours ?? 0) - (b.durationHours ?? 0);
      return (b.relevanceScore ?? 0) - (a.relevanceScore ?? 0);
    });
  }, [courses, filter, sortBy]);

  const filterTabs = [
    { id: 'all', label: `All (${courses.length})` },
    { id: 'free', label: `Free (${courses.filter((c) => c.category === 'free').length})` },
    { id: 'paid', label: `Paid (${courses.filter((c) => c.category === 'paid').length})` },
    { id: 'youtube', label: `YouTube (${courses.filter((c) => c.category === 'youtube').length})` },
  ];

  return (
    <div className="space-y-6">
      {/* Filter + Sort Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Course category filters">
          {filterTabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={filter === tab.id}
              onClick={() => setFilter(tab.id)}
              className={`rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
                filter === tab.id
                  ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)]/12 text-[var(--accent-primary)]'
                  : 'border-[var(--border-glass)] bg-[var(--bg-subtle)] hover:bg-[var(--bg-subtle-hover)]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 text-xs">
          <label htmlFor="course-sort" className="text-[var(--text-secondary)]">
            Sort by:
          </label>
          <select
            id="course-sort"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="rounded-xl border border-[var(--border-glass)] bg-[var(--bg-subtle)] px-3 py-2 text-xs font-semibold"
          >
            <option value="relevance" className="bg-slate-900 text-slate-100">
              Best Relevance
            </option>
            <option value="price" className="bg-slate-900 text-slate-100">
              Price (Low to High)
            </option>
            <option value="duration" className="bg-slate-900 text-slate-100">
              Duration (Shortest First)
            </option>
          </select>
        </div>
      </div>

      {/* Verification Disclaimer */}
      <div className="flex items-start gap-2.5 rounded-2xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs text-[var(--text-secondary)]">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
        <span>{t.disclaimerBanner}</span>
      </div>

      {/* Course Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {visibleCourses.map((course) => {
          const isYouTube = course.category === 'youtube';
          return (
            <article
              key={course.id}
              className="neon-border-card flex flex-col justify-between rounded-3xl p-5"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                      isYouTube
                        ? 'bg-rose-500/15 text-rose-400'
                        : course.category === 'free'
                          ? 'bg-emerald-500/15 text-emerald-400'
                          : 'bg-[var(--bg-subtle)] text-[var(--accent-secondary)]'
                    }`}
                  >
                    {isYouTube && <PlayCircle className="h-3.5 w-3.5" />}
                    {course.platform}
                  </span>
                  <span className="font-mono-num text-xs font-bold text-[var(--accent-cyan)]">
                    {course.relevanceScore}% fit
                  </span>
                </div>

                <h3 className="mt-3 text-base font-bold leading-snug">{course.title}</h3>

                <div className="mt-3 flex flex-wrap gap-2 text-[11px] text-[var(--text-secondary)]">
                  <span className="inline-flex items-center gap-1 rounded-lg bg-[var(--bg-subtle)] px-2 py-1">
                    <Tag className="h-3 w-3" />
                    {course.priceLabel}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-lg bg-[var(--bg-subtle)] px-2 py-1">
                    <Clock className="h-3 w-3" />
                    {course.durationLabel}
                  </span>
                  <span className="rounded-lg bg-[var(--bg-subtle)] px-2 py-1">{course.level}</span>
                </div>

                <p className="mt-3 text-xs leading-relaxed text-[var(--text-secondary)]">
                  <Sparkles className="mr-1 inline h-3.5 w-3.5 text-[var(--accent-violet)]" />
                  {course.whyItFits}
                </p>
              </div>

              <a
                href={course.url}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-5 inline-flex items-center justify-center gap-2 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-subtle)] px-4 py-2.5 text-xs font-semibold text-[var(--accent-primary)] transition hover:bg-[var(--bg-subtle-hover)]"
              >
                <span>
                  {course.isVerifiedApiResult ? 'Open YouTube Video/Playlist' : `Search on ${course.platform}`}
                </span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </article>
          );
        })}
      </div>
    </div>
  );
}
