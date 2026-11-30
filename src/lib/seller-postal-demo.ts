/** Display-only typing for the fictional seller access dialog. */
export function sellerPostalAtElapsed(elapsedMs: number): string {
  if (elapsedMs < 2000) return '';
  return '20 000'.slice(0, Math.floor((elapsedMs - 2000) / 120) + 1);
}