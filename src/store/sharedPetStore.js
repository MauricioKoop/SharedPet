import { canLinkGuardians } from '../domain/petCustodyLink';
import { canRegisterPet } from '../domain/petRegistration';
import { canPerformAction } from '../domain/custodyAndActivity';
import {
  acknowledgeUrgentAlert,
  createExpense,
  createMedicationAlert,
} from '../domain/alertsAndExpenses';

export function createInitialState() {
  return {
    currentUser: {
      id: 'tutor-1',
      name: 'Tutor Principal',
      email: 'tutor1@exemplo.com',
      emailVerified: true,
    },
    pet: null,
    guardianIds: ['tutor-1'],
    schedules: [
      {
        id: 'sch-1',
        tutorId: 'tutor-1',
        startDate: '2026-11-01',
        endDate: '2026-12-31',
      },
    ],
    activities: [],
    alerts: [],
    expenses: [],
    documents: [],
    lastError: null,
  };
}

export function reducer(state, action) {
  switch (action.type) {
    case 'VERIFY_EMAIL':
      return {
        ...state,
        lastError: null,
        currentUser: { ...state.currentUser, emailVerified: true },
      };

    case 'REGISTER_PET': {
      const check = canRegisterPet(state.currentUser, action.payload);
      if (!check.ok) return { ...state, lastError: check.reason };
      return {
        ...state,
        lastError: null,
        pet: { id: `pet-${Date.now()}`, ...check.pet },
      };
    }

    case 'SET_GUARDIANS': {
      const check = canLinkGuardians(action.payload);
      if (!check.valid) return { ...state, lastError: check.reason };
      return {
        ...state,
        lastError: null,
        guardianIds: action.payload,
      };
    }

    case 'ADD_SCHEDULE':
      return {
        ...state,
        lastError: null,
        schedules: [...state.schedules, { id: `sch-${Date.now()}`, ...action.payload }],
      };

    case 'ADD_ACTIVITY': {
      const perm = canPerformAction({
        actionType: 'ACTIVITY',
        tutorId: action.payload.tutorId || state.currentUser.id,
        dateStr: action.payload.date,
        schedules: state.schedules,
      });
      if (!perm.allowed) return { ...state, lastError: perm.reason };

      return {
        ...state,
        lastError: null,
        activities: [
          {
            id: `act-${Date.now()}`,
            type: action.payload.type || 'Passeio',
            notes: action.payload.notes || '',
            date: action.payload.date,
          },
          ...state.activities,
        ],
      };
    }

    case 'ADD_ALERT': {
      const created = createMedicationAlert(action.payload);
      if (!created.ok) return { ...state, lastError: created.reason };
      return {
        ...state,
        lastError: null,
        alerts: [created.alert, ...state.alerts],
      };
    }

    case 'ACK_ALERT': {
      const target = state.alerts.find((a) => a.id === action.payload.alertId);
      const ack = acknowledgeUrgentAlert(target, action.payload.tutorId);
      if (!ack.ok) return { ...state, lastError: ack.reason };
      return {
        ...state,
        lastError: null,
        alerts: state.alerts.map((a) => (a.id === target.id ? ack.alert : a)),
      };
    }

    case 'ADD_EXPENSE': {
      const perm = canPerformAction({
        actionType: 'EXPENSE',
        tutorId: action.payload.tutorId || state.currentUser.id,
        dateStr: action.payload.date,
        schedules: state.schedules,
      });
      if (!perm.allowed) return { ...state, lastError: perm.reason };

      const created = createExpense(action.payload);
      if (!created.ok) return { ...state, lastError: created.reason };

      return {
        ...state,
        lastError: null,
        expenses: [created.expense, ...state.expenses],
      };
    }

    case 'ADD_DOCUMENT':
      return {
        ...state,
        lastError: null,
        documents: [
          {
            id: `doc-${Date.now()}`,
            title: action.payload.title,
            category: action.payload.category || 'Receita/Exame',
            uri: action.payload.uri || 'local://documento',
          },
          ...state.documents,
        ],
      };

    default:
      return state;
  }
}