"use client";

import { useSyncExternalStore } from "react";
import { Moon, Sun } from "lucide-react";

/**
 * Day and night mode. The choice is stored in localStorage ("tallyo-theme"); until someone
 * chooses, the device setting decides. THEME_SCRIPT (in the root layout's <head>) applies it
 * before the first paint, so there is no flash of the wrong theme.
 */
export const THEME_KEY = "tallyo-theme";

export const THEME_SCRIPT = `(function(){try{var t=localStorage.getItem("${THEME_KEY}");var d=t?t==="dark":window.matchMedia("(prefers-color-scheme: dark)").matches;var h=document.documentElement;h.classList.toggle("theme-dark",d);h.style.colorScheme=d?"dark":"light";}catch(e){}})();`;

function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  return () => observer.disconnect();
}

const isDark = () => document.documentElement.classList.contains("theme-dark");

export function setTheme(dark: boolean) {
  const h = document.documentElement;
  h.classList.toggle("theme-dark", dark);
  h.style.colorScheme = dark ? "dark" : "light";
  try {
    localStorage.setItem(THEME_KEY, dark ? "dark" : "light");
  } catch {
    // Private mode: the choice lasts until the tab closes.
  }
}

export function ThemeToggle({ className = "" }: { className?: string }) {
  // On the server we cannot know the theme; render the night icon until the browser takes over.
  const dark = useSyncExternalStore(subscribe, isDark, () => true);
  return (
    <button
      type="button"
      onClick={() => setTheme(!dark)}
      aria-label={dark ? "Switch to day mode" : "Switch to night mode"}
      title={dark ? "Day mode" : "Night mode"}
      className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[var(--line-2)] bg-[var(--tint)] text-[var(--ink)] transition-colors hover:bg-[var(--tint-2)] ${className}`}
    >
      {dark ? <Sun aria-hidden className="h-5 w-5" /> : <Moon aria-hidden className="h-5 w-5" />}
    </button>
  );
}
