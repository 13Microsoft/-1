import type { ReactNode } from "react";

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <section className={`rounded-lg border border-line bg-card px-4 py-4 ${className}`}>{children}</section>
  );
}

export function H2({ children }: { children: ReactNode }) {
  return <h2 className="font-serif text-xl font-semibold text-navy">{children}</h2>;
}

export function H3({ children }: { children: ReactNode }) {
  return <h3 className="mt-1 text-sm font-semibold tracking-wide text-copper">{children}</h3>;
}

export function P({ children }: { children: ReactNode }) {
  return <p className="text-sm leading-relaxed text-ink">{children}</p>;
}

export function Note({ children }: { children: ReactNode }) {
  return (
    <p className="rounded-md border border-line bg-paper px-3 py-2 text-sm leading-relaxed text-muted">{children}</p>
  );
}

export function Stat({ k, v, hint }: { k: string; v: string; hint?: string }) {
  return (
    <div className="rounded-md border border-line bg-paper px-3 py-2">
      <div className="text-xs text-muted">{k}</div>
      <div className="font-serif text-lg font-semibold text-navy">{v}</div>
      {hint ? <div className="text-xs text-muted">{hint}</div> : null}
    </div>
  );
}

export function ScrollTable({ children }: { children: ReactNode }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[36rem] border-collapse text-left text-xs">{children}</table>
    </div>
  );
}

export function Th({ children }: { children: ReactNode }) {
  return <th className="border-b border-line px-2 py-2 font-medium text-muted">{children}</th>;
}

export function Td({ children, strong = false }: { children: ReactNode; strong?: boolean }) {
  return (
    <td className={`border-b border-line px-2 py-2 tabular-nums ${strong ? "font-medium text-navy" : "text-ink"}`}>
      {children}
    </td>
  );
}

export function Qa({ q, children }: { q: string; children: ReactNode }) {
  return (
    <div className="border-t border-line pt-3">
      <p className="text-sm font-medium text-navy">{q}</p>
      <div className="mt-1 text-sm leading-relaxed text-ink">{children}</div>
    </div>
  );
}
