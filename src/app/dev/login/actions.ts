"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { DEV_AUTH, DEV_USER_COOKIE, findDevUser } from "@/lib/auth/dev";
import { homePathFor } from "@/lib/gym";

export async function devSignIn(userId: string) {
  const user = findDevUser(userId);
  if (!DEV_AUTH || !user) return;
  (await cookies()).set(DEV_USER_COOKIE, userId, { httpOnly: true, sameSite: "lax", path: "/" });
  revalidatePath("/", "layout");
  redirect(await homePathFor(userId, user.email));
}
