import { Bell, Calendar, Clock } from 'lucide-react';

export default function WeeklyPlannerTab({ weeklyPlan = [], weeklyHours = 12, targetRole = '' }) {
  const downloadIcsReminder = () => {
    const now = new Date();
    const pad = (n) => String(n).padStart(2, '0');
    const stamp = `${now.getUTCFullYear()}${pad(now.getUTCMonth() + 1)}${pad(now.getUTCDate())}T090000Z`;
    const ics = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//PathFinder AI//Study Planner//EN',
      'BEGIN:VEVENT',
      `UID:pathfinder-${Date.now()}@local`,
      `DTSTAMP:${stamp}`,
      `DTSTART:${stamp}`,
      'RRULE:FREQ=WEEKLY;BYDAY=MO,WE,FR',
      `SUMMARY:PathFinder AI Study Block — ${targetRole}`,
      `DESCRIPTION:Stay on track with your ${weeklyHours} hrs/week roadmap.`,
      'DURATION:PT1H',
      'END:VEVENT',
      'END:VCALENDAR',
    ].join('\r\n');

    const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'pathfinder-study-reminders.ics';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="glass-panel flex flex-wrap items-center justify-between gap-4 rounded-3xl p-5">
        <div>
          <div className="flex items-center gap-2 text-sm font-bold">
            <Calendar className="h-4 w-4 text-[var(--accent-cyan)]" />
            <span>Personalized Weekly Study Schedule</span>
          </div>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            Balanced across <strong className="font-mono-num">{weeklyHours} hours/week</strong> based
            on your onboarding preferences.
          </p>
        </div>

        <button
          type="button"
          onClick={downloadIcsReminder}
          className="inline-flex items-center gap-2 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-subtle)] px-4 py-2 text-xs font-semibold text-[var(--accent-primary)] transition hover:bg-[var(--bg-subtle-hover)]"
        >
          <Bell className="h-3.5 w-3.5" />
          Export Calendar Reminders (.ics)
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {weeklyPlan.map((slot) => (
          <div key={slot.day} className="neon-border-card rounded-2xl p-4">
            <div className="flex items-center justify-between">
              <span className="font-display text-sm font-bold">{slot.day}</span>
              <span className="font-mono-num inline-flex items-center gap-1 rounded-full bg-[var(--bg-subtle)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--accent-primary)]">
                <Clock className="h-3 w-3" />
                {slot.durationHours}h
              </span>
            </div>
            <div className="mt-2 text-xs font-semibold text-[var(--accent-violet)]">{slot.focus}</div>
            <ul className="mt-3 space-y-1.5 text-xs text-[var(--text-secondary)]">
              {(slot.tasks || []).map((t, i) => (
                <li key={i} className="flex items-start gap-1.5">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent-emerald)]" />
                  <span>{t}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}
