import { useEffect, useState } from 'react';
import { apiRequest } from '../services/api';

const EMPTY_FORM = {
  name: '',
  species: '',
  breed: 'SRD',
  weightKg: '',
  notes: '',
};

export default function PetManager({ tutor }) {
  const isVerified = Boolean(tutor?.emailVerified);
  const currentTutorId = tutor?._id || tutor?.id;

  const [pets, setPets] = useState([]);
  const [loadingPets, setLoadingPets] = useState(true);
  const [savingPet, setSavingPet] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingPetId, setEditingPetId] = useState(null);
  const [coTutorEmails, setCoTutorEmails] = useState({});
  const [busyPetId, setBusyPetId] = useState(null);
  const [feedback, setFeedback] = useState(null);

  async function loadPets() {
    setLoadingPets(true);
    try {
      const data = await apiRequest('/pets');
      setPets(data.pets || []);
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    } finally {
      setLoadingPets(false);
    }
  }

  useEffect(() => {
    loadPets();
  }, []);

  function startEditing(pet) {
    setFeedback(null);
    setEditingPetId(pet._id);
    setForm({
      name: pet.name || '',
      species: pet.species || '',
      breed: pet.breed || 'SRD',
      weightKg: pet.weightKg ?? '',
      notes: pet.notes || '',
    });
  }

  function cancelEditing() {
    setEditingPetId(null);
    setForm(EMPTY_FORM);
  }

  async function handleSavePet(e) {
    e.preventDefault();
    setFeedback(null);

    if (!isVerified && !editingPetId) {
      setFeedback({
        type: 'error',
        text: 'Verifique seu e-mail antes de cadastrar um pet (RN05).',
      });
      return;
    }

    setSavingPet(true);
    const payload = {
      name: form.name.trim(),
      species: form.species.trim(),
      breed: form.breed.trim() || 'SRD',
      weightKg: form.weightKg === '' ? null : Number(form.weightKg),
      notes: form.notes.trim(),
    };

    try {
      if (editingPetId) {
        const data = await apiRequest(`/pets/${editingPetId}`, {
          method: 'PUT',
          body: payload,
        });
        setPets((prev) =>
          prev.map((item) => (item._id === editingPetId ? data.pet : item))
        );
        setFeedback({ type: 'success', text: data.message || 'Pet atualizado com sucesso.' });
        cancelEditing();
      } else {
        const data = await apiRequest('/pets', {
          method: 'POST',
          body: payload,
        });
        setPets((prev) => [data.pet, ...prev]);
        setFeedback({ type: 'success', text: data.message || 'Pet cadastrado com sucesso.' });
        setForm(EMPTY_FORM);
      }
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    } finally {
      setSavingPet(false);
    }
  }

  async function handleDeletePet(petId) {
    setFeedback(null);
    setBusyPetId(petId);
    try {
      const data = await apiRequest(`/pets/${petId}`, { method: 'DELETE' });
      setPets((prev) => prev.filter((item) => item._id !== petId));
      if (editingPetId === petId) {
        cancelEditing();
      }
      setFeedback({ type: 'success', text: data.message || 'Pet removido com sucesso.' });
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    } finally {
      setBusyPetId(null);
    }
  }

  async function handleLinkCoTutor(e, petId) {
    e.preventDefault();
    setFeedback(null);

    if (!isVerified) {
      setFeedback({
        type: 'error',
        text: 'Verifique seu e-mail antes de vincular um cotutor (RN05).',
      });
      return;
    }

    const emailToLink = (coTutorEmails[petId] || '').trim();
    if (!emailToLink) return;

    setBusyPetId(petId);
    try {
      const data = await apiRequest(`/pets/${petId}/tutors`, {
        method: 'POST',
        body: { email: emailToLink },
      });
      setPets((prev) => prev.map((item) => (item._id === petId ? data.pet : item)));
      setCoTutorEmails((prev) => ({ ...prev, [petId]: '' }));
      setFeedback({
        type: 'success',
        text: data.message || 'Cotutor vinculado com sucesso.',
      });
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    } finally {
      setBusyPetId(null);
    }
  }

  async function handleUnlinkTutor(petId, targetTutorId) {
    setFeedback(null);
    setBusyPetId(petId);
    try {
      const data = await apiRequest(`/pets/${petId}/tutors/${targetTutorId}`, {
        method: 'DELETE',
      });
      setPets((prev) => prev.map((item) => (item._id === petId ? data.pet : item)));
      setFeedback({
        type: 'success',
        text: data.message || 'Tutor desvinculado com sucesso.',
      });
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    } finally {
      setBusyPetId(null);
    }
  }

  return (
    <div className="mt-6 grid gap-6 lg:grid-cols-12">
      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-5">
        <h2 className="text-lg font-bold text-slate-900">
          {editingPetId ? 'Editar Pet' : 'Cadastrar Novo Pet'}
        </h2>
        <p className="mt-1 text-xs text-slate-500">
          Tutores vinculados têm permissão administrativa igual (RN01).
        </p>

        {!isVerified && !editingPetId && (
          <div className="mt-4 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
            Seu e-mail ainda não foi verificado. Verifique no painel acima para liberar o
            cadastro (RN05).
          </div>
        )}

        <form onSubmit={handleSavePet} className="mt-4 space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Nome *</label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
              placeholder="Ex.: Thor"
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Espécie *
              </label>
              <input
                type="text"
                required
                value={form.species}
                onChange={(e) => setForm((prev) => ({ ...prev, species: e.target.value }))}
                placeholder="Ex.: Cachorro"
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">Raça</label>
              <input
                type="text"
                value={form.breed}
                onChange={(e) => setForm((prev) => ({ ...prev, breed: e.target.value }))}
                placeholder="SRD"
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Peso (kg)</label>
            <input
              type="number"
              step="0.1"
              min="0"
              value={form.weightKg}
              onChange={(e) => setForm((prev) => ({ ...prev, weightKg: e.target.value }))}
              placeholder="Ex.: 14.5"
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Observações
            </label>
            <textarea
              rows={2}
              value={form.notes}
              onChange={(e) => setForm((prev) => ({ ...prev, notes: e.target.value }))}
              placeholder="Vacinas, rotina, cuidados..."
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
            />
          </div>

          <div className="flex gap-2">
            <button
              type="submit"
              disabled={savingPet || (!isVerified && !editingPetId)}
              className="flex-1 rounded-lg bg-slate-900 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:opacity-50"
            >
              {savingPet
                ? 'Salvando...'
                : editingPetId
                  ? 'Salvar alterações'
                  : 'Cadastrar Pet'}
            </button>

            {editingPetId && (
              <button
                type="button"
                onClick={cancelEditing}
                className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Cancelar
              </button>
            )}
          </div>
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

      <section className="space-y-4 lg:col-span-7">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900">Meus Pets ({pets.length})</h2>
          <button
            type="button"
            onClick={loadPets}
            className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            Atualizar lista
          </button>
        </div>

        {loadingPets ? (
          <div className="rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-500">
            Carregando pets...
          </div>
        ) : pets.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
            Nenhum pet vinculado à sua conta ainda.
          </div>
        ) : (
          pets.map((pet) => {
            const tutorsList = pet.tutors || [];
            const isFull = tutorsList.length >= 2;
            const isBusy = busyPetId === pet._id;

            return (
              <article
                key={pet._id}
                className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-lg font-bold text-slate-900">{pet.name}</h3>
                      <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
                        {pet.species} • {pet.breed || 'SRD'}
                      </span>
                    </div>
                    {pet.weightKg != null && (
                      <p className="mt-1 text-xs text-slate-500">Peso: {pet.weightKg} kg</p>
                    )}
                    {pet.notes && (
                      <p className="mt-2 text-sm text-slate-600">{pet.notes}</p>
                    )}
                  </div>

                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => startEditing(pet)}
                      disabled={isBusy}
                      className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                    >
                      Editar
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeletePet(pet._id)}
                      disabled={isBusy}
                      className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-medium text-rose-700 hover:bg-rose-100 disabled:opacity-50"
                    >
                      Excluir
                    </button>
                  </div>
                </div>

                <div className="mt-4 border-t border-slate-100 pt-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
                      Tutores vinculados ({tutorsList.length}/2 — RN01)
                    </span>
                  </div>

                  <div className="mt-2 flex flex-wrap gap-2">
                    {tutorsList.map((t) => {
                      const tId = typeof t === 'string' ? t : t._id;
                      const tLabel =
                        typeof t === 'string'
                          ? tId
                          : `${t.name} (${t.email})`;
                      const isSelf = tId?.toString() === currentTutorId?.toString();

                      return (
                        <span
                          key={tId}
                          className="inline-flex items-center gap-2 rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-800"
                        >
                          <span>
                            {tLabel}
                            {isSelf ? ' • Você' : ''}
                          </span>
                          {tutorsList.length > 1 && (
                            <button
                              type="button"
                              onClick={() => handleUnlinkTutor(pet._id, tId)}
                              disabled={isBusy}
                              title="Desvincular tutor"
                              className="font-bold text-rose-600 hover:text-rose-800 disabled:opacity-50"
                            >
                              ×
                            </button>
                          )}
                        </span>
                      );
                    })}
                  </div>

                  {!isFull && (
                    <form
                      onSubmit={(e) => handleLinkCoTutor(e, pet._id)}
                      className="mt-3 flex gap-2"
                    >
                      <input
                        type="email"
                        required
                        value={coTutorEmails[pet._id] || ''}
                        onChange={(e) =>
                          setCoTutorEmails((prev) => ({
                            ...prev,
                            [pet._id]: e.target.value,
                          }))
                        }
                        placeholder="E-mail do cotutor (ex.: cotutor@teste.com)"
                        className="flex-1 rounded-lg border border-slate-300 px-3 py-1.5 text-xs text-slate-900 focus:border-slate-900 focus:outline-none"
                      />
                      <button
                        type="submit"
                        disabled={isBusy || !isVerified}
                        className="rounded-lg bg-slate-900 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
                      >
                        Vincular cotutor
                      </button>
                    </form>
                  )}
                </div>
              </article>
            );
          })
        )}
      </section>
    </div>
  );
}