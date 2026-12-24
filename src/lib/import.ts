import "server-only";
import { inflateRawSync } from "node:zlib";
import { isISODate, todayISO } from "@/lib/dates";

// Reads a member list from a CSV or Excel (.xlsx) file, matches its columns by header name and
// checks every row. Nothing is saved here; the import action saves the rows that pass.

export const MAX_IMPORT_BYTES = 2 * 1024 * 1024;
export const MAX_IMPORT_ROWS = 1000;

export type ImportRow = {
  line: number;
  fullName: string;
  phone: string | null;
  email: string | null;
  gender: "MALE" | "FEMALE" | "OTHER" | null;
  dateOfBirth: string | null;
  joinedOn: string;
  heightCm: number | null;
  weightKg: number | null;
  bodyNotes: string | null;
};
export type SkippedRow = { line: number; name: string; reason: string };

type Field = "fullName" | "phone" | "email" | "gender" | "dateOfBirth" | "joinedOn" | "heightCm" | "weightKg" | "bodyNotes";

// Header names people use in their own sheets, compared without spaces, dots, dashes or case.
const HEADERS: Record<Field, string[]> = {
  fullName: ["name", "fullname", "membername", "member", "customername"],
  phone: ["phone", "mobile", "mobileno", "mobilenumber", "phonenumber", "phoneno", "contact", "contactno", "contactnumber", "whatsapp"],
  email: ["email", "emailid", "emailaddress", "mail"],
  gender: ["gender", "sex"],
  dateOfBirth: ["dateofbirth", "dob", "birthday", "birthdate"],
  joinedOn: ["joinedon", "joined", "joiningdate", "dateofjoining", "doj", "joindate", "startdate", "admissiondate"],
  heightCm: ["height", "heightcm", "heightincm"],
  weightKg: ["weight", "weightkg", "weightinkg"],
  bodyNotes: ["notes", "note", "remarks", "comments", "goal"],
};
export const TEMPLATE_HEADERS = ["Name", "Phone", "Email", "Gender", "Date of birth", "Joined on", "Height (cm)", "Weight (kg)", "Notes"];

const normalise = (h: string) => h.toLowerCase().replace(/\(.*?\)/g, (m) => m.replace(/[()]/g, "")).replace(/[^a-z]/g, "");

/** Turns the uploaded file into rows of cell text. Throws an Error with a message for the person. */
export async function readTable(file: File): Promise<string[][]> {
  if (file.size === 0) throw new Error("The file is empty.");
  if (file.size > MAX_IMPORT_BYTES) throw new Error("The file is larger than 2 MB. Split it into smaller files.");
  const bytes = new Uint8Array(await file.arrayBuffer());
  if (bytes[0] === 0x50 && bytes[1] === 0x4b) return readXlsx(bytes);
  if (/\.(xls|numbers|ods)$/i.test(file.name)) throw new Error("Save the sheet as .xlsx or .csv first, then upload it again.");
  return parseCsv(new TextDecoder("utf-8").decode(bytes));
}

// ---------- CSV ----------

export function parseCsv(input: string): string[][] {
  const text = input.replace(/^\uFEFF/, "");
  const firstLine = text.slice(0, text.search(/\r?\n|$/));
  const delimiter = [",", ";", "\t"].reduce((best, d) => (firstLine.split(d).length > firstLine.split(best).length ? d : best), ",");
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"' && text[i + 1] === '"') {
        cell += '"';
        i++;
      } else if (ch === '"') quoted = false;
      else cell += ch;
    } else if (ch === '"' && cell === "") quoted = true;
    else if (ch === delimiter) {
      row.push(cell);
      cell = "";
    } else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && text[i + 1] === "\n") i++;
      row.push(cell);
      rows.push(row);
      row = [];
      cell = "";
    } else cell += ch;
  }
  if (cell !== "" || row.length) {
    row.push(cell);
    rows.push(row);
  }
  return rows;
}

// ---------- XLSX (first sheet) ----------

function unzip(bytes: Uint8Array): Map<string, Uint8Array> {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  // End of central directory: search backwards for its signature.
  let end = -1;
  for (let i = bytes.length - 22; i >= Math.max(0, bytes.length - 65_557); i--) {
    if (view.getUint32(i, true) === 0x06054b50) {
      end = i;
      break;
    }
  }
  if (end < 0) throw new Error("This file could not be read as an Excel file.");
  const count = view.getUint16(end + 10, true);
  let at = view.getUint32(end + 16, true);
  const files = new Map<string, Uint8Array>();
  for (let n = 0; n < count; n++) {
    if (view.getUint32(at, true) !== 0x02014b50) throw new Error("This file could not be read as an Excel file.");
    const method = view.getUint16(at + 10, true);
    const compressed = view.getUint32(at + 20, true);
    const nameLength = view.getUint16(at + 28, true);
    const extraLength = view.getUint16(at + 30, true);
    const commentLength = view.getUint16(at + 32, true);
    const localOffset = view.getUint32(at + 42, true);
    const name = new TextDecoder().decode(bytes.subarray(at + 46, at + 46 + nameLength));
    at += 46 + nameLength + extraLength + commentLength;
    if (!/^(xl\/workbook\.xml|xl\/_rels\/workbook\.xml\.rels|xl\/sharedStrings\.xml|xl\/worksheets\/[^/]+\.xml)$/.test(name)) continue;
    const start = localOffset + 30 + view.getUint16(localOffset + 26, true) + view.getUint16(localOffset + 28, true);
    const data = bytes.subarray(start, start + compressed);
    if (method === 0) files.set(name, data);
    else if (method === 8) files.set(name, new Uint8Array(inflateRawSync(data, { maxOutputLength: 50 * 1024 * 1024 })));
    else throw new Error("This Excel file uses a format Tallyo can't read. Save it as .csv and try again.");
  }
  return files;
}

const decodeXml = (s: string) =>
  s.replace(/&(lt|gt|quot|apos|amp|#\d+|#x[0-9a-f]+);/gi, (_, e: string) => {
    const named: Record<string, string> = { lt: "<", gt: ">", quot: '"', apos: "'", amp: "&" };
    if (named[e.toLowerCase()]) return named[e.toLowerCase()];
    return String.fromCodePoint(e[1].toLowerCase() === "x" ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10));
  });
const textOf = (xml: string) => [...xml.matchAll(/<t(?:\s[^>]*)?>([\s\S]*?)<\/t>/g)].map((m) => decodeXml(m[1])).join("");

function readXlsx(bytes: Uint8Array): string[][] {
  const files = unzip(bytes);
  const read = (name: string) => (files.has(name) ? new TextDecoder().decode(files.get(name)) : null);
  const workbook = read("xl/workbook.xml");
  if (!workbook) throw new Error("This file could not be read as an Excel file.");
  // First sheet in the workbook, through its relationship id.
  const relId = /<sheet\b[^>]*\br:id="([^"]+)"/.exec(workbook)?.[1];
  const relTag = relId ? [...(read("xl/_rels/workbook.xml.rels") ?? "").matchAll(/<Relationship\b[^>]*>/g)].map((m) => m[0]).find((t) => t.includes(`Id="${relId}"`)) : undefined;
  const target = relTag ? /\bTarget="([^"]+)"/.exec(relTag)?.[1] : undefined;
  const sheetPath = target ? (target.startsWith("/") ? target.slice(1) : `xl/${target.replace(/^\.\//, "")}`) : "xl/worksheets/sheet1.xml";
  const sheet = read(sheetPath) ?? read("xl/worksheets/sheet1.xml");
  if (!sheet) throw new Error("The first sheet of this Excel file is empty.");

  const shared = [...(read("xl/sharedStrings.xml") ?? "").matchAll(/<si>([\s\S]*?)<\/si>/g)].map((m) => textOf(m[1]));
  const rows: string[][] = [];
  for (const r of sheet.matchAll(/<row\b([^>]*)>([\s\S]*?)<\/row>|<row\b([^>]*)\/>/g)) {
    const rowNumber = Number(/\br="(\d+)"/.exec(r[1] ?? r[3] ?? "")?.[1] ?? rows.length + 1);
    const cells: string[] = [];
    for (const c of (r[2] ?? "").matchAll(/<c\b([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g)) {
      const attrs = c[1];
      const ref = /\br="([A-Z]+)\d+"/.exec(attrs)?.[1];
      const col = ref ? [...ref].reduce((n, ch) => n * 26 + ch.charCodeAt(0) - 64, 0) - 1 : cells.length;
      const type = /\bt="([^"]+)"/.exec(attrs)?.[1];
      const inner = c[2] ?? "";
      const v = /<v>([\s\S]*?)<\/v>/.exec(inner)?.[1];
      let value = "";
      if (type === "s") value = shared[Number(v)] ?? "";
      else if (type === "inlineStr") value = textOf(inner);
      else if (type === "b") value = v === "1" ? "TRUE" : "FALSE";
      else value = v !== undefined ? decodeXml(v) : "";
      cells[col] = value;
    }
    rows[rowNumber - 1] = Array.from(cells, (x) => x ?? "");
  }
  return Array.from(rows, (x) => x ?? []);
}

// ---------- Checking rows ----------

const PHONE = /^\+?\d{10,15}$/;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Reads a date as YYYY-MM-DD from ISO, day-first (31/12/2025, 31-12-2025, 31.12.25) or an Excel day number. */
export function parseDate(raw: string): string | null {
  const v = raw.trim();
  if (!v) return null;
  if (/^\d{4}-\d{2}-\d{2}/.test(v)) return isISODate(v.slice(0, 10)) ? v.slice(0, 10) : null;
  const dmy = /^(\d{1,2})[/.\-](\d{1,2})[/.\-](\d{2}|\d{4})$/.exec(v);
  if (dmy) {
    const year = dmy[3].length === 2 ? 2000 + Number(dmy[3]) - (Number(dmy[3]) > 50 ? 100 : 0) : Number(dmy[3]);
    const iso = `${year}-${dmy[2].padStart(2, "0")}-${dmy[1].padStart(2, "0")}`;
    return isISODate(iso) ? iso : null;
  }
  // Excel stores dates as days since 30 Dec 1899.
  if (/^\d{4,5}(\.\d+)?$/.test(v)) {
    const n = Math.floor(Number(v));
    if (n > 365 && n < 80_000) return new Date(Date.UTC(1899, 11, 30) + n * 86_400_000).toISOString().slice(0, 10);
  }
  return null;
}

function parseGender(raw: string): ImportRow["gender"] | "bad" {
  const v = raw.trim().toLowerCase();
  if (!v) return null;
  if (["m", "male", "man", "boy"].includes(v)) return "MALE";
  if (["f", "female", "woman", "girl"].includes(v)) return "FEMALE";
  if (["o", "other", "others"].includes(v)) return "OTHER";
  return "bad";
}

/**
 * Matches columns, then checks each row. Phones already in the gym (or repeated in the file) are skipped,
 * so importing the same file twice does not make duplicates.
 */
export function checkRows(table: string[][], existingPhones: Set<string>) {
  const headerIndex = table.findIndex((r) => r.some((c) => c.trim() !== ""));
  if (headerIndex < 0) throw new Error("The file has no rows.");
  const header = table[headerIndex].map(normalise);
  const columns = new Map<Field, number>();
  for (const [field, names] of Object.entries(HEADERS) as [Field, string[]][]) {
    const i = header.findIndex((h) => names.includes(h));
    if (i >= 0) columns.set(field, i);
  }
  if (!columns.has("fullName")) throw new Error('No "Name" column found. The first row should hold column names, like the template.');

  const body = table.slice(headerIndex + 1);
  const valid: ImportRow[] = [];
  const skipped: SkippedRow[] = [];
  const seen = new Set<string>();
  const today = todayISO();
  let dataRows = 0;

  body.forEach((cells, i) => {
    const line = headerIndex + i + 2;
    const get = (f: Field) => (columns.has(f) ? String(cells[columns.get(f)!] ?? "").trim() : "");
    if (cells.every((c) => String(c ?? "").trim() === "")) return;
    dataRows++;
    if (dataRows > MAX_IMPORT_ROWS) return;
    const name = get("fullName");
    const skip = (reason: string) => skipped.push({ line, name: name || "(no name)", reason });
    if (!name) return skip("No name");
    if (name.length > 100) return skip("Name is longer than 100 characters");

    let phone = get("phone").replace(/[\s()\-.]/g, "");
    // Store Indian numbers as 10 digits, like the member form does when typed that way.
    if (/^(\+?91)\d{10}$/.test(phone)) phone = phone.slice(-10);
    if (/^0\d{10}$/.test(phone)) phone = phone.slice(1);
    if (phone && !PHONE.test(phone)) return skip("Phone number is not 10 to 15 digits");
    if (phone && existingPhones.has(phone)) return skip("Already a member with this phone");
    if (phone && seen.has(phone)) return skip("Same phone appears earlier in the file");

    const email = get("email").toLowerCase();
    if (email && !EMAIL.test(email)) return skip("Email address is not valid");
    const gender = parseGender(get("gender"));
    if (gender === "bad") return skip("Gender should be Male, Female or Other");

    const dobRaw = get("dateOfBirth");
    const dateOfBirth = parseDate(dobRaw);
    if (dobRaw && (!dateOfBirth || dateOfBirth >= today)) return skip("Date of birth is not a valid past date");
    const joinedRaw = get("joinedOn");
    const joinedOn = joinedRaw ? parseDate(joinedRaw) : today;
    if (!joinedOn) return skip("Joining date is not a valid date (use 31/12/2025 or 2025-12-31)");
    if (joinedOn > today) return skip("Joining date is in the future");

    const number = (f: "heightCm" | "weightKg", min: number, max: number) => {
      const raw = get(f).replace(/\s*(cm|kg|kgs)$/i, "");
      if (!raw) return null;
      const n = Number(raw);
      return Number.isFinite(n) && n >= min && n <= max ? Math.round(n * 10) / 10 : undefined;
    };
    const heightCm = number("heightCm", 50, 250);
    if (heightCm === undefined) return skip("Height should be 50 to 250 cm");
    const weightKg = number("weightKg", 20, 300);
    if (weightKg === undefined) return skip("Weight should be 20 to 300 kg");

    if (phone) seen.add(phone);
    valid.push({ line, fullName: name, phone: phone || null, email: email || null, gender, dateOfBirth, joinedOn, heightCm, weightKg, bodyNotes: get("bodyNotes").slice(0, 2000) || null });
  });

  return {
    valid,
    skipped,
    tooMany: dataRows > MAX_IMPORT_ROWS,
    matched: TEMPLATE_HEADERS.filter((_, i) => columns.has((Object.keys(HEADERS) as Field[])[i])),
  };
}
