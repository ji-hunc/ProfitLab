import { cn, formatKRW, formatPct } from "@/lib/utils";

export function ProfitBadge({ net, marginRate }: { net: number; marginRate: number }) {
  const positive = net >= 0;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-lg font-bold",
        positive
          ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300"
          : "bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300",
      )}
    >
      <span>{formatKRW(net)}</span>
      <span className="text-sm opacity-70">{formatPct(marginRate)}</span>
    </span>
  );
}
