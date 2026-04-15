import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { BottomNav } from './components/layout';
import { useDataStore } from './stores/dataStore';
import { useUserStore } from './stores/userStore';
import { HomePage } from './pages/HomePage';
import { DailyChallengePage } from './pages/DailyChallengePage';
import { AmStudyPage } from './pages/AmStudyPage';
import { PmStudyPage } from './pages/PmStudyPage';
import { EncyclopediaPage } from './pages/EncyclopediaPage';
import { WeakpointsPage } from './pages/WeakpointsPage';
import { ProgressPage } from './pages/ProgressPage';
import { SettingsPage } from './pages/SettingsPage';
import { StudyPlanPage } from './pages/StudyPlanPage';
import { UpdatesPage } from './pages/UpdatesPage';
import { DisclaimerPage } from './pages/DisclaimerPage';
import { OnboardingPage } from './pages/OnboardingPage';

function AppContent() {
  const { loadAllData, isLoading, isLoaded, loadError } = useDataStore();
  const onboardingCompleted = useUserStore((s) => s.progress.onboarding_completed);

  useEffect(() => {
    loadAllData();
  }, [loadAllData]);

  if (isLoading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center gap-4">
        <div className="w-12 h-12 border-2 border-accent-primary border-t-transparent rounded-full animate-spin" />
        <p className="text-cyber-400 text-sm">データを読み込み中...</p>
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center gap-4 px-6">
        <p className="text-accent-danger text-sm text-center">{loadError}</p>
        <button
          onClick={() => window.location.reload()}
          className="px-4 py-2 bg-accent-primary text-cyber-900 rounded-xl font-bold text-sm"
        >
          再読み込み
        </button>
      </div>
    );
  }

  if (!isLoaded) return null;

  if (!onboardingCompleted) {
    return <OnboardingPage />;
  }

  return (
    <>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/daily" element={<DailyChallengePage />} />
        <Route path="/am-study" element={<AmStudyPage />} />
        <Route path="/pm-study" element={<PmStudyPage />} />
        <Route path="/encyclopedia" element={<EncyclopediaPage />} />
        <Route path="/weakpoints" element={<WeakpointsPage />} />
        <Route path="/progress" element={<ProgressPage />} />
        <Route path="/settings" element={<SettingsPage />} />
        <Route path="/plan" element={<StudyPlanPage />} />
        <Route path="/updates" element={<UpdatesPage />} />
        <Route path="/disclaimer" element={<DisclaimerPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <BottomNav />
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}
