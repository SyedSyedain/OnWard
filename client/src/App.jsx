import { Suspense, lazy, useEffect } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import BriefingPage from './features/briefing/BriefingPage.jsx';
import CodespacePage from './features/codespace/CodespacePage.jsx';
import LandingPage from './features/landing/LandingPage.jsx';
import ActivityReporter from './features/observability/ActivityReporter.jsx';
import OpenSourcePage from './features/opensource/OpenSourcePage.jsx';
import ProfilePage from './features/profile/ProfilePage.jsx';
import RecordPage from './features/record/RecordPage.jsx';
import ReviewPage from './features/review/ReviewPage.jsx';
import TasksPage from './features/tasks/TasksPage.jsx';
import SignInDialog from './components/account/SignInDialog.jsx';
import SignInNotice from './components/account/SignInNotice.jsx';
import { refreshAccount } from './lib/account.js';
import PageState from './components/ui/PageState.jsx';
import ServerWakeNotice from './components/ui/ServerWakeNotice.jsx';

// Loaded only by those who open it.
const ObservabilityPage = lazy(() => import('./features/observability/ObservabilityPage.jsx'));

export default function App() {
  useEffect(() => {
    refreshAccount();
  }, []);

  return (
    <>
      <SignInDialog />
      <SignInNotice />
      <ServerWakeNotice />
      <ActivityReporter />
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/sessions/:sessionId/briefing" element={<BriefingPage />} />
        <Route path="/sessions/:sessionId/workspace" element={<CodespacePage />} />
        <Route path="/sessions/:sessionId/review" element={<ReviewPage />} />
        <Route path="/records/:recordId" element={<RecordPage />} />
        <Route path="/tasks" element={<TasksPage />} />
        <Route path="/open-source" element={<OpenSourcePage />} />
        <Route path="/profile" element={<ProfilePage />} />
        <Route
          path="/observability"
          element={
            <Suspense fallback={<PageState />}>
              <ObservabilityPage />
            </Suspense>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}
