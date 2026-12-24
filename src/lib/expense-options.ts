// Shared by the expenses page, form and actions (no server-only imports here).
export const EXPENSE_CATEGORIES = [
  { value: "RENT", label: "Rent" },
  { value: "SALARY", label: "Salaries" },
  { value: "ELECTRICITY", label: "Electricity and water" },
  { value: "EQUIPMENT", label: "Equipment" },
  { value: "MAINTENANCE", label: "Repairs and cleaning" },
  { value: "MARKETING", label: "Marketing" },
  { value: "SUPPLIES", label: "Supplies" },
  { value: "OTHER", label: "Other" },
] as const;
export type ExpenseCategoryValue = (typeof EXPENSE_CATEGORIES)[number]["value"];
export const categoryLabel = (v: string) => EXPENSE_CATEGORIES.find((c) => c.value === v)?.label ?? v;

export type ExpenseFormValues = { category: string; amount: string; spentOn: string; note: string };
export type ExpenseFormState = {
  error?: string;
  fieldErrors?: Partial<Record<keyof ExpenseFormValues, string>>;
  values?: ExpenseFormValues;
  savedAt?: number;
  message?: string;
} | null;
