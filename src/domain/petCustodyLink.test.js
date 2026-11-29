import { canLinkGuardians } from './petCustodyLink';

describe('RN01 - Guarda compartilhada exige de 2 a 3 tutores vinculados', () => {
  test('retorna inválido com menos de 2 tutores', () => {
    expect(canLinkGuardians(['tutor-1'])).toEqual({
      valid: false,
      reason: 'MIN_GUARDIANS',
    });
  });

  test('aceita exatamente 2 ou 3 tutores vinculados', () => {
    expect(canLinkGuardians(['tutor-1', 'tutor-2']).valid).toBe(true);
    expect(canLinkGuardians(['tutor-1', 'tutor-2', 'tutor-3']).valid).toBe(true);
  });

  test('bloqueia mais de 3 tutores vinculados', () => {
    expect(canLinkGuardians(['t1', 't2', 't3', 't4'])).toEqual({
      valid: false,
      reason: 'MAX_GUARDIANS',
    });
  });
});