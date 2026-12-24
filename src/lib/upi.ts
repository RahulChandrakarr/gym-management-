import "server-only";
import QRCode from "qrcode";
import { db } from "@/lib/db";

/** Keys in PlatformSetting for UPI payments. */
const VPA_KEY = "upi.vpa";
const PAYEE_KEY = "upi.payee";

export type UpiSettings = { vpa: string; payee: string };

/** A UPI ID (VPA): a handle, @, then the bank or app's name, e.g. gymname@okaxis. */
export const VPA = /^[a-zA-Z0-9._-]{2,256}@[a-zA-Z][a-zA-Z0-9.-]{1,63}$/;
/** A UPI transaction reference (UTR): usually 12 digits; some apps show letters too. */
export const UTR = /^[a-zA-Z0-9]{8,30}$/;

/** The UPI ID and payee name gyms pay to, or null until an admin sets them. */
export async function getUpiSettings(): Promise<UpiSettings | null> {
  const rows = await db.platformSetting.findMany({ where: { key: { in: [VPA_KEY, PAYEE_KEY] } } });
  const vpa = rows.find((r) => r.key === VPA_KEY)?.value ?? "";
  const payee = rows.find((r) => r.key === PAYEE_KEY)?.value ?? "";
  return vpa ? { vpa, payee: payee || "Tallyo" } : null;
}

export async function saveUpiSettings(s: UpiSettings) {
  await db.$transaction([
    db.platformSetting.upsert({ where: { key: VPA_KEY }, create: { key: VPA_KEY, value: s.vpa }, update: { value: s.vpa } }),
    db.platformSetting.upsert({ where: { key: PAYEE_KEY }, create: { key: PAYEE_KEY, value: s.payee }, update: { value: s.payee } }),
  ]);
}

/** A upi://pay link: opens any UPI app with the payee, amount and note filled in. */
export function upiLink(s: UpiSettings, amountPaise: number, note: string): string {
  const params = new URLSearchParams({
    pa: s.vpa,
    pn: s.payee,
    am: (amountPaise / 100).toFixed(2),
    cu: "INR",
    tn: note.slice(0, 50),
  });
  return `upi://pay?${params.toString().replace(/\+/g, "%20")}`;
}

/** The same link as an SVG QR code, to scan with a phone. */
export async function upiQrSvg(link: string): Promise<string> {
  return QRCode.toString(link, { type: "svg", margin: 1, errorCorrectionLevel: "M", color: { dark: "#121418", light: "#ffffff" } });
}

/** When a paid period that starts now (or after the current one) ends. */
export function nextPaidUntil(current: Date | null, cycle: "MONTHLY" | "YEARLY", now = new Date()): Date {
  const from = current && current > now ? new Date(current) : new Date(now);
  if (cycle === "YEARLY") from.setFullYear(from.getFullYear() + 1);
  else from.setMonth(from.getMonth() + 1);
  return from;
}
