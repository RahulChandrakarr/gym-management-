// Shared by the leads page, its form and its actions (no server-only imports here).
export const LEAD_STAGES = [
  { value: "NEW", label: "New enquiry", short: "New", dot: "bg-sky-500" },
  { value: "CONTACTED", label: "Contacted", short: "Contacted", dot: "bg-amber-500" },
  { value: "TRIAL", label: "Trial", short: "Trial", dot: "bg-emerald-500" },
  { value: "JOINED", label: "Joined", short: "Joined", dot: "bg-green-500" },
  { value: "LOST", label: "Lost", short: "Lost", dot: "bg-slate-400" },
] as const;
export type LeadStage = (typeof LEAD_STAGES)[number]["value"];
/** Stages a lead can be moved to by hand. Joined happens through "Mark joined", which makes the member. */
export const OPEN_STAGES = ["NEW", "CONTACTED", "TRIAL"] as const;

export const LEAD_SOURCES = [
  { value: "WALK_IN", label: "Walk-in" },
  { value: "PHONE", label: "Phone call" },
  { value: "INSTAGRAM", label: "Instagram" },
  { value: "REFERRAL", label: "Referral" },
  { value: "WEBSITE", label: "Website" },
  { value: "OTHER", label: "Other" },
] as const;
export type LeadSourceValue = (typeof LEAD_SOURCES)[number]["value"];

export const stageLabel = (v: string) => LEAD_STAGES.find((s) => s.value === v)?.label ?? v;
export const sourceLabel = (v: string) => LEAD_SOURCES.find((s) => s.value === v)?.label ?? v;

export type LeadFormValues = { name: string; phone: string; source: string; interest: string; followUpOn: string };
export type LeadFormState = { error?: string; fieldErrors?: Partial<Record<keyof LeadFormValues, string>>; values?: LeadFormValues; savedAt?: number; message?: string } | null;
