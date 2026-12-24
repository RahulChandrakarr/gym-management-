"use client";

import Link from "next/link";
import { useActionState } from "react";
import { signIn, signUp, type AuthState } from "./actions";

const input = "rounded border border-gray-400 bg-transparent px-3 py-2";

export function AuthForm({ mode }: { mode: "sign-up" | "sign-in" }) {
  const isSignUp = mode === "sign-up";
  const [state, action, pending] = useActionState<AuthState, FormData>(
    isSignUp ? signUp : signIn,
    null,
  );

  return (
    <main className="mx-auto flex w-full max-w-sm flex-col gap-4 p-6">
      <h1 className="text-2xl font-semibold">
        {isSignUp ? "Create your Tallyo account" : "Sign in to Tallyo"}
      </h1>
      <form action={action} className="flex flex-col gap-3">
        {isSignUp && (
          <input className={input} name="name" placeholder="Your name" autoComplete="name" required />
        )}
        <input className={input} name="email" type="email" placeholder="Email" autoComplete="email" required />
        <input
          className={input}
          name="password"
          type="password"
          placeholder="Password"
          autoComplete={isSignUp ? "new-password" : "current-password"}
          minLength={8}
          required
        />
        {state?.error && (
          <p role="alert" className="text-sm text-red-600">
            {state.error}
          </p>
        )}
        <button className="rounded bg-emerald-700 px-3 py-2 text-white disabled:opacity-50" disabled={pending}>
          {pending ? "Please wait..." : isSignUp ? "Sign up" : "Sign in"}
        </button>
      </form>
      <Link className="text-sm underline" href={isSignUp ? "/auth/sign-in" : "/auth/sign-up"}>
        {isSignUp ? "Already have an account? Sign in" : "New here? Create an account"}
      </Link>
    </main>
  );
}
