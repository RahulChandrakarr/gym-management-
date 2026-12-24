/** Parses a rupee amount typed by a user ("1,500" or "1500.50") into paise. */
export function parseRupees(value: string): number | null {
  const cleaned = value.replace(/[,\s₹]/g, "");
  if (!/^\d+(\.\d{1,2})?$/.test(cleaned)) return null;
  return Math.round(Number(cleaned) * 100);
}

export function paiseToInput(paise: number): string {
  return paise % 100 === 0 ? String(paise / 100) : (paise / 100).toFixed(2);
}

export const MAX_PAISE = 10_00_000 * 100; // ₹10,00,000
