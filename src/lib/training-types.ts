// The training types every new gym starts with (the same ones the old gimi app seeded).
export const TRAINING_TYPES: [string, string][] = [
  ...["Back", "Chest", "Legs", "Shoulders", "Arms", "Core"].map((n) => [n, "Main muscle groups"] as [string, string]),
  ...["Biceps", "Triceps", "Forearms"].map((n) => [n, "Arms"] as [string, string]),
  ...["Quadriceps", "Hamstrings", "Glutes", "Calves"].map((n) => [n, "Legs"] as [string, string]),
  ...["Abs", "Obliques", "Lower Back"].map((n) => [n, "Core"] as [string, string]),
  ...[
    "Strength Training", "Hypertrophy", "Endurance", "Powerlifting", "Bodybuilding", "Functional Training",
    "Cross Training", "HIIT", "Circuit Training", "Mobility", "Flexibility", "Cardio", "Plyometrics",
  ].map((n) => [n, "Training styles"] as [string, string]),
];
