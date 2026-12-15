"use client";

import { useId, useState } from "react";
import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";

export type RowColumn = {
  name: string;
  label: string;
  placeholder?: string;
  maxLength?: number;
  /** Tailwind grid track, e.g. "8rem" or "1fr". */
  width?: string;
  multiline?: boolean;
};

type Row = { key: number; values: Record<string, string> };

/**
 * Editable list of rows. Each column is submitted as repeated form fields with the column name,
 * so the server reads them with formData.getAll(name) in row order.
 */
export function RowsEditor({
  columns,
  initial,
  addLabel,
  max = 30,
}: {
  columns: RowColumn[];
  initial: Record<string, string>[];
  addLabel: string;
  max?: number;
}) {
  const idPrefix = useId();
  const [rows, setRows] = useState<Row[]>(() => initial.map((values, i) => ({ key: i, values })));
  const [nextKey, setNextKey] = useState(initial.length);
  const grid = { gridTemplateColumns: `${columns.map((c) => c.width ?? "1fr").join(" ")} auto` };

  const empty = () => Object.fromEntries(columns.map((c) => [c.name, ""]));
  const move = (index: number, dir: -1 | 1) =>
    setRows((r) => {
      const copy = [...r];
      [copy[index], copy[index + dir]] = [copy[index + dir], copy[index]];
      return copy;
    });

  return (
    <div className="space-y-3">
      <div className="hidden gap-3 px-1 text-sm font-semibold text-pit-muted sm:grid" style={grid}>
        {columns.map((c) => (
          <span key={c.name}>{c.label}</span>
        ))}
        <span className="w-[7.75rem]" />
      </div>
      <ul className="space-y-3">
        {rows.map((row, index) => (
          <li key={row.key} className="grid gap-2 rounded-2xl border border-line bg-paper p-3 sm:items-start sm:gap-3 sm:border-0 sm:bg-transparent sm:p-0" style={grid}>
            {columns.map((c) => {
              const id = `${idPrefix}-${row.key}-${c.name}`;
              const common = {
                id,
                name: c.name,
                defaultValue: row.values[c.name] ?? "",
                placeholder: c.placeholder,
                maxLength: c.maxLength,
                className: "w-full rounded-xl border-2 border-line bg-white px-3 py-2 outline-none focus:border-leaf",
              };
              return (
                <div key={c.name} className="max-sm:col-span-full">
                  <label htmlFor={id} className="mb-1 block text-xs font-semibold text-pit-muted sm:sr-only">
                    {c.label}
                  </label>
                  {c.multiline ? <textarea rows={2} {...common} /> : <input {...common} />}
                </div>
              );
            })}
            <div className="flex gap-1 max-sm:col-span-full">
              <button type="button" aria-label="Pomeri gore" disabled={index === 0} onClick={() => move(index, -1)} className="grid size-9 place-items-center rounded-lg border border-line bg-white hover:bg-blossom disabled:invisible">
                <ArrowUp aria-hidden className="size-4" />
              </button>
              <button type="button" aria-label="Pomeri dole" disabled={index === rows.length - 1} onClick={() => move(index, 1)} className="grid size-9 place-items-center rounded-lg border border-line bg-white hover:bg-blossom disabled:invisible">
                <ArrowDown aria-hidden className="size-4" />
              </button>
              <button type="button" aria-label="Ukloni red" onClick={() => setRows((r) => r.filter((x) => x.key !== row.key))} className="grid size-9 place-items-center rounded-lg border border-line bg-white text-cherry-deep hover:bg-blossom">
                <Trash2 aria-hidden className="size-4" />
              </button>
            </div>
          </li>
        ))}
      </ul>
      {rows.length < max && (
        <button
          type="button"
          onClick={() => {
            setRows((r) => [...r, { key: nextKey, values: empty() }]);
            setNextKey((k) => k + 1);
          }}
          className="inline-flex items-center gap-2 rounded-full border-2 border-dashed border-line px-4 py-2 font-semibold hover:border-leaf"
        >
          <Plus aria-hidden className="size-4" /> {addLabel}
        </button>
      )}
    </div>
  );
}
