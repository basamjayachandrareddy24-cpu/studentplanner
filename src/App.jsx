import { lazy, Suspense, useEffect, useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import AuroraCanvas from './components/AuroraCanvas';
import Navbar from './components/Navbar';
import HeroLanding from './components/HeroLanding';
import OnboardingWizard, { DEMO_SAMPLE_PROFILE } from './components/OnboardingWizard';
import ThinkingLoader from './components/ThinkingLoader';
import CareerChatWidget from './components/CareerChatWidget';
import { AuthModal, PrivacyModal } from './components/Modals';

const ResultsDashboard = lazy(() => import('./components/ResultsDashboard'));

function AppShell() {
  const { savedRoadmaps, addSavedRoadmap } = useApp();
  const [view, setView] = useState(() => (savedRoadmaps.length > 0 ? 'landing' : 'landing'));
  const [generatingRole, setGeneratingRole] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [aiHealth, setAiHealth] = useState(null);
  const [privacyOpen, setPrivacyOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);

  // Check backend health & decode shared roadmap URL hash if present
  useEffect(() => {
    fetch('/api/health')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => setAiHealth(d))
      .catch(() => {});

    if (window.location.hash.startsWith('#share=')) {
      try {
        const encoded = window.location.hash.slice('#share='.length);
        const parsed = JSON.parse(decodeURIComponent(escape(atob(encoded))));
        if (parsed?.profile && parsed?.data) {
          addSavedRoadmap(parsed.profile, parsed.data);
          setView('dashboard');
          window.history.replaceState(null, '', window.location.pathname);
        }
      } catch {
        // Ignore malformed share hash
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleGenerateRoadmap = async (profile) => {
    setErrorMsg('');
    setGeneratingRole(profile.ambition?.dreamCareer || 'your target career');
    setView('loading');

    try {
      const res = await fetch('/api/roadmap/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(profile),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Could not generate roadmap.');
      }
      addSavedRoadmap(profile, data);
      setView('dashboard');
    } catch (err) {
      setErrorMsg(err.message || 'Generation failed. Please check your inputs and retry.');
      setView('wizard');
    }
  };

  return (
    <div className="relative min-h-screen">
      <AuroraCanvas showVideo={view === 'landing'} />

      <Navbar
        currentView={view}
        onNavigate={(next) => {
          setErrorMsg('');
          setView(next);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onOpenPrivacy={() => setPrivacyOpen(true)}
        onOpenAuth={() => setAuthOpen(true)}
      />

      <main id="main-content" className="pb-20">
        {view === 'landing' && (
          <HeroLanding
            aiHealth={aiHealth}
            onStartWizard={() => setView('wizard')}
            onRunDemo={() => handleGenerateRoadmap(DEMO_SAMPLE_PROFILE)}
          />
        )}

        {view === 'wizard' && (
          <OnboardingWizard onSubmit={handleGenerateRoadmap} errorMsg={errorMsg} />
        )}

        {view === 'loading' && <ThinkingLoader targetRole={generatingRole} />}

        {view === 'dashboard' && (
          <Suspense fallback={<ThinkingLoader targetRole="your dashboard" />}>
            <ResultsDashboard onNewRoadmap={() => setView('wizard')} />
          </Suspense>
        )}
      </main>

      <CareerChatWidget />

      <PrivacyModal
        open={privacyOpen}
        onClose={() => setPrivacyOpen(false)}
        onCleared={() => setView('landing')}
      />
      <AuthModal open={authOpen} onClose={() => setAuthOpen(false)} />
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppShell />
    </AppProvider>
  );
}
