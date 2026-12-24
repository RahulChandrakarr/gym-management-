export const TRAINER_FIELDS = ["fullName", "phone", "email", "specialization"] as const;
export type TrainerField = (typeof TRAINER_FIELDS)[number];
export type TrainerFormValues = Record<TrainerField, string>;
export type TrainerFormState = {
  error?: string;
  fieldErrors?: Partial<Record<TrainerField, string>>;
  values?: TrainerFormValues;
} | null;
export const EMPTY_TRAINER: TrainerFormValues = { fullName: "", phone: "", email: "", specialization: "" };
