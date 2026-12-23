import type { ReactNode } from "react";

export function AdminSection({ title, children }: { title: ReactNode; children: ReactNode }) {
  return (
    <section className="rounded-xl border border-white/10 bg-white/[0.03] p-4 space-y-4">
      <h3 className="text-sm font-semibold text-cyan-300 tracking-wide">
        {title}
      </h3>
      {children}
    </section>
  );
}
