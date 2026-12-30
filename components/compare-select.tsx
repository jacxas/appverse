"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";

type Option = { slug: string; name: string; category: string };

export function CompareSelect({ options, a, b }: { options: Option[]; a?: string; b?: string }) {
  const router = useRouter();
  const [selA, setSelA] = useState(a ?? "");
  const [selB, setSelB] = useState(b ?? "");

  const sorted = useMemo(() => [...options].sort((x, y) => x.name.localeCompare(y.name, "es")), [options]);

  function compare() {
    if (selA && selB) router.push(`/compare?a=${selA}&b=${selB}`);
  }

  const selectCls = "input-base w-full px-3 py-2.5 text-sm";

  return (
    <div className="glass flex flex-col gap-3 rounded-2xl p-5 sm:flex-row sm:items-end">
      <label className="flex-1">
        <span className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-faint">Aplicación A</span>
        <select className={selectCls} value={selA} onChange={(e) => setSelA(e.target.value)}>
          <option value="">Elegir…</option>
          {sorted.map((o) => <option key={o.slug} value={o.slug}>{o.name} · {o.category}</option>)}
        </select>
      </label>
      <span className="hidden pb-2.5 text-faint sm:block">vs</span>
      <label className="flex-1">
        <span className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-faint">Aplicación B</span>
        <select className={selectCls} value={selB} onChange={(e) => setSelB(e.target.value)}>
          <option value="">Elegir…</option>
          {sorted.map((o) => <option key={o.slug} value={o.slug}>{o.name} · {o.category}</option>)}
        </select>
      </label>
      <button onClick={compare} disabled={!selA || !selB} className="btn-primary shrink-0 px-5 py-2.5 text-sm disabled:opacity-50 disabled:filter-none">
        Comparar
      </button>
    </div>
  );
}
