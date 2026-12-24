import { canManageMembers, getGymContext } from "@/lib/gym";
import { featureError } from "@/lib/plan";
import { TEMPLATE_HEADERS } from "@/lib/import";
import { buildXlsx } from "@/lib/xlsx";

// Empty member list with the column names Tallyo reads. Example rows sit on a separate sheet,
// so an unedited template never imports anyone.
export async function GET(request: Request) {
  const { gym, role } = await getGymContext();
  if (!canManageMembers(role)) return new Response("Your role can't import members.", { status: 403 });
  const locked = await featureError(gym.id, "import");
  if (locked) return new Response(locked, { status: 403 });
  const format = new URL(request.url).searchParams.get("format");
  if (format === "csv") {
    return new Response(`\uFEFF${TEMPLATE_HEADERS.join(",")}\r\n`, {
      headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": 'attachment; filename="tallyo-members-template.csv"' },
    });
  }
  const file = buildXlsx([
    { name: "Members", rows: [TEMPLATE_HEADERS] },
    {
      name: "How to fill",
      rows: [
        ["Column", "What to put", "Example"],
        ["Name", "Required. Full name.", "Rohan Sharma"],
        ["Phone", "10-digit mobile. Rows with a phone that is already a member are skipped.", "9876543210"],
        ["Email", "Optional.", "rohan@example.com"],
        ["Gender", "Male, Female or Other (M or F also work).", "Male"],
        ["Date of birth", "Day/month/year or year-month-day.", "15/08/1995"],
        ["Joined on", "Day they joined. Leave empty for today.", "01/12/2025"],
        ["Height (cm)", "Optional.", 175],
        ["Weight (kg)", "Optional.", 78],
        ["Notes", "Goals, injuries, anything else.", "Wants to lose 5 kg"],
      ],
    },
  ]);
  return new Response(file as BodyInit, {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": 'attachment; filename="tallyo-members-template.xlsx"',
    },
  });
}
