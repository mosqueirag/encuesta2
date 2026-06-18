"use client";

import { useState } from "react";

export default function BarChart({ title, data }) {
  const [active, setActive] = useState(null);
  const max = Math.max(1, ...data.map((item) => item.value));

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-soft">
      <div className="mb-4 flex items-start justify-between gap-3">
        <h3 className="font-semibold text-slate-950">{title}</h3>
        {active ? (
          <span className="rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700">
            {active.label}: {active.value}
          </span>
        ) : null}
      </div>
      <div className="space-y-3">
        {data.map((item) => {
          const width = `${Math.max(4, (item.value / max) * 100)}%`;
          return (
            <button
              key={item.label}
              type="button"
              onMouseEnter={() => setActive(item)}
              onFocus={() => setActive(item)}
              onMouseLeave={() => setActive(null)}
              className="focus-ring block w-full rounded-md text-left"
            >
              <div className="mb-1 flex justify-between gap-3 text-sm">
                <span className="truncate text-slate-700">{item.label}</span>
                <span className="font-semibold text-slate-950">{item.value}</span>
              </div>
              <div className="h-3 overflow-hidden rounded-full bg-slate-100">
                <div className="h-full rounded-full bg-brand-500 transition-all" style={{ width }} />
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
