export function isCustodyActiveOnDate(schedules = [], tutorId, dateStr) {
  if (!tutorId || !dateStr || !Array.isArray(schedules)) return false;

  return schedules.some((period) => {
    if (period.tutorId !== tutorId) return false;
    return dateStr >= period.startDate && dateStr <= period.endDate;
  });
}

export function canPerformAction({
  actionType,
  isUrgentAlert = false,
  tutorId,
  dateStr,
  schedules = [],
}) {
  if (actionType === 'URGENT_ALERT' || isUrgentAlert) {
    return { allowed: true, reason: null };
  }

  const active = isCustodyActiveOnDate(schedules, tutorId, dateStr);
  if (!active) {
    return { allowed: false, reason: 'CUSTODY_NOT_ACTIVE' };
  }

  return { allowed: true, reason: null };
}