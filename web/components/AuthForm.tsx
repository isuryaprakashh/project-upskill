'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { Icon, ICONS } from '@/components/ui';
import { ApiError, login } from '@/lib/api';
import { startProgress } from '@/lib/progress';

const HIGHLIGHTS = [
  {
    title: 'Daily System Design',
    desc: 'One focused Vidya Bodha article a day with notes and AWS mapping.',
    icon: ICONS.library,
    tone: 't-sd',
  },
  {
    title: 'DSA in Java',
    desc: 'Pattern-based problems with brute force, hints, and spaced revision.',
    icon: ICONS.tracks,
    tone: 't-dsa',
  },
  {
    title: 'Career & Hackathons',
    desc: 'Track applications, referrals, deadlines, and outreach templates in one place.',
    icon: ICONS.career,
    tone: 't-build',
  },
  {
    title: 'Notepad & Sync',
    desc: 'Local-first speed that syncs reliably across web and your phone.',
    icon: ICONS.progress,
    tone: 't-speak',
  },
];

export function AuthForm() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [slow, setSlow] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    const t = setTimeout(() => setSlow(true), 4000);
    try {
      await login(email.trim(), password);
      await startProgress();
      router.replace('/');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Something went wrong. Try again.');
    } finally {
      clearTimeout(t);
      setSlow(false);
      setBusy(false);
    }
  };

  return (
    <div className="auth-shell">
      <div className="auth-frame">
        <aside className="auth-visual" aria-label="About Project Upskill">
          <div className="auth-orb" aria-hidden="true" />
          <div className="auth-showcase">
            <h2>Your calm, daily workspace for interview prep</h2>
            <div className="auth-features">
              {HIGHLIGHTS.map((item) => (
                <div className="auth-feat" key={item.title}>
                  <span className={`auth-feat-ico ${item.tone}`}>
                    <Icon d={item.icon} />
                  </span>
                  <div>
                    <b>{item.title}</b>
                    <span>{item.desc}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </aside>

        <main className="auth-pane">
          <form className="auth-form-wrap" onSubmit={submit} noValidate>
            <div className="auth-brand-top">
              <span className="logo" aria-hidden="true">U</span>
              <h1>Log into your account</h1>
              <p>Private workspace. Pick up right where you left off.</p>
            </div>

            {error && <p className="err" role="alert">{error}</p>}

            <div className="field">
              <label htmlFor="email">Email</label>
              <input id="email" type="email" autoComplete="email" placeholder="you@example.com" required value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
            <div className="field">
              <label htmlFor="password">Password</label>
              <input
                id="password"
                type="password"
                autoComplete="current-password"
                placeholder="Enter your password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            <button className="btn p w lg" style={{ marginTop: 6 }} disabled={busy || !email || !password}>
              {busy ? 'One moment…' : 'Continue'}
            </button>

            {slow && (
              <p className="muted" role="status" style={{ margin: '12px 0 0', textAlign: 'center' }}>
                Still working. Hang on a moment…
              </p>
            )}
          </form>
        </main>
      </div>
    </div>
  );
}
