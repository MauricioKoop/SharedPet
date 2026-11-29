export function canRegisterPet(creator, petData = {}) {
  const emailVerified = Boolean(creator && creator.emailVerified === true);
  const name = typeof petData.name === 'string' ? petData.name.trim() : '';

  if (!emailVerified) {
    return { ok: false, reason: 'EMAIL_NOT_VERIFIED' };
  }

  if (!name) {
    return { ok: false, reason: 'PET_NAME_REQUIRED' };
  }

  return {
    ok: true,
    reason: null,
    pet: {
      name,
      species: petData.species || 'pet',
      createdBy: creator.id || null,
    },
  };
}