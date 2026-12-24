import { canSeeMoney, getGymContext } from "@/lib/gym";
import { featureError } from "@/lib/plan";
import { getReport, hourLabel, PEAK_DAYS } from "@/lib/reports";
import { buildXlsx } from "@/lib/xlsx";

// Downloads the reports as an Excel workbook, one sheet per report. Money is in rupees.
export async function GET() {
  const { gym, role } = await getGymContext();
  if (!canSeeMoney(role)) return new Response("Your role can't download reports.", { status: 403 });
  const locked = await featureError(gym.id, "reports");
  if (locked) return new Response(locked, { status: 403 });
  const r = await getReport(gym.id);
  const file = buildXlsx([
    {
      name: "Monthly",
      rows: [
        ["Month", "Collected (₹)", "Expenses (₹)", "Profit (₹)", "New members", "Lost members", "Net"],
        ...r.months.map((m) => [m.month, m.collectedPaise / 100, m.spentPaise / 100, m.profitPaise / 100, m.newMembers, m.lostMembers, m.net]),
      ],
    },
    { name: "Plans", rows: [["Plan", "Sold", "Billed (₹)"], ...r.plans.map((p) => [p.name, p.sold, p.billedPaise / 100])] },
    {
      name: `Peak hours (${PEAK_DAYS} days)`,
      rows: [["Hour", "Check-ins"], ...r.hours.map((h) => [`${hourLabel(h.hour, false)} – ${hourLabel((h.hour + 1) % 24, false)}`, h.count])],
    },
    { name: `Weekdays (${PEAK_DAYS} days)`, rows: [["Day", "Check-ins"], ...r.weekdays.map((d) => [d.day, d.count])] },
  ]);
  const slug = gym.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "gym";
  return new Response(file as BodyInit, {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="tallyo-report-${slug}.xlsx"`,
      "Cache-Control": "private, no-store",
    },
  });
}
