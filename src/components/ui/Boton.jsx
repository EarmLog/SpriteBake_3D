"use client";

import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function Boton({
  children,
  variante = "primario",
  className = "",
  tipo = "button",
  ...props
}) {
  const base =
    "inline-flex items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50";
  const variantes = {
    primario: "bg-cyan-500 text-slate-950 hover:bg-cyan-400",
    secundario: "bg-slate-700 text-slate-100 hover:bg-slate-600",
    fantasma: "bg-transparent text-slate-200 hover:bg-slate-800 border border-slate-700",
    peligro: "bg-rose-500 text-white hover:bg-rose-400",
  };

  return (
    <button
      type={tipo}
      className={twMerge(clsx(base, variantes[variante], className))}
      {...props}
    >
      {children}
    </button>
  );
}
