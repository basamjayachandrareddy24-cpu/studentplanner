import { Code2, DollarSign, Globe, TrendingUp } from 'lucide-react';

export default function MarketInsightsTab({ marketInsights = {}, portfolioProjects = [] }) {
  const { salaryRange = {}, demandGrowth, topLocations = [], topHiringIndustries = [], keyTrends = [] } =
    marketInsights;

  return (
    <div className="space-y-8">
      {/* Salary & Demand */}
      <div className="grid gap-4 md:grid-cols-4">
        {[
          { label: 'Entry Level', val: salaryRange.entry || '—', tone: 'text-[var(--accent-primary)]' },
          { label: 'Mid Career', val: salaryRange.mid || '—', tone: 'text-[var(--accent-secondary)]' },
          { label: 'Senior Track', val: salaryRange.senior || '—', tone: 'text-emerald-400' },
          { label: 'Market Demand', val: demandGrowth || 'Growing', tone: 'text-amber-400' },
        ].map((card) => (
          <div key={card.label} className="glass-panel rounded-2xl p-5">
            <div className="flex items-center justify-between text-xs text-[var(--text-secondary)]">
              <span>{card.label}</span>
              {card.label === 'Market Demand' ? (
                <TrendingUp className={`h-4 w-4 ${card.tone}`} />
              ) : (
                <DollarSign className={`h-4 w-4 ${card.tone}`} />
              )}
            </div>
            <div className={`font-mono-num mt-2 text-xl font-bold ${card.tone}`}>{card.val}</div>
          </div>
        ))}
      </div>

      {/* Hubs & Trends */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="glass-panel rounded-3xl p-6">
          <div className="flex items-center gap-2 text-base font-bold">
            <Globe className="h-4 w-4 text-[var(--accent-cyan)]" />
            Top Hiring Hubs & Industries
          </div>
          <div className="mt-4">
            <div className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              Locations
            </div>
            <div className="mt-2 flex flex-wrap gap-2">
              {topLocations.map((loc) => (
                <span
                  key={loc}
                  className="rounded-full border border-[var(--border-glass)] bg-[var(--bg-subtle)] px-3 py-1 text-xs"
                >
                  {loc}
                </span>
              ))}
            </div>
          </div>
          <div className="mt-4">
            <div className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              Industries Hiring
            </div>
            <div className="mt-2 flex flex-wrap gap-2">
              {topHiringIndustries.map((ind) => (
                <span
                  key={ind}
                  className="rounded-full border border-[var(--border-glass)] bg-[var(--bg-subtle)] px-3 py-1 text-xs font-medium text-[var(--accent-secondary)]"
                >
                  {ind}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="glass-panel rounded-3xl p-6">
          <div className="flex items-center gap-2 text-base font-bold">
            <TrendingUp className="h-4 w-4 text-emerald-400" />
            Key Market Signals
          </div>
          <ul className="mt-4 space-y-2.5 text-sm text-[var(--text-secondary)]">
            {keyTrends.map((trend, idx) => (
              <li key={idx} className="flex items-start gap-2.5">
                <span className="font-mono-num mt-0.5 text-xs font-bold text-[var(--accent-cyan)]">
                  0{idx + 1}
                </span>
                <span>{trend}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Portfolio Project Ideas */}
      <div>
        <h3 className="mb-4 flex items-center gap-2 text-xl font-bold">
          <Code2 className="h-5 w-5 text-[var(--accent-cyan)]" />
          Portfolio Projects Matched to Your Roadmap
        </h3>
        <div className="grid gap-4 md:grid-cols-3">
          {portfolioProjects.map((proj) => (
            <article key={proj.id} className="neon-border-card rounded-3xl p-5">
              <div className="flex items-center justify-between text-xs">
                <span className="rounded-full bg-[var(--bg-subtle)] px-2.5 py-0.5 font-semibold text-[var(--accent-primary)]">
                  {proj.difficulty}
                </span>
                <span className="font-mono-num text-[var(--text-secondary)]">
                  ~{proj.estimatedHours} hrs
                </span>
              </div>
              <h4 className="mt-3 text-base font-bold">{proj.title}</h4>
              <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                {proj.description}
              </p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {(proj.techStack || []).map((tech) => (
                  <span
                    key={tech}
                    className="rounded-md bg-[var(--bg-subtle)] px-2 py-0.5 font-mono-num text-[11px]"
                  >
                    {tech}
                  </span>
                ))}
              </div>
              <div className="mt-4 border-t border-[var(--border-glass)] pt-3 text-[11px] text-emerald-400">
                Resume Impact: {proj.resumeImpact}
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}
