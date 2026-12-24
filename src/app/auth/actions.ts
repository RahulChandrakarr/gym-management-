"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { DEV_AUTH, DEV_USER_COOKIE } from "@/lib/auth/dev";
import { auth } from "@/lib/auth/server";
import { homePathFor } from "@/lib/gym";

export type AuthState = { error: string } | null;

function field(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

export async function signUp(_: AuthState, formData: FormData): Promise<AuthState> {
  const { data, error } = await auth.signUp.email({
    name: field(formData, "name").trim(),
    email: field(formData, "email").trim(),
    password: field(formData, "password"),
  });
  if (error) return { error: error.message || "Could not create the account" };
  revalidatePath("/", "layout");
  redirect(data?.user ? await homePathFor(data.user.id, data.user.email ?? "") : "/gyms/new");
}

export async function signIn(_: AuthState, formData: FormData): Promise<AuthState> {
  const { data, error } = await auth.signIn.email({
    email: field(formData, "email").trim(),
    password: field(formData, "password"),
  });
  if (error) return { error: error.message || "Could not sign in" };
  revalidatePath("/", "layout");
  redirect(data?.user ? await homePathFor(data.user.id, data.user.email ?? "") : "/dashboard");
}

export async function signOut() {
  if (DEV_AUTH) {
    (await cookies()).delete(DEV_USER_COOKIE);
    revalidatePath("/", "layout");
    redirect("/dev/login");
  }
  await auth.signOut();
  redirect("/auth/sign-in");
}
