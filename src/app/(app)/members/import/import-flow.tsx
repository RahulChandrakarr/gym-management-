"use client";

import Link from "next/link";
import { useActionState, useId } from "react";
import { importMembers, type ImportState, type PreviewState, previewImport } from "./actions";

const GENDER: Record<string, string> = { MALE: "Male", FEMALE: "Female", OTHER: "Other" };
const PREVIEW_ROWS = 50;

function formatISO(iso: string | null) {
  if (!iso) return "";
  return new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(new Date(`${iso}T00:00:00Z`));
}

export function ImportFlow() {
  const [preview, checkFile, checking] = useActionState<PreviewState, FormData>(previewImport, null);
  const [result, runImport, importing] = useActionState<ImportState, FormData>(importMembers, null);
  const id = useId();
  const valid = preview?.valid ?? [];
  const skipped = preview?.skipped ?? [];

  if (result?.imported !== undefined) {
    return (
      <section aria-labelledby={`${id}-done`} className="rounded-xl border border-green-300 bg-green-50 p-5">
        <h2 id={`${id}-done`} className="text-lg font-semibold text-green-800">
          {result.imported === 1 ? "1 member imported." : `${result.imported} members imported.`}
        </h2>
        {result.skipped && result.skipped.length > 0 && (
          <p className="mt-1 text-sm text-green-800">{result.skipped.length} skipped because they changed since the check (for example, someone added the same phone).</p>
        )}
        <div className="mt-4 flex flex-wrap gap-2">
          <Link href="/members" className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800">
            See members
          </Link>
          <button type="button" onClick={() => window.location.reload()} className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">
            Import another file
          </button>
        </div>
      </section>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <section aria-labelledby={`${id}-file`} className="rounded-xl border border-slate-200 bg-white p-4">
        <h2 id={`${id}-file`} className="text-sm font-semibold text-slate-900">
          1. Choose your file
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          A CSV or Excel (.xlsx) file with a header row. Tallyo looks for columns like Name, Phone, Email, Gender, Date of birth, Joined on, Height, Weight and Notes. Only Name is required.
        </p>
        <p className="mt-2 text-sm">
          <a href="/members/import/template?format=xlsx" download className="font-medium text-emerald-700 hover:underline">
            Download the Excel template
          </a>
          <span className="text-slate-400"> · </span>
          <a href="/members/import/template?format=csv" download className="font-medium text-emerald-700 hover:underline">
            CSV template
          </a>
        </p>
        <form action={checkFile} className="mt-3 flex flex-wrap items-center gap-3">
          <label htmlFor={`${id}-input`} className="sr-only">
            Member file
          </label>
          <input
            id={`${id}-input`}
            name="file"
            type="file"
            required
            accept=".csv,.xlsx,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
            className="text-sm text-slate-700 file:mr-3 file:rounded-lg file:border-0 file:bg-slate-100 file:px-3 file:py-2 file:text-sm file:font-medium file:text-slate-800"
          />
          <button disabled={checking} className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-60">
            {checking ? "Checking…" : "Check file"}
          </button>
        </form>
        {preview?.error && (
          <p role="alert" className="mt-3 text-sm text-red-600">
            {preview.error}
          </p>
        )}
      </section>

      {preview?.checkedAt && (
        <section aria-labelledby={`${id}-check`} className="rounded-xl border border-slate-200 bg-white">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-4 py-3">
            <div>
              <h2 id={`${id}-check`} className="text-sm font-semibold text-slate-900">
                2. Check and import
              </h2>
              <p role="status" className="text-sm text-slate-600">
                {preview.fileName}: {valid.length} ready to import
                {skipped.length > 0 && `, ${skipped.length} skipped`}.
                {preview.tooMany && " Only the first 1,000 rows were read."}
              </p>
              {preview.matched && <p className="text-xs text-slate-500">Columns found: {preview.matched.join(", ")}</p>}
            </div>
            {valid.length > 0 && (
              <form action={runImport}>
                <input type="hidden" name="rows" value={JSON.stringify(valid)} />
                <button disabled={importing} className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-60">
                  {importing ? "Importing…" : valid.length === 1 ? "Import 1 member" : `Import ${valid.length} members`}
                </button>
              </form>
            )}
          </div>
          {result?.error && (
            <p role="alert" className="px-4 pt-3 text-sm text-red-600">
              {result.error}
            </p>
          )}

          {skipped.length > 0 && (
            <div className="border-b border-slate-100 px-4 py-3">
              <h3 className="text-sm font-medium text-red-600">Skipped rows</h3>
              <ul aria-label="Skipped rows" className="mt-1 flex flex-col gap-1 text-sm">
                {skipped.map((s) => (
                  <li key={s.line} className="text-slate-700">
                    Row {s.line} · {s.name}: <span className="text-red-600">{s.reason}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {valid.length > 0 && (
            <div className="overflow-x-auto" tabIndex={0} role="region" aria-label="Members to import">
              <table className="w-full min-w-[640px] text-left text-sm">
                <caption className="sr-only">Members that will be imported</caption>
                <thead className="text-xs text-slate-500">
                  <tr className="border-b border-slate-100">
                    {["Row", "Name", "Phone", "Email", "Gender", "Joined on"].map((h) => (
                      <th key={h} scope="col" className="px-4 py-2 font-medium">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {valid.slice(0, PREVIEW_ROWS).map((r) => (
                    <tr key={r.line}>
                      <td className="px-4 py-2 text-slate-500">{r.line}</td>
                      <th scope="row" className="px-4 py-2 font-medium text-slate-900">
                        {r.fullName}
                      </th>
                      <td className="px-4 py-2 text-slate-700">{r.phone}</td>
                      <td className="px-4 py-2 text-slate-700">{r.email}</td>
                      <td className="px-4 py-2 text-slate-700">{r.gender ? GENDER[r.gender] : ""}</td>
                      <td className="px-4 py-2 text-slate-700">{formatISO(r.joinedOn)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {valid.length > PREVIEW_ROWS && <p className="px-4 py-3 text-xs text-slate-500">Showing the first {PREVIEW_ROWS} of {valid.length}.</p>}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
