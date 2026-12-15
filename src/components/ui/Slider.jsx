"use client";

export function Slider({ etiqueta, valor, min, max, paso = 1, onChange, sufijo = "" }) {
  return (
    <label className="flex flex-col gap-1.5 text-sm text-slate-200">
      <div className="flex items-center justify-between gap-2">
        <span className="text-slate-300">{etiqueta}</span>
        <span className="tabular-nums text-cyan-300">{valor}{sufijo}</span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={paso}
        value={valor}
        onChange={(e) => onChange(Number(e.target.value))}
        className="h-2 w-full cursor-pointer appearance-none rounded-lg bg-slate-700 accent-cyan-400"
      />
    </label>
  );
}
