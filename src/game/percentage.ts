/** Rounded, but 100 only when it is really all of them and 0 only when it is none. */
export const percentage = (part: number, total: number) => {
  if (total === 0 || part === 0) return 0;
  if (part >= total) return 100;
  return Math.min(99, Math.max(1, Math.round((part * 100) / total)));
};
