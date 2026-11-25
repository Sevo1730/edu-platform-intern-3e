export function minutesToHours(minutes: number, precision = 1) {
  const safeMinutes = Number.isFinite(minutes) ? Math.max(minutes, 0) : 0;
  const factor = 10 ** precision;

  return Math.round((safeMinutes / 60) * factor) / factor;
}

export function normalizeStoredTimeSpendMinutes(params: {
  timeSpend: number;
  sessionsCount?: number;
  maxMinutesPerSession?: number;
  legacyTotalThreshold?: number;
}) {
  const {
    timeSpend,
    sessionsCount = 0,
    maxMinutesPerSession = 30,
    legacyTotalThreshold = 600,
  } = params;

  const safeTimeSpend = Number.isFinite(timeSpend) ? Math.max(timeSpend, 0) : 0;
  const safeSessionsCount = Number.isFinite(sessionsCount)
    ? Math.max(sessionsCount, 0)
    : 0;

  if (safeTimeSpend === 0) return 0;

  if (
    safeSessionsCount > 0 &&
    safeTimeSpend / safeSessionsCount > maxMinutesPerSession
  ) {
    return Math.max(1, Math.round(safeTimeSpend / 60));
  }

  if (safeSessionsCount === 0 && safeTimeSpend >= legacyTotalThreshold) {
    return Math.max(1, Math.round(safeTimeSpend / 60));
  }

  return safeTimeSpend;
}

export function millisecondsToMinutes(milliseconds: number) {
  if (!Number.isFinite(milliseconds) || milliseconds <= 0) {
    return 0;
  }

  return Math.max(1, Math.round(milliseconds / 60000));
}
