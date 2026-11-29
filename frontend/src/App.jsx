import { useEffect, useState } from 'react';
import AuthPanel from './components/AuthPanel';
import PetManager from './components/PetManager';
import { apiRequest, getToken, setToken } from './services/api';

export default function App() {
  const [tutor, setTutor] = useState(null);
  const [checkingSession, setCheckingSession] = useState(() => Boolean(getToken()));

  useEffect(() => {
    const existingToken = getToken();
    if (!existingToken) {
      setCheckingSession(false);
      return;
    }

    let active = true;
    apiRequest('/auth/me')
      .then((data) => {
        if (!active) return;
        setTutor(data.tutor || data.user || null);
      })
      .catch(() => {
        if (!active) return;
        setToken(null);
        setTutor(null);
      })
      .finally(() => {
        if (active) setCheckingSession(false);
      });

    return () => {
      active = false;
    };
  }, []);

  function handleLogout() {
    setTutor(null);
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
          <div>
            <h1 className="text-xl font-extrabold tracking-tight text-slate-900">
              Shared Pet
            </h1>
            <p className="text-xs text-slate-500">
              Gestão compartilhada de pets • RN01 (até 2 tutores) • RN05 (e-mail verificado)
            </p>
          </div>
          <span className="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
            MVP Full-Stack
          </span>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8">
        {checkingSession ? (
          <div className="rounded-xl border border-slate-200 bg-white p-6 text-center text-sm text-slate-500">
            Validando sessão...
          </div>
        ) : (
          <>
            <AuthPanel
              tutor={tutor}
              onAuthSuccess={(authenticatedTutor) => setTutor(authenticatedTutor)}
              onLogout={handleLogout}
            />
            {tutor && <PetManager key={tutor._id || tutor.id} tutor={tutor} />}
          </>
        )}
      </main>
    </div>
  );
}