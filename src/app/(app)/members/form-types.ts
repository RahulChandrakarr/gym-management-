export const MEMBER_FIELDS = [
  "fullName",
  "phone",
  "email",
  "gender",
  "dateOfBirth",
  "joinedOn",
  "status",
  "heightCm",
  "weightKg",
  "trainerId",
  "bodyNotes",
  "dietPlan",
] as const;

export type MemberField = (typeof MEMBER_FIELDS)[number];
export type MemberFormValues = Record<MemberField, string>;

export type MemberFormState = {
  error?: string;
  fieldErrors?: Partial<Record<MemberField, string>>;
  values?: MemberFormValues;
} | null;

export const GENDERS = [
  { value: "MALE", label: "Male" },
  { value: "FEMALE", label: "Female" },
  { value: "OTHER", label: "Other" },
] as const;

export const STATUSES = [
  { value: "ACTIVE", label: "Active" },
  { value: "INACTIVE", label: "Inactive" },
  { value: "EXPIRED", label: "Expired" },
] as const;

export const EMPTY_MEMBER: MemberFormValues = {
  fullName: "",
  phone: "",
  email: "",
  gender: "",
  dateOfBirth: "",
  joinedOn: "",
  status: "ACTIVE",
  heightCm: "",
  weightKg: "",
  trainerId: "",
  bodyNotes: "",
  dietPlan: "",
};
