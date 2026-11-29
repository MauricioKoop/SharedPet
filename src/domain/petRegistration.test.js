import { canRegisterPet } from './petRegistration';

describe('RN05 - Cadastro de pet após validação de e-mail', () => {
  test('bloqueia quando e-mail não está validado', () => {
    expect(canRegisterPet({ emailVerified: false }, { name: 'Thor' })).toEqual({
      ok: false,
      reason: 'EMAIL_NOT_VERIFIED',
    });
  });

  test('bloqueia quando nome do pet está vazio mesmo com e-mail validado', () => {
    expect(canRegisterPet({ emailVerified: true }, { name: '   ' })).toEqual({
      ok: false,
      reason: 'PET_NAME_REQUIRED',
    });
  });

  test('permite cadastro quando e-mail validado e nome preenchido', () => {
    const res = canRegisterPet({ id: 'u1', emailVerified: true }, { name: '  Luna ', species: 'cão' });
    expect(res.ok).toBe(true);
    expect(res.pet).toEqual({ name: 'Luna', species: 'cão', createdBy: 'u1' });
  });
});