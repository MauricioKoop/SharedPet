import { canPerformAction, isCustodyActiveOnDate } from './custodyAndActivity';

describe('RN02 - Responsabilidade por período de guarda ativa', () => {
  const schedules = [
    { tutorId: 't1', startDate: '2026-11-25', endDate: '2026-11-28' },
    { tutorId: 't2', startDate: '2026-11-29', endDate: '2026-12-02' },
  ];

  test('identifica tutor com guarda ativa na data', () => {
    expect(isCustodyActiveOnDate(schedules, 't1', '2026-11-27')).toBe(true);
    expect(isCustodyActiveOnDate(schedules, 't2', '2026-11-27')).toBe(false);
  });

  test('bloqueia registro de despesa ou atividade fora da guarda ativa', () => {
    expect(
      canPerformAction({
        actionType: 'EXPENSE',
        tutorId: 't2',
        dateStr: '2026-11-27',
        schedules,
      })
    ).toEqual({ allowed: false, reason: 'CUSTODY_NOT_ACTIVE' });
  });

  test('permite alerta urgente mesmo sem guarda ativa na data', () => {
    expect(
      canPerformAction({
        actionType: 'URGENT_ALERT',
        isUrgentAlert: true,
        tutorId: 't2',
        dateStr: '2026-11-27',
        schedules,
      })
    ).toEqual({ allowed: true, reason: null });
  });
});