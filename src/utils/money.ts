// The API appears to store money in kobo (smallest unit). Verify with a real response.
export function formatNaira(kobo: number | string | null | undefined): string {
  const value = Number(kobo ?? 0);
  if (!Number.isFinite(value)) return '₦0.00';
  return `₦${(value / 100).toLocaleString('en-NG', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function nairaToKobo(input: string): number {
  const parsed = parseFloat(input.replace(/,/g, ''));
  return Number.isFinite(parsed) ? Math.round(parsed * 100) : 0;
}
