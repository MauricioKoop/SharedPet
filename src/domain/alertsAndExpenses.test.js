import {
  acknowledgeUrgentAlert,
  createExpense,
  createMedicationAlert,
} from './alertsAndExpenses';

describe('RN03 e RN04 - Alertas urgentes e despesas categorizadas', () => {
  test('RN03: alerta urgente exige confirmação do destinatário', () => {
    const created = createMedicationAlert({
      title: 'Antibiótico 12h',
      dosage: '1 comprimido',
      isUrgent: true,
      recipientId: 'tutor-2',
    });

    expect(created.ok).toBe(true);
    expect(created.alert.requiresAck).toBe(true);
    expect(created.alert.acknowledged).toBe(false);

    const missingTutor = acknowledgeUrgentAlert(created.alert, '');
    expect(missingTutor).toEqual({
      ok: false,
      reason: 'TUTOR_REQUIRED_FOR_ACK',
    });

    const ack = acknowledgeUrgentAlert(created.alert, 'tutor-2');
    expect(ack.ok).toBe(true);
    expect(ack.alert.acknowledged).toBe(true);
    expect(ack.alert.acknowledgedBy).toBe('tutor-2');
    expect(typeof ack.alert.acknowledgedAt).toBe('string');
  });

  test('RN03: alerta não urgente não exige confirmação obrigatória', () => {
    const created = createMedicationAlert({
      title: 'Vitamina diária',
      dosage: '1 gota',
      isUrgent: false,
      recipientId: 'tutor-2',
    });

    expect(created.ok).toBe(true);
    expect(created.alert.requiresAck).toBe(false);
  });

  test('RN04: rejeita valor zero, negativo ou categoria inválida', () => {
    expect(createExpense({ amount: 0, category: 'Ração' })).toEqual({
      ok: false,
      reason: 'INVALID_AMOUNT',
    });
    expect(createExpense({ amount: -25, category: 'Ração' })).toEqual({
      ok: false,
      reason: 'INVALID_AMOUNT',
    });
    expect(createExpense({ amount: 80, category: 'Lazer' })).toEqual({
      ok: false,
      reason: 'INVALID_CATEGORY',
    });
  });

  test('RN04: cria despesa válida com valor maior que zero e categoria definida', () => {
    const res = createExpense({
      amount: 149.9,
      category: 'Veterinário',
      description: 'Vacina anual',
      date: '2026-11-28',
    });

    expect(res.ok).toBe(true);
    expect(res.expense.amount).toBe(149.9);
    expect(res.expense.category).toBe('Veterinário');
    expect(res.expense.description).toBe('Vacina anual');
    expect(res.expense.date).toBe('2026-11-28');
  });
});