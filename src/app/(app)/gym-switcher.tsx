"use client";

import { switchGym } from "./gyms/actions";

export function GymSwitcher({ gyms, currentId }: { gyms: { id: string; name: string }[]; currentId: string }) {
  return (
    <form action={switchGym}>
      <label htmlFor="gymId" className="sr-only">
        Switch gym
      </label>
      <select
        id="gymId"
        name="gymId"
        defaultValue={currentId}
        onChange={(e) => e.currentTarget.form?.requestSubmit()}
        className="max-w-[12rem] truncate rounded-lg border border-slate-300 bg-white px-2 py-1 text-sm text-slate-900"
      >
        {gyms.map((g) => (
          <option key={g.id} value={g.id}>
            {g.name}
          </option>
        ))}
      </select>
    </form>
  );
}
