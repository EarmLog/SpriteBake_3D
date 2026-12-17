"use client";

import { ImageDown, Settings2 } from "lucide-react";
import { Boton } from "@/components/ui/Boton";
import { Slider } from "@/components/ui/Slider";

const TAMANOS = [64, 128, 256, 512];

export function PanelExportacion({
  configuracion,
  exportando,
  progreso,
  error,
  onCambiarConfiguracion,
  onGenerar,
  puedeExportar,
}) {
  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-sm font-semibold text-slate-100">Exportación de Spritesheet</h2>
        <Settings2 size={16} className="text-cyan-400" />
      </div>

      <div className="space-y-4">
        <div>
          <p className="mb-2 text-xs text-slate-400">Tamaño de celda (px)</p>
          <div className="grid grid-cols-4 gap-2">
            {TAMANOS.map((tamano) => {
              const activo = configuracion.anchoFrame === tamano && configuracion.altoFrame === tamano;
              return (
                <button
                  key={tamano}
                  type="button"
                  onClick={() => onCambiarConfiguracion({ anchoFrame: tamano, altoFrame: tamano })}
                  className={`rounded-lg border px-2 py-2 text-xs font-medium transition-colors ${
                    activo
                      ? "border-cyan-500 bg-cyan-500/15 text-cyan-200"
                      : "border-slate-700 bg-slate-950 text-slate-300 hover:bg-slate-800"
                  }`}
                >
                  {tamano}
                </button>
              );
            })}
          </div>
        </div>

        <Slider
          etiqueta="FPS de muestreo"
          valor={configuracion.fps}
          min={1}
          max={30}
          paso={1}
          onChange={(valor) => onCambiarConfiguracion({ fps: valor })}
        />

        <Slider
          etiqueta="Total de frames"
          valor={configuracion.totalFrames}
          min={1}
          max={64}
          paso={1}
          onChange={(valor) => onCambiarConfiguracion({ totalFrames: valor })}
        />

        <label className="flex flex-col gap-1.5 text-sm text-slate-200">
          <div className="flex items-center justify-between gap-2">
            <span className="text-slate-300">Columnas en grilla (0 = auto)</span>
            <span className="tabular-nums text-cyan-300">{configuracion.columnasGrilla}</span>
          </div>
          <input
            type="number"
            min={0}
            max={32}
            value={configuracion.columnasGrilla}
            onChange={(e) => onCambiarConfiguracion({ columnasGrilla: Number(e.target.value) || 0 })}
            className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 outline-none ring-cyan-500 focus:ring-2"
          />
        </label>

        <div className="space-y-2 rounded-lg border border-slate-800 bg-slate-950/50 p-3">
          <label className="flex items-center gap-2 text-sm text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={configuracion.fondoTransparente}
              onChange={(e) => onCambiarConfiguracion({ fondoTransparente: e.target.checked })}
              className="h-4 w-4 rounded border-slate-600 bg-slate-900 text-cyan-500 accent-cyan-500"
            />
            Fondo transparente (PNG con alpha)
          </label>

          {!configuracion.fondoTransparente && (
            <div className="flex items-center justify-between pt-1">
              <span className="text-xs text-slate-400">Color de fondo</span>
              <input
                type="color"
                value={configuracion.colorFondo || "#0f172a"}
                onChange={(e) => onCambiarConfiguracion({ colorFondo: e.target.value })}
                className="h-7 w-12 cursor-pointer rounded border border-slate-700 bg-slate-900 px-1"
              />
            </div>
          )}
        </div>

        {exportando && (
          <div className="rounded-lg border border-slate-700 bg-slate-950 p-3">
            <div className="mb-1 flex items-center justify-between text-xs text-slate-300">
              <span>Capturando frames...</span>
              <span>{progreso.porcentaje}%</span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-slate-800">
              <div
                className="h-full bg-cyan-500 transition-all duration-150"
                style={{ width: `${progreso.porcentaje}%` }}
              />
            </div>
            <p className="mt-1 text-[11px] text-slate-500">
              Frame {progreso.frameActual} de {progreso.totalFrames}
            </p>
          </div>
        )}

        {error && (
          <div className="rounded-lg border border-rose-500/40 bg-rose-950/60 px-3 py-2 text-xs text-rose-100">
            {error}
          </div>
        )}

        <Boton
          variante="primario"
          className="w-full"
          onClick={onGenerar}
          disabled={!puedeExportar || exportando}
        >
          <ImageDown size={16} />
          {exportando ? "Generando paquete..." : "Generar spritesheet + JSON"}
        </Boton>
      </div>
    </div>
  );
}
