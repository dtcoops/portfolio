// Helpers for the project `completionDate` field, stored as "MM-YYYY".

const COMPLETION_DATE_PATTERN = /^(0[1-9]|1[0-2])-(\d{4})$/;

function parseCompletionDate(value?: string | null): { month: number; year: number } | null {
  const match = value ? COMPLETION_DATE_PATTERN.exec(value) : null;
  if (!match) return null;
  return { month: Number(match[1]), year: Number(match[2]) };
}

/** "04-2026" -> "2026"; missing/invalid -> null */
export function completionYear(value?: string | null): string | null {
  const parsed = parseCompletionDate(value);
  return parsed ? String(parsed.year) : null;
}

/** "04-2026" -> "April 2026"; missing/invalid -> null */
export function formatCompletionDate(value?: string | null): string | null {
  const parsed = parseCompletionDate(value);
  if (!parsed) return null;
  const monthName = new Date(parsed.year, parsed.month - 1).toLocaleString('en-US', { month: 'long' });
  return `${monthName} ${parsed.year}`;
}

/**
 * Comparator: most recently completed first. Projects without a valid date go last,
 * keeping their original relative order (Array.prototype.sort is stable).
 */
export function byCompletionDateDesc(
  a: { completionDate?: string | null },
  b: { completionDate?: string | null },
): number {
  const pa = parseCompletionDate(a.completionDate);
  const pb = parseCompletionDate(b.completionDate);
  if (!pa && !pb) return 0;
  if (!pa) return 1;
  if (!pb) return -1;
  return (pb.year * 12 + pb.month) - (pa.year * 12 + pa.month);
}
