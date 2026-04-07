"use client";

import { useEffect, useState, type InputHTMLAttributes } from "react";

interface Props extends Omit<InputHTMLAttributes<HTMLInputElement>, "value" | "onChange" | "type"> {
  value: number;
  onChange: (n: number) => void;
  /** Allow fractional digits (e.g. USD with cents). */
  decimal?: boolean;
}

/**
 * Number input that formats with thousand separators while typing.
 * Stores the raw number, displays "1,234,567" (or "1,234.56" with decimal).
 */
export function NumberInput({ value, onChange, decimal = false, ...rest }: Props) {
  const [text, setText] = useState(() => format(value, decimal));

  // Sync display when external value changes (e.g. store reset, draft load).
  useEffect(() => {
    // only re-sync when the underlying numeric value differs from what's currently typed
    const currentNum = parse(text, decimal);
    if (currentNum !== value) setText(format(value, decimal));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  return (
    <input
      type="text"
      inputMode={decimal ? "decimal" : "numeric"}
      value={text}
      onChange={(e) => {
        const raw = e.target.value;
        const cleaned = decimal
          ? raw.replace(/[^\d.]/g, "")
          : raw.replace(/[^\d]/g, "");

        if (decimal) {
          const [intPart = "", ...fracParts] = cleaned.split(".");
          const intFormatted = intPart === "" ? "" : Number(intPart).toLocaleString("en-US");
          const hasDot = cleaned.includes(".");
          const frac = hasDot ? "." + fracParts.join("").slice(0, 2) : "";
          setText(intFormatted + frac);
          onChange(Number((intPart || "0") + frac) || 0);
        } else {
          if (cleaned === "") {
            setText("");
            onChange(0);
            return;
          }
          const n = Number(cleaned);
          setText(n.toLocaleString("en-US"));
          onChange(n);
        }
      }}
      {...rest}
    />
  );
}

function format(n: number, decimal: boolean): string {
  if (!n) return "";
  if (decimal) {
    return n.toLocaleString("en-US", { maximumFractionDigits: 2 });
  }
  return Math.round(n).toLocaleString("en-US");
}

function parse(s: string, decimal: boolean): number {
  const cleaned = decimal ? s.replace(/[^\d.]/g, "") : s.replace(/[^\d]/g, "");
  if (cleaned === "" || cleaned === ".") return 0;
  return Number(cleaned) || 0;
}
