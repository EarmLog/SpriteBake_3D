"use client";

import { Download, Image as ImageIcon, FileJson } from "lucide-react";
import { ModalFlotante } from "@/components/ui/ModalFlotante";
import { Boton } from "@/components/ui/Boton";

export function ModalPrevisualizacion({
  abierto,
  onCerrar,
  resultado,
  onDescargarPng,
  onDescargarJson,
}) {
  return (
    <ModalFlotante
      abierto={abierto}
      onCerrar={onCerrar}
      titulo="Previsualización del spritesheet"
      maxAncho="max-w-6xl"
    >
      {!resultado ? (
        <div className="py-10 text-center text-sm text-slate-400">
          No hay spritesheet generado todavía.
        </div>
      ) : (
        <div className="grid gap-4 lg:grid-cols-[1fr_320px]">
          <div className="min-w-0 rounded-xl border border-slate-800 bg-slate-950 p-3">
            <div className="mb-2 flex items-center gap-2 text-xs text-slate-400">
              <ImageIcon size={14} />
              <span>Spritesheet generado</span>
            </div>
            <div
              className="max-h-[60vh] overflow-auto rounded-lg border border-slate-800 p-2"
              style={{
                backgroundImage:
                  "linear-gradient(45deg, #1e293b 25%, transparent 25%), linear-gradient(-45deg, #1e293b 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #1e293b 75%), linear-gradient(-45deg, transparent 75%, #1e293b 75%)",
                backgroundSize: "24px 24px",
                backgroundPosition: "0 0, 0 12px, 12px -12px, -12px 0px",
                backgroundColor: "#0f172a",
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={resultado.lienzo.toDataURL("image/png")}
                alt="Spritesheet generado"
                className="mx-auto block max-w-full"
                style={{ imageRendering: "pixelated" }}
              />
            </div>
          </div>

          <div className="space-y-4">
            <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
              <h3 className="mb-3 text-sm font-semibold text-slate-100">Metadatos</h3>
              <dl className="space-y-2 text-xs">
                <div className="flex justify-between gap-3">
                  <dt className="text-slate-400">Animación</dt>
                  <dd className="text-slate-200">{resultado.metadata.animacion.nombre}</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-slate-400">Dirección</dt>
                  <dd className="text-slate-200">{resultado.metadata.animacion.direccion}</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-slate-400">Frames</dt>
                  <dd className="text-slate-200">{resultado.metadata.animacion.totalFrames}</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-slate-400">Tamaño frame</dt>
                  <dd className="text-slate-200">
                    {resultado.metadata.animacion.frameWidth} x {resultado.metadata.animacion.frameHeight}
                  </dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-slate-400">Grilla</dt>
                  <dd className="text-slate-200">
                    {resultado.metadata.animacion.columnas} col x {resultado.metadata.animacion.filas} filas
                  </dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-slate-400">Imagen</dt>
                  <dd className="text-slate-200">
                    {resultado.metadata.meta.tamañoImagen.w} x {resultado.metadata.meta.tamañoImagen.h}
                  </dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-slate-400">FPS</dt>
                  <dd className="text-slate-200">{resultado.metadata.animacion.fps}</dd>
                </div>
              </dl>
            </div>

            <div className="space-y-2">
              <Boton variante="primario" className="w-full" onClick={onDescargarPng}>
                <Download size={16} />
                Descargar PNG
              </Boton>
              <Boton variante="secundario" className="w-full" onClick={onDescargarJson}>
                <FileJson size={16} />
                Descargar JSON
              </Boton>
            </div>

            <p className="text-[11px] leading-relaxed text-slate-500">
              El JSON incluye metadatos de animación y coordenadas de cada frame para integrarlo fácilmente en tu motor de juego.
            </p>
          </div>
        </div>
      )}
    </ModalFlotante>
  );
}
