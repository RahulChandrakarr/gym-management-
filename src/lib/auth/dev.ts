// Test sign-in for local development only. Never active in a production build.
// Turn it on with TALLYO_DEV_AUTH=1 in .env, then open /dev/login.
export const DEV_AUTH = process.env.NODE_ENV === "development" && process.env.TALLYO_DEV_AUTH === "1";

export const DEV_USER_COOKIE = "tallyo_dev_user";

export const DEV_USERS = [
  { id: "dev-admin", name: "Asha Admin", email: "admin@tallyo.test", label: "Platform admin" },
  { id: "dev-owner", name: "Vikram Owner", email: "owner@tallyo.test", label: "Gym owner" },
  { id: "dev-owner-2", name: "Neha Owner", email: "owner2@tallyo.test", label: "Second gym owner" },
  { id: "dev-staff", name: "Ravi Staff", email: "staff@tallyo.test", label: "Front desk staff" },
  { id: "dev-trainer", name: "Kabir Trainer", email: "trainer@tallyo.test", label: "Trainer" },
  { id: "dev-member", name: "Priya Member", email: "member@tallyo.test", label: "Gym member" },
] as const;

export function findDevUser(id: string | undefined) {
  return DEV_USERS.find((u) => u.id === id);
}
