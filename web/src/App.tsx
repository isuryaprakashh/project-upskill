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
import { TodoPage } from './pages/Todo';
import { TodayPage } from './pages/Today';
import { TracksPage } from './pages/Tracks';

export function App() {
  const session = useSyncExternalStore(subscribeSession, getSession);
  const [booted, setBooted] = useState(false);
  const userId = session?.user.id ?? null;

  useEffect(() => { void loadSession().finally(() => setBooted(true)); }, []);

  // Hydrate local progress and reconcile with the server in the background.
  // The authenticated shell must not wait for a remote API / sleeping host.
  useEffect(() => {
    if (!booted || !userId) return;
    void startProgress();
  }, [booted, userId]);

  if (!booted) return <div className="authwrap"><p className="muted">Loading…</p></div>;

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={session ? <Navigate to="/" replace /> : <AuthPage mode="login" />} />
        <Route path="/register" element={session ? <Navigate to="/" replace /> : <AuthPage mode="register" />} />
        <Route element={session ? <Shell /> : <Navigate to="/login" replace />}>
          <Route path="/" element={<TodoPage />} />
          <Route path="/today-legacy" element={<TodayPage />} />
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
