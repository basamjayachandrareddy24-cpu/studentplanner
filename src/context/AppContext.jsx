import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { TRANSLATIONS } from '../i18n/translations';

const AppContext = createContext(null);

const STORAGE_KEYS = {
  theme: 'pathfinder-theme',
  language: 'pathfinder-lang',
  roadmaps: 'pathfinder-roadmaps',
  activeId: 'pathfinder-active-id',
  completedTasks: 'pathfinder-completed-tasks',
  gamification: 'pathfinder-gamification',
  userAuth: 'pathfinder-auth-user',
};

const DEFAULT_GAMIFICATION = {
  xp: 120,
  streak: 1,
  lastActiveDate: new Date().toISOString().slice(0, 10),
  badges: ['early-explorer'],
  quizzesPassed: 0,
  interviewsCompleted: 0,
};

export const BADGE_CATALOG = [
  { id: 'early-explorer', name: 'Orbit Initiated', desc: 'Launched PathFinder AI', icon: 'Rocket' },
  { id: 'roadmap-architect', name: 'Path Architect', desc: 'Generated your first AI roadmap', icon: 'Compass' },
  { id: 'task-crusher', name: 'Momentum Builder', desc: 'Completed 5 roadmap tasks', icon: 'CheckCircle2' },
  { id: 'quiz-verified', name: 'Skill Verified', desc: 'Passed a skill validation quiz', icon: 'Award' },
  { id: 'interview-ready', name: 'Voice of Confidence', desc: 'Completed a mock interview evaluation', icon: 'Mic' },
  { id: 'ats-master', name: 'ATS Ready', desc: 'Analyzed or built a tailored resume', icon: 'FileCheck2' },
];

function safeReadJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export function AppProvider({ children }) {
  const [themePreference, setThemePreference] = useState(() => {
    try {
      return localStorage.getItem(STORAGE_KEYS.theme) || 'system';
    } catch {
      return 'system';
    }
  });

  const [systemPrefersDark, setSystemPrefersDark] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(prefers-color-scheme: dark)').matches : true
  );

  const [language, setLanguage] = useState(() => {
    try {
      return localStorage.getItem(STORAGE_KEYS.language) || 'en';
    } catch {
      return 'en';
    }
  });

  const [savedRoadmaps, setSavedRoadmaps] = useState(() => safeReadJson(STORAGE_KEYS.roadmaps, []));
  const [activeRoadmapId, setActiveRoadmapId] = useState(() => {
    try {
      return localStorage.getItem(STORAGE_KEYS.activeId) || null;
    } catch {
      return null;
    }
  });

  const [completedTasksByRoadmap, setCompletedTasksByRoadmap] = useState(() =>
    safeReadJson(STORAGE_KEYS.completedTasks, {})
  );
  const [gamification, setGamification] = useState(() =>
    safeReadJson(STORAGE_KEYS.gamification, DEFAULT_GAMIFICATION)
  );
  const [userProfileAccount, setUserProfileAccount] = useState(() =>
    safeReadJson(STORAGE_KEYS.userAuth, null)
  );

  // Sync system preference listener
  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = (e) => setSystemPrefersDark(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // Apply color-scheme meta & storage sync per modern-web-guidance
  useEffect(() => {
    const meta = document.querySelector('meta[name="color-scheme"]');
    const value = themePreference === 'light' || themePreference === 'dark' ? themePreference : 'light dark';
    if (meta) meta.setAttribute('content', value);

    try {
      if (themePreference === 'system') {
        localStorage.removeItem(STORAGE_KEYS.theme);
      } else {
        localStorage.setItem(STORAGE_KEYS.theme, themePreference);
      }
    } catch {
      // Ignore storage failures
    }
  }, [themePreference]);

  useEffect(() => {
    const onStorage = (e) => {
      if (e.key === STORAGE_KEYS.theme) {
        setThemePreference(e.newValue || 'system');
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const resolvedTheme =
    themePreference === 'system' ? (systemPrefersDark ? 'dark' : 'light') : themePreference;

  const toggleTheme = () => {
    const target = resolvedTheme === 'dark' ? 'light' : 'dark';
    const systemVal = systemPrefersDark ? 'dark' : 'light';
    setThemePreference(target === systemVal ? 'system' : target);
  };

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.language, language);
    } catch {}
  }, [language]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.roadmaps, JSON.stringify(savedRoadmaps));
    } catch {}
  }, [savedRoadmaps]);

  useEffect(() => {
    try {
      if (activeRoadmapId) localStorage.setItem(STORAGE_KEYS.activeId, activeRoadmapId);
      else localStorage.removeItem(STORAGE_KEYS.activeId);
    } catch {}
  }, [activeRoadmapId]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.completedTasks, JSON.stringify(completedTasksByRoadmap));
    } catch {}
  }, [completedTasksByRoadmap]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.gamification, JSON.stringify(gamification));
    } catch {}
  }, [gamification]);

  useEffect(() => {
    try {
      if (userProfileAccount) {
        localStorage.setItem(STORAGE_KEYS.userAuth, JSON.stringify(userProfileAccount));
      } else {
        localStorage.removeItem(STORAGE_KEYS.userAuth);
      }
    } catch {}
  }, [userProfileAccount]);

  const activeRoadmap = useMemo(
    () => savedRoadmaps.find((r) => r.id === activeRoadmapId) || savedRoadmaps[0] || null,
    [savedRoadmaps, activeRoadmapId]
  );

  const awardProgress = (xpGain = 20, badgeId = null, extra = {}) => {
    const today = new Date().toISOString().slice(0, 10);
    setGamification((prev) => {
      const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
      let nextStreak = prev.streak;
      if (prev.lastActiveDate !== today) {
        nextStreak = prev.lastActiveDate === yesterday ? prev.streak + 1 : 1;
      }
      const nextBadges =
        badgeId && !prev.badges.includes(badgeId) ? [...prev.badges, badgeId] : prev.badges;

      return {
        ...prev,
        ...extra,
        xp: Math.max(0, prev.xp + xpGain),
        streak: nextStreak,
        lastActiveDate: today,
        badges: nextBadges,
      };
    });
  };

  const addSavedRoadmap = (profile, data) => {
    const id = `rm-${Date.now()}`;
    const entry = {
      id,
      createdAt: new Date().toISOString(),
      profile,
      data,
    };
    setSavedRoadmaps((prev) => [entry, ...prev].slice(0, 10));
    setActiveRoadmapId(id);
    awardProgress(80, 'roadmap-architect');
    return entry;
  };

  const deleteSavedRoadmap = (id) => {
    setSavedRoadmaps((prev) => {
      const next = prev.filter((r) => r.id !== id);
      if (activeRoadmapId === id) {
        setActiveRoadmapId(next[0]?.id || null);
      }
      return next;
    });
  };

  const toggleTaskCompleted = (roadmapId, taskId) => {
    setCompletedTasksByRoadmap((prev) => {
      const current = prev[roadmapId] || [];
      const exists = current.includes(taskId);
      const updated = exists ? current.filter((t) => t !== taskId) : [...current, taskId];
      if (!exists) {
        const totalCompleted = updated.length;
        awardProgress(25, totalCompleted >= 5 ? 'task-crusher' : null);
      }
      return { ...prev, [roadmapId]: updated };
    });
  };

  const clearAllUserData = () => {
    Object.values(STORAGE_KEYS).forEach((k) => {
      try {
        localStorage.removeItem(k);
      } catch {}
    });
    setSavedRoadmaps([]);
    setActiveRoadmapId(null);
    setCompletedTasksByRoadmap({});
    setGamification(DEFAULT_GAMIFICATION);
    setUserProfileAccount(null);
  };

  const t = TRANSLATIONS[language] || TRANSLATIONS.en;

  return (
    <AppContext.Provider
      value={{
        themePreference,
        setThemePreference,
        resolvedTheme,
        toggleTheme,
        language,
        setLanguage,
        t,
        savedRoadmaps,
        activeRoadmap,
        setActiveRoadmapId,
        addSavedRoadmap,
        deleteSavedRoadmap,
        completedTasksByRoadmap,
        toggleTaskCompleted,
        gamification,
        awardProgress,
        userProfileAccount,
        setUserProfileAccount,
        clearAllUserData,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
