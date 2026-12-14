import { Briefcase, CheckCircle2, ExternalLink, Info, MapPin, PlusCircle } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export default function InternshipsTab({ internships = [] }) {
  const { t } = useApp();

  return (
    <div className="space-y-6">
      <div className="flex items-start gap-2.5 rounded-2xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs text-[var(--text-secondary)]">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
        <span>
          {t.disclaimerBanner} Links below open live verified search queries on Internshala, LinkedIn,
          Unstop, and official portals instead of fabricated listings.
        </span>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        {internships.map((item) => (
          <article key={item.id} className="neon-border-card flex flex-col justify-between rounded-3xl p-6">
            <div>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--bg-subtle)] px-2.5 py-1 text-[11px] font-semibold text-[var(--accent-secondary)]">
                    <Briefcase className="h-3 w-3" />
                    {item.organizationType}
                  </span>
                  <h3 className="mt-2.5 text-lg font-bold">{item.role}</h3>
                </div>

                <div className="text-right">
                  <div className="font-mono-num text-2xl font-bold text-emerald-400">
                    {item.matchScore}%
                  </div>
                  <div className="text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                    Skill Match
                  </div>
                </div>
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-[var(--text-secondary)]">
                <span className="inline-flex items-center gap-1 rounded-lg bg-[var(--bg-subtle)] px-2.5 py-1">
                  <MapPin className="h-3.5 w-3.5 text-[var(--accent-cyan)]" />
                  {item.workMode}
                </span>
                {item.stipendOrRange && (
                  <span className="font-mono-num rounded-lg bg-[var(--bg-subtle)] px-2.5 py-1">
                    {item.stipendOrRange}
                  </span>
                )}
              </div>

              <p className="mt-3 text-xs leading-relaxed text-[var(--text-secondary)]">
                {item.whyGoodFit}
              </p>

              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-3">
                  <div className="mb-1.5 flex items-center gap-1 text-[11px] font-bold text-emerald-400">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Matched Skills
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {(item.skillsMatched || []).map((s) => (
                      <span
                        key={s}
                        className="rounded-md bg-[var(--bg-elevated)] px-2 py-0.5 text-[11px]"
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-3">
                  <div className="mb-1.5 flex items-center gap-1 text-[11px] font-bold text-amber-400">
                    <PlusCircle className="h-3.5 w-3.5" />
                    Add to Boost Match
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {(item.skillsToAdd || []).map((s) => (
                      <span
                        key={s}
                        className="rounded-md bg-[var(--bg-elevated)] px-2 py-0.5 text-[11px]"
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap gap-2 border-t border-[var(--border-glass)] pt-4">
              {(item.recommendedPlatforms || []).map((p) => (
                <a
                  key={p.name}
                  href={p.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-subtle)] px-3 py-2 text-xs font-semibold text-[var(--accent-primary)] transition hover:bg-[var(--bg-subtle-hover)]"
                >
                  <span>Apply on {p.name}</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
              ))}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
