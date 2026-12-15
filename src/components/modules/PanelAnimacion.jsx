"use client";

import { Play, Pause, SkipBack, SkipForward } from "lucide-react";
import { Select } from "@/components/ui/Select";
import { Slider } from "@/components/ui/Slider";
import { Boton } from "@/components/ui/Boton";

export function PanelAnimacion({
  clips,
  clipActual,
  reproduciendo,
  tiempoActual,
  duracion,
  velocidad,
  onSeleccionarClip,
  onAlternarReproduccion,
  onIrATiempo,
  onCambiarVelocidad,
}) {
  const opciones = clips.length
    ? clips.map((clip) => ({ valor: clip.name, etiqueta: clip.name }))
    : [{ valor: "", etiqueta: "Sin animaciones" }];

  const formatearTiempo = (valor) => `${valor.toFixed(2)}s`;

  const manejarScrub = (nuevoTiempo) => {
    onIrATiempo(nuevoTiempo);
  };

  const pasoFrame = (direccion) => {
    const fps = 30;
    const delta = 1 / fps;
    const siguiente = Math.min(Math.max(0, tiempoActual + direccion * delta), duracion || 0);
    onIrATiempo(siguiente);
  };

  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-sm font-semibold text-slate-100">Animación</h2>
        <span className="text-[11px] text-slate-400">
          {clips.length} clip{clips.length === 1 ? "" : "s"}
        </span>
      </div>

      <div className="space-y-4">
        <Select
          etiqueta="Clip activo"
          valor={clipActual || ""}
          onChange={onSeleccionarClip}
          opciones={opciones}
        />

        <div className="flex items-center gap-2">
          <Boton
            variante="secundario"
            className="px-2.5"
            onClick={() => pasoFrame(-1)}
            disabled={!duracion}
            aria-label="Frame anterior"
          >
            <SkipBack size={16} />
          </Boton>
          <Boton
            variante="primario"
            className="flex-1"
            onClick={onAlternarReproduccion}
            disabled={!duracion}
          >
            {reproduciendo ? <Pause size={16} /> : <Play size={16} />}
            {reproduciendo ? "Pausar" : "Reproducir"}
          </Boton>
          <Boton
            variante="secundario"
            className="px-2.5"
            onClick={() => pasoFrame(1)}
            disabled={!duracion}
            aria-label="Frame siguiente"
          >
            <SkipForward size={16} />
          </Boton>
        </div>

        <label className="flex flex-col gap-1.5 text-sm text-slate-200">
          <div className="flex items-center justify-between gap-2">
            <span className="text-slate-300">Línea de tiempo</span>
            <span className="tabular-nums text-cyan-300">
              {formatearTiempo(tiempoActual)} / {formatearTiempo(duracion || 0)}
            </span>
          </div>
          <input
            type="range"
            min={0}
            max={duracion || 0}
            step={0.01}
            value={Math.min(tiempoActual, duracion || 0)}
            onChange={(e) => manejarScrub(Number(e.target.value))}
            className="h-2 w-full cursor-pointer appearance-none rounded-lg bg-slate-700 accent-cyan-400"
            disabled={!duracion}
          />
        </label>

        <Slider
          etiqueta="Velocidad"
          valor={velocidad}
          min={0.1}
          max={2}
          paso={0.1}
          sufijo="x"
          onChange={onCambiarVelocidad}
        />
      </div>
    </div>
  );
}
