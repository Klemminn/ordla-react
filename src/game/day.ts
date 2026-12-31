export const DAY_MS = 86_400_000;
const LAUNCH = Date.UTC(2022, 1, 10);

/** Whole days since launch. Iceland is on UTC all year, so the day turns over at UTC midnight. */
export const dayNumber = (now = Date.now()) => Math.floor((now - LAUNCH) / DAY_MS);

export const dayStart = (day: number) => LAUNCH + day * DAY_MS;

export const isoDate = (day: number) => new Date(dayStart(day)).toISOString().slice(0, 10);

export const dayOfDate = (iso: string) => dayNumber(Date.parse(iso));
