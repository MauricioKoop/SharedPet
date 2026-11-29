const VALID_CATEGORIES = [
  'Ração',
  'Veterinário',
  'Acessório',
  'Medicamento',
  'Outros',
];

export function createMedicationAlert({
  title,
  dosage = '',
  isUrgent = false,
  recipientId = null,
}) {
  if (typeof title !== 'string' || !title.trim()) {
    return { ok: false, reason: 'TITLE_REQUIRED' };
  }

  const urgent = Boolean(isUrgent);

  return {
    ok: true,
    alert: {
      id: `alert-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      type: 'MEDICATION',
      title: title.trim(),
      dosage: typeof dosage === 'string' ? dosage.trim() : '',
      isUrgent: urgent,
      recipientId: recipientId || null,
      requiresAck: urgent,
      acknowledged: false,
      acknowledgedBy: null,
      acknowledgedAt: null,
    },
  };
}

export function acknowledgeUrgentAlert(alert, tutorId) {
  if (!alert) {
    return { ok: false, reason: 'ALERT_NOT_FOUND' };
  }

  if (alert.requiresAck && (!tutorId || !String(tutorId).trim())) {
    return { ok: false, reason: 'TUTOR_REQUIRED_FOR_ACK' };
  }

  return {
    ok: true,
    alert: {
      ...alert,
      acknowledged: true,
      acknowledgedBy: tutorId ? String(tutorId).trim() : null,
      acknowledgedAt: new Date().toISOString(),
    },
  };
}

export function createExpense({
  amount,
  category,
  description = '',
  date,
  receiptUri = null,
}) {
  const normalizedInput =
    typeof amount === 'string' ? amount.replace(',', '.').trim() : amount;
  const numericAmount = Number(normalizedInput);

  if (
    normalizedInput === '' ||
    normalizedInput === null ||
    normalizedInput === undefined ||
    !Number.isFinite(numericAmount) ||
    numericAmount <= 0
  ) {
    return { ok: false, reason: 'INVALID_AMOUNT' };
  }

  if (typeof category !== 'string' || !VALID_CATEGORIES.includes(category)) {
    return { ok: false, reason: 'INVALID_CATEGORY' };
  }

  return {
    ok: true,
    expense: {
      id: `exp-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      amount: Number(numericAmount.toFixed(2)),
      category,
      description: typeof description === 'string' ? description.trim() : '',
      date: date || new Date().toISOString().slice(0, 10),
      receiptUri,
    },
  };
}