// Shared by the weight form and its actions (no server-only imports here).
export type WeightValues = { weightKg: string; measuredOn: string; note: string };
export type WeightState = { error?: string; fieldErrors?: Partial<Record<keyof WeightValues, string>>; values?: WeightValues; savedAt?: number } | null;
export type WeightPoint = { id: string; day: string; kg: number; note: string | null; by: string };
