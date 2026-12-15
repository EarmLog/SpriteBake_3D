"use client";

import { Camera, Focus, RotateCw } from "lucide-react";
import { Boton } from "@/components/ui/Boton";
import { Slider } from "@/components/ui/Slider";
import { DIRECCIONES_4, DIRECCIONES_8, PRESETS_CAMARA } from "@/lib/motor3d/controladorCamara";

export function PanelCamara({
  presetActivo,
  zoom,
  modoDirecciones,
  direccionActiva,
  onAplicarPreset,
  onCambiarZoom,
  onEncuadrar,
  onCambiarModoDirecciones,
  onSeleccionarDireccion,
}) {
  const direcciones = modoDirecciones === 4 ? DIRECCIONES_4 : DIRECCIONES_8;

  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-sm font-semibold text-slate-100">Cámara</h2>
        <Camera size={16} className="text-cyan-400" />
      </div>

      <div className="space-y-4">
        <div>
          <p className="mb-2 text-xs text-slate-400">Perspectiva</p>
          <div className="grid grid-cols-2 gap-2">
            {Object.entries(PRESETS_CAMARA).map(([id, preset]) => (
              <button
                key={id}
                type="button"
                onClick={() => onAplicarPreset(id)}
                className={`rounded-lg border px-2 py-2 text-xs font-medium transition-colors ${
                  presetActivo === id
                    ? "border-cyan-500 bg-cyan-500/15 text-cyan-200"
                    : "border-slate-700 bg-slate-950 text-slate-300 hover:bg-slate-800"
                }`}
              >
                {preset.nombre}
              </button>
            ))}
          </div>
        </div>

        <Slider etiqueta="Zoom" valor={zoom} min={0.6} max={4} paso={0.05} onChange={onCambiarZoom} />

        <Boton variante="secundario" className="w-full" onClick={onEncuadrar}>
          <Focus size={16} />
          Auto-encuadrar
        </Boton>

        <div>
          <div className="mb-2 flex items-center justify-between">
            <p className="text-xs text-slate-400">Direcciones</p>
            <div className="inline-flex rounded-md border border-slate-700 p-0.5">
              {[4, 8].map((cantidad) => (
                <button
                  key={cantidad}
                  type="button"
                  onClick={() => onCambiarModoDirecciones(cantidad)}
                  className={`rounded px-2 py-1 text-[11px] ${
                    modoDirecciones === cantidad
                      ? "bg-cyan-500/20 text-cyan-200"
                      : "text-slate-400 hover:text-slate-200"
                  }`}
                >
                  {cantidad}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-4 gap-2">
            {direcciones.map((direccion) => (
              <button
                key={direccion.id}
                type="button"
                onClick={() => onSeleccionarDireccion(direccion)}
                className={`rounded-lg border px-2 py-2 text-xs font-semibold transition-colors ${
                  direccionActiva === direccion.id
                    ? "border-cyan-500 bg-cyan-500/15 text-cyan-200"
                    : "border-slate-700 bg-slate-950 text-slate-300 hover:bg-slate-800"
                }`}
              >
                {direccion.etiqueta}
              </button>
            ))}
          </div>
          <p className="mt-2 flex items-center gap-1 text-[11px] text-slate-500">
            <RotateCw size={12} />
            Rota el personaje para exportar vistas direccionales.
          </p>
        </div>
      </div>
    </div>
  );
}
