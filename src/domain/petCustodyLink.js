const MIN_GUARDIANS = 2;
const MAX_GUARDIANS = 3;

export function canLinkGuardians(guardianIds = []) {
  if (!Array.isArray(guardianIds) || guardianIds.length < MIN_GUARDIANS) {
    return { valid: false, reason: 'MIN_GUARDIANS' };
  }

  if (guardianIds.length > MAX_GUARDIANS) {
    return { valid: false, reason: 'MAX_GUARDIANS' };
  }

  return { valid: true, reason: null };
}