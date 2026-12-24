import type { ReactNode } from "react";

interface MetricCardProps {
  label: string;
  value: string;
  subtext?: string;
  tone?: "default" | "positive" | "warning" | "danger";
  action?: ReactNode;
}

export function MetricCard({
  label,
  value,
  subtext,
  tone = "default",
  action,
}: MetricCardProps) {
  const toneClass =
    tone === "positive"
      ? "text-emerald-700"
      : tone === "warning"
      ? "text-amber-700"
      : tone === "danger"
      ? "text-rose-700"
      : "text-navy-900";

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-3">
      <div className="flex items-start justify-between gap-3">
        <p className="text-[13px] font-medium text-slate-600 leading-snug">{label}</p>
        {action}
      </div>
      <div className="space-y-1">
        <p className={`font-mono text-2xl font-semibold tracking-tight tabular-nums ${toneClass}`}>
          {value}
        </p>
        {subtext && (
          <p className="text-xs text-slate-500 leading-relaxed">{subtext}</p>
        )}
      </div>
    </div>
  );
}
