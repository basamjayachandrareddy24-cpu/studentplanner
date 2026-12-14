import { useState } from 'react';
import {
  Briefcase,
  Calendar,
  Check,
  Compass,
  Download,
  GraduationCap,
  LineChart,
  Plus,
  Printer,
  Share2,
  Sparkles,
  Wrench,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { exportRoadmapPdf } from '../utils/exportRoadmapPdf';
import RoadmapTimelineTab from './dashboard/RoadmapTimelineTab';
import CoursesTab from './dashboard/CoursesTab';
import InternshipsTab from './dashboard/InternshipsTab';
import WeeklyPlannerTab from './dashboard/WeeklyPlannerTab';
import MarketInsightsTab from './dashboard/MarketInsightsTab';
import CareerToolsTab from './dashboard/CareerToolsTab';

export default function ResultsDashboard({ onNewRoadmap }) {
  const { activeRoadmap, completedTasksByRoadmap, t } = useApp();
  const [activeTab, setActiveTab] = useState('roadmap');
  const [copiedShare, setCopiedShare] = useState(false);

  if (!activeRoadmap) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <div className="glass-panel rounded-3xl p-8">
          <h2 className="text-2xl font-bold">No Roadmap Selected Yet</h2>
          <p className="mt-2 text-sm text-[var(--text-secondary)]">
            Complete the 5-step onboarding wizard to generate your personalized career plan.
          </p>
          <button
            type="button"
            onClick={onNewRoadmap}
            className="btn-primary-glow mt-6 rounded-xl px-6 py-3 text-sm font-semibold"
          >
            Create Roadmap
          </button>
        </div>
      </div>
    );
  }

  const { data, profile } = activeRoadmap;
  const { meta = {} } = data;

  const handleShareLink = async () => {
    try {
      const payload = btoa(unescape(encodeURIComponent(JSON.stringify(activeRoadmap))));
      const shareUrl = `${window.location.origin}${window.location.pathname}#share=${payload}`;
      await navigator.clipboard.writeText(shareUrl);
      setCopiedShare(true);
      setTimeout(() => setCopiedShare(false), 2500);
    } catch {
      // Fallback if clipboard denied
      window.location.hash = '';
    }
  };

  const handleDownloadPdf = () => {
    const completedIds = completedTasksByRoadmap[activeRoadmap.id] || [];
    exportRoadmapPdf(activeRoadmap, completedIds);
  };

  const tabs = [
    { id: 'roadmap', label: t.tabs.roadmap, icon: Compass },
    { id: 'courses', label: t.tabs.courses, icon: GraduationCap },
    { id: 'internships', label: t.tabs.internships, icon: Briefcase },
    { id: 'planner', label: t.tabs.planner, icon: Calendar },
    { id: 'insights', label: t.tabs.insights, icon: LineChart },
    { id: 'tools', label: t.tabs.tools, icon: Wrench },
  ];

  return (
    <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      {/* Header Banner */}
      <div className="surface-card-strong rounded-2xl p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-3xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-glass)] bg-[var(--bg-subtle)] px-3 py-1 text-xs font-semibold text-[var(--accent-primary)]">
                <Sparkles className="h-3.5 w-3.5" />
                {data.isDemoMode ? 'Demo Engine Preview' : 'Gemini 3.8 Grounded Roadmap'}
              </span>
              <span className="font-mono-num rounded-full border border-[var(--border-glass)] bg-[var(--bg-subtle)] px-3 py-1 text-xs">
                {meta.estimatedTotalDuration}
              </span>
              <span className="rounded-full border border-[var(--border-glass)] bg-[var(--bg-subtle)] px-3 py-1 text-xs">
                {profile?.preferences?.weeklyHours} hrs/wk · {profile?.preferences?.budget}
              </span>
            </div>

            <h1 className="mt-3 text-2xl font-semibold sm:text-4xl">
              {meta.targetRole}
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
              {meta.summary}
            </p>
          </div>

          <div className="no-print flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleDownloadPdf}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-subtle)] px-3.5 py-2 text-xs font-semibold text-[var(--text-primary)] transition hover:bg-[var(--bg-subtle-hover)]"
            >
              <Download className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
              Download PDF
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-glass)] bg-[var(--bg-subtle)] px-3.5 py-2 text-xs font-semibold transition hover:bg-[var(--bg-subtle-hover)]"
            >
              <Printer className="h-3.5 w-3.5" />
              Print
            </button>
            <button
              type="button"
              onClick={handleShareLink}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-glass)] bg-[var(--bg-subtle)] px-3.5 py-2 text-xs font-semibold transition hover:bg-[var(--bg-subtle-hover)]"
            >
              {copiedShare ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-400" />
                  Link Copied
                </>
              ) : (
                <>
                  <Share2 className="h-3.5 w-3.5" />
                  Share Link
                </>
              )}
            </button>
            <button
              type="button"
              onClick={onNewRoadmap}
              className="btn-primary-glow inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold"
            >
              <Plus className="h-3.5 w-3.5" />
              New Roadmap
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div
          className="no-print mt-6 flex gap-2 overflow-x-auto border-t border-[var(--border-glass)] pt-4"
          role="tablist"
          aria-label="Dashboard sections"
        >
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex shrink-0 items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition ${
                  active
                    ? 'bg-[var(--bg-subtle-hover)] text-[var(--accent-primary)] ring-1 ring-[var(--border-strong)]'
                    : 'text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]'
                }`}
              >
                <Icon className="h-4 w-4" />
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Tab Body */}
      <div className="mt-8">
        {activeTab === 'roadmap' && <RoadmapTimelineTab roadmapEntry={activeRoadmap} />}
        {activeTab === 'courses' && <CoursesTab courses={data.courses} />}
        {activeTab === 'internships' && <InternshipsTab internships={data.internships} />}
        {activeTab === 'planner' && (
          <WeeklyPlannerTab
            weeklyPlan={data.weeklyPlan}
            weeklyHours={profile?.preferences?.weeklyHours}
            targetRole={meta.targetRole}
          />
        )}
        {activeTab === 'insights' && (
          <MarketInsightsTab
            marketInsights={data.marketInsights}
            portfolioProjects={data.portfolioProjects}
          />
        )}
        {activeTab === 'tools' && <CareerToolsTab roadmapEntry={activeRoadmap} />}
      </div>
    </section>
  );
}
