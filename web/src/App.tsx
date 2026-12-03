import { useEffect, useState, useSyncExternalStore } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Shell } from './components/Shell';
import { getSession, loadSession, subscribeSession } from './lib/api';
import { startProgress } from './lib/progress';
import { AdminPage } from './pages/Admin';
import { AuthPage } from './pages/Auth';
import { CareerPage } from './pages/Career';
import { ArticlePage } from './pages/Article';
import { LibraryPage } from './pages/Library';
import { ProgressPage } from './pages/Progress';
import { SessionPage } from './pages/Session';
import { TodayPage } from './pages/Today';
import { TracksPage } from './pages/Tracks';

export function App() {
  const session = useSyncExternalStore(subscribeSession, getSession);
  const [booted, setBooted] = useState(false);
  const [readyFor, setReadyFor] = useState<string | null | undefined>(undefined);
  const userId = session?.user.id ?? null;

  useEffect(() => { void loadSession().finally(() => setBooted(true)); }, []);
  useEffect(() => {
    if (!booted) return;
    void startProgress().finally(() => setReadyFor(userId));
  }, [booted, userId]);
  const ready = readyFor === userId;

  if (!booted) return <div className="authwrap"><p className="muted">Loading…</p></div>;

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={session ? <Navigate to="/" replace /> : <AuthPage mode="login" />} />
        <Route path="/register" element={session ? <Navigate to="/" replace /> : <AuthPage mode="register" />} />
        <Route element={session ? (ready ? <Shell /> : <div className="authwrap"><p className="muted">Loading your progress…</p></div>) : <Navigate to="/login" replace />}>
          <Route path="/" element={<TodayPage />} />
          <Route path="/tracks" element={<TracksPage />} />
          <Route path="/s/:id" element={<SessionPage />} />
          <Route path="/a/:id" element={<ArticlePage />} />
          <Route path="/progress" element={<ProgressPage />} />
          <Route path="/career" element={<CareerPage />} />
          <Route path="/library" element={<LibraryPage />} />
          <Route path="/library/:page" element={<LibraryPage />} />
          <Route path="/admin" element={<AdminPage />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
