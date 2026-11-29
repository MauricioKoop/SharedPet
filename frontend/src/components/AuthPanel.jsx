import { useState } from 'react';
import { apiRequest, setToken } from '../services/api';

export default function AuthPanel({ tutor, onAuthSuccess, onLogout }) {
  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [feedback, setFeedback] = useState(null);

  async function handleSubmit(e) {
    e.preventDefault();
    setFeedback(null);
    setLoading(true);

    try {
      const endpoint = mode === 'login' ? '/auth/login' : '/auth/register';
      const payload =
        mode === 'login'
          ? { email: email.trim(), password }
          : { name: name.trim(), email: email.trim(), password };

      const data = await apiRequest(endpoint, {
        method: 'POST',
        body: payload,
      });

      if (data.token) {
        setToken(data.token);
      }

      const loggedTutor = data.tutor || data.user || null;
      onAuthSuccess(loggedTutor);

      setFeedback({
        type: 'success',
        text:
          data.message ||
          (mode === 'login'
            ? 'Login realizado com sucesso.'
            : 'Cadastro realizado. Verifique seu e-mail para liberar o cadastro de pets.'),
      });

      setPassword('');
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    } finally {
      setLoading(false);
    }
  }

  async function handleVerifyEmail() {
    const tutorId = tutor?._id || tutor?.id;
    if (!tutorId) return;

    setFeedback(null);
    setVerifying(true);

    try {
      const data = await apiRequest(`/auth/verify-email/${tutorId}`, {
        method: 'PATCH',
      });

      const updatedTutor = data.tutor || { ...tutor, emailVerified: true };
      if (data.token) {
        setToken(data.token);
      }

      onAuthSuccess(updatedTutor);
      setFeedback({
        type: 'success',
        text: 'E-mail verificado com sucesso! Cadastro de pets e vínculos liberados (RN05).',
      });
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    } finally {
      setVerifying(false);
    }
  }

  function handleSignOut() {
    setFeedback(null);
    setToken(null);
    onLogout();
  }

  if (tutor) {
    const isVerified = Boolean(tutor.emailVerified);

    return (
      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
              Sessão ativa
            </p>
            <h2 className="text-xl font-bold text-slate-900">{tutor.name}</h2>
            <p className="text-sm text-slate-600">{tutor.email}</p>
          </div>

          <div className="flex items-center gap-3">
            <span
              className={`rounded-full px-3 py-1 text-xs font-semibold ${
                isVerified
                  ? 'bg-emerald-100 text-emerald-800'
                  : 'bg-amber-100 text-amber-800'
              }`}
            >
              {isVerified ? 'E-mail verificado (RN05 OK)' : 'E-mail pendente (RN05)'}
            </span>

            <button
              type="button"
              onClick={handleSignOut}
              className="rounded-lg border border-slate-300 px-3.5 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
            >
              Sair
            </button>
          </div>
        </div>

        {!isVerified && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-amber-200 bg-amber-50 p-4">
            <p className="text-sm text-amber-900">
              Para cadastrar pets ou vincular cotutores, é obrigatório verificar seu e-mail
              (regra <strong>RN05</strong>).
            </p>
            <button
              type="button"
              onClick={handleVerifyEmail}
              disabled={verifying}
              className="rounded-lg bg-amber-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-amber-700 disabled:opacity-60"
            >
              {verifying ? 'Verificando...' : 'Verificar e-mail agora'}
            </button>
          </div>
        )}

        {feedback && (
          <div
            className={`mt-4 rounded-lg px-4 py-3 text-sm ${
              feedback.type === 'success'
                ? 'bg-emerald-50 text-emerald-800'
                : 'bg-rose-50 text-rose-800'
            }`}
          >
            {feedback.text}
          </div>
        )}
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="mb-6 flex rounded-lg bg-slate-100 p-1">
        <button
          type="button"
          onClick={() => {
            setMode('login');
            setFeedback(null);
          }}
          className={`flex-1 rounded-md py-2 text-sm font-semibold transition ${
            mode === 'login'
              ? 'bg-white text-slate-900 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Entrar
        </button>
        <button
          type="button"
          onClick={() => {
            setMode('register');
            setFeedback(null);
          }}
          className={`flex-1 rounded-md py-2 text-sm font-semibold transition ${
            mode === 'register'
              ? 'bg-white text-slate-900 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Cadastrar Tutor
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {mode === 'register' && (
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Nome completo
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ex.: Mauricio Eduardo"
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
            />
          </div>
        )}

        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">E-mail</label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="seu@email.com"
            className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">Senha</label>
          <input
            type="password"
            required
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-lg bg-slate-900 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:opacity-60"
        >
          {loading
            ? 'Processando...'
            : mode === 'login'
              ? 'Entrar na conta'
              : 'Criar conta de tutor'}
        </button>
      </form>

      {feedback && (
        <div
          className={`mt-4 rounded-lg px-4 py-3 text-sm ${
            feedback.type === 'success'
              ? 'bg-emerald-50 text-emerald-800'
              : 'bg-rose-50 text-rose-800'
          }`}
        >
          {feedback.text}
        </div>
      )}
    </section>
  );
}