"use client";

export function Select({ etiqueta, valor, onChange, opciones = [], className = "" }) {
  return (
    <label className={`flex flex-col gap-1.5 text-sm text-slate-200 ${className}`}>
      {etiqueta && <span className="text-slate-300">{etiqueta}</span>}
      <select
        value={valor}
        onChange={(e) => onChange(e.target.value)}
        className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-100 outline-none ring-cyan-500 focus:ring-2"
      >
        {opciones.map((opcion) => (
          <option key={opcion.valor} value={opcion.valor}>
            {opcion.etiqueta}
          </option>
        ))}
      </select>
    </label>
  );
}
