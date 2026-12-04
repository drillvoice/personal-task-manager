"use client";

import Link from "next/link";
import { useState } from "react";

export type ReviewHistoryRow = {
  id: string;
  weekStartDate: string;
  weekLabel: string;
  statusLabel: string;
  reflectionNotes: string;
  priorities: { title: string; done: boolean }[];
};

const chipClass =
  "font-mono rounded-full border px-3 py-1 text-[11px] font-medium border-line text-ink-soft";

/** Rows arrive newest week first. */
export function ReviewHistoryList({ rows }: { rows: ReviewHistoryRow[] }) {
  const [selecting, setSelecting] = useState(false);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [rangeFrom, setRangeFrom] = useState("");
  const [rangeTo, setRangeTo] = useState("");

  const toggle = (id: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const selectLatest = (count: number) => {
    setSelected(new Set(rows.slice(0, count).map((r) => r.id)));
  };

  const selectRange = (from: string, to: string) => {
    setRangeFrom(from);
    setRangeTo(to);
    if (!from || !to) return;
    const [lo, hi] = from <= to ? [from, to] : [to, from];
    setSelected(
      new Set(
        rows
          .filter((r) => r.weekStartDate >= lo && r.weekStartDate <= hi)
          .map((r) => r.id),
      ),
    );
  };

  const exitSelecting = () => {
    setSelecting(false);
    setSelected(new Set());
    setRangeFrom("");
    setRangeTo("");
  };

  const exportIds = rows.filter((r) => selected.has(r.id)).map((r) => r.id);
  const weekOptions = rows.map((r) => (
    <option key={r.id} value={r.weekStartDate}>
      {r.weekLabel}
    </option>
  ));

  if (rows.length === 0) {
    return (
      <p className="font-mono text-[12px] text-ink-soft">
        No reviews yet. Start one from the Review tab.
      </p>
    );
  }

  return (
    <>
      {selecting ? (
        <div className="card mb-3 space-y-3 p-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono w-14 text-[11px] text-ink-soft">
              quick
            </span>
            <button type="button" className={chipClass} onClick={() => selectLatest(4)}>
              Last 4
            </button>
            <button type="button" className={chipClass} onClick={() => selectLatest(6)}>
              Last 6
            </button>
            <button
              type="button"
              className={chipClass}
              onClick={() => selectLatest(rows.length)}
            >
              All
            </button>
            <button
              type="button"
              className={chipClass}
              onClick={() => setSelected(new Set())}
            >
              None
            </button>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono w-14 text-[11px] text-ink-soft">
              range
            </span>
            <select
              aria-label="From week"
              value={rangeFrom}
              onChange={(e) => selectRange(e.target.value, rangeTo)}
              className="font-mono rounded border border-line bg-paper px-2 py-1 text-[12px]"
            >
              <option value="">from…</option>
              {weekOptions}
            </select>
            <span className="font-mono text-[11px] text-ink-soft">to</span>
            <select
              aria-label="To week"
              value={rangeTo}
              onChange={(e) => selectRange(rangeFrom, e.target.value)}
              className="font-mono rounded border border-line bg-paper px-2 py-1 text-[12px]"
            >
              <option value="">to…</option>
              {weekOptions}
            </select>
          </div>
          <div className="flex flex-wrap items-center gap-2 border-t border-line pt-3">
            {exportIds.length > 0 ? (
              <Link
                href={`/review/export?ids=${exportIds.join(",")}`}
                className="font-mono rounded-full px-4 py-2 text-[12px] font-semibold bg-ink text-paper"
              >
                Export {exportIds.length} review{exportIds.length === 1 ? "" : "s"} →
              </Link>
            ) : (
              <span className="font-mono text-[12px] text-ink-soft">
                Select reviews to export
              </span>
            )}
            <button
              type="button"
              onClick={exitSelecting}
              className="font-mono px-2 py-1.5 text-[12px] text-ink-soft"
            >
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <div className="mb-3">
          <button
            type="button"
            onClick={() => setSelecting(true)}
            className="font-mono rounded-full border px-3 py-1.5 text-[12px] font-semibold border-ink text-ink"
          >
            Batch export
          </button>
        </div>
      )}

      <ul className="space-y-2">
        {rows.map((r) => {
          const checked = selected.has(r.id);
          const body = (
            <>
              <div className="mb-1 flex items-center justify-between gap-2">
                <span className="flex items-center gap-2">
                  {selecting && (
                    <input
                      type="checkbox"
                      checked={checked}
                      readOnly
                      tabIndex={-1}
                      className="accent-[var(--color-ink)]"
                    />
                  )}
                  <span className="font-display text-[14px] font-semibold">
                    {r.weekLabel}
                  </span>
                </span>
                <span className="font-mono text-[11px] text-ink-soft">
                  {r.statusLabel}
                </span>
              </div>
              {r.priorities.length > 0 && (
                <ul className="mb-1">
                  {r.priorities.map((p, i) => (
                    <li key={i} className="flex items-center gap-2 py-0.5 text-[13px]">
                      <span
                        className={`font-mono text-[11px] ${p.done ? "text-teal" : "text-ink-soft"}`}
                      >
                        {p.done ? "✓" : "○"}
                      </span>
                      <span className={p.done ? "text-ink-soft" : "text-ink"}>
                        {p.title}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
              {r.reflectionNotes && (
                <p className="text-[13px] text-ink">{r.reflectionNotes}</p>
              )}
            </>
          );
          return (
            <li key={r.id}>
              {selecting ? (
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={checked}
                  onClick={() => toggle(r.id)}
                  className="block w-full card p-3 text-left transition-colors hover:border-[var(--color-ink-soft)]"
                  style={checked ? { borderColor: "var(--color-ink)" } : undefined}
                >
                  {body}
                </button>
              ) : (
                <Link
                  href={`/review/${r.id}`}
                  className="block card p-3 transition-colors hover:border-[var(--color-ink-soft)]"
                >
                  {body}
                </Link>
              )}
            </li>
          );
        })}
      </ul>
    </>
  );
}
