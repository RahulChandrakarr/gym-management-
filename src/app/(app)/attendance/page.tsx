import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { PageSkeleton } from "@/components/ui";
import { getRoster } from "@/lib/attendance";
import { addDays, formatDate, isISODate, todayISO } from "@/lib/dates";
import { canMarkAttendance, getGymContext } from "@/lib/gym";
import { SeatGrid } from "./seat-grid";

export const metadata: Metadata = { title: "Attendance · Tallyo" };

export default function AttendancePage({ searchParams }: PageProps<"/attendance">) {
  return (
    <div className="mx-auto w-full max-w-6xl p-4 sm:p-6">
      <Suspense fallback={<PageSkeleton />}>
        <Attendance searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function Attendance({ searchParams }: { searchParams: PageProps<"/attendance">["searchParams"] }) {
  const raw = (await searchParams).date;
  const { gym, role } = await getGymContext();
  const today = todayISO();
  const requested = Array.isArray(raw) ? raw[0] : raw;
  const day = requested && isISODate(requested) && requested <= today ? requested : today;
  const seats = await getRoster(gym.id, day);
  const isToday = day === today;

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Attendance</h1>
          <p className="text-sm text-slate-500">{isToday ? `Today, ${formatDate(day)}` : formatDate(day)}</p>
        </div>
        <form className="flex items-center gap-2" aria-label="Pick a day">
          <Link
            href={`/attendance?date=${addDays(day, -1)}`}
            aria-label="Previous day"
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 hover:bg-slate-50"
          >
            ‹
          </Link>
          <label htmlFor="attendance-date" className="sr-only">
            Date
          </label>
          <input
            id="attendance-date"
            type="date"
            name="date"
            defaultValue={day}
            max={today}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
          />
          <button className="rounded-lg bg-slate-900 px-3 py-2 text-sm font-medium text-white">Go</button>
          {isToday ? (
            <span aria-disabled className="rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-300">
              ›
            </span>
          ) : (
            <Link
              href={`/attendance?date=${addDays(day, 1)}`}
              aria-label="Next day"
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 hover:bg-slate-50"
            >
              ›
            </Link>
          )}
          {!isToday && (
            <Link href="/attendance" className="text-sm font-medium text-emerald-700 hover:underline">
              Today
            </Link>
          )}
        </form>
      </div>
      {/* Keyed by day so local toggles reset when the day changes. */}
      <SeatGrid key={day} seats={seats} day={day} canEdit={canMarkAttendance(role)} />
    </div>
  );
}
