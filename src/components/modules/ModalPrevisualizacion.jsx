"use client";

import { Download, Image as ImageIcon, FileJson, Archive } from "lucide-react";
import { ModalFlotante } from "@/components/ui/ModalFlotante";
import { Boton } from "@/components/ui/Boton";

export function ModalPrevisualizacion({
  abierto,
  onCerrar,
  resultado,
  onDescargarPng,
  onDescargarJson,
  onDescargarZip,
}) {
  return (
    <ModalFlotante
      abierto={abierto}
      onCerrar={onCerrar}
      titulo="Previsualización y Paquete de Exportación"
      maxAncho="max-w-6xl"
    >
      {!resultado ? (
        <div className="py-10 text-center text-sm text-slate-400">
          No hay spritesheet generado todavía.
        </div>
      ) : (
        <div className="grid gap-4 lg:grid-cols-[1fr_340px]">
          <div className="min-w-0 rounded-xl border border-slate-800 bg-slate-950 p-3">
            <div className="mb-2 flex items-center justify-between text-xs text-slate-400">
              <span className="flex items-center gap-1.5">
                <ImageIcon size={14} className="text-cyan-400" />
                Spritesheet generado ({resultado.metadata.animacion.columnas} col × {resultado.metadata.animacion.filas} fil)
              </span>
              <span>{resultado.metadata.meta.tamañoImagen.w} × {resultado.metadata.meta.tamañoImagen.h} px</span>
            </div>
            <div
              className="flex max-h-[55vh] items-center justify-center overflow-auto rounded-lg border border-slate-800 p-4"
              style={{
                backgroundImage:
                  "linear-gradient(45deg, #1e293b 25%, transparent 25%), linear-gradient(-45deg, #1e293b 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #1e293b 75%), linear-gradient(-45deg, transparent 75%, #1e293b 75%)",
                backgroundSize: "24px 24px",
                backgroundPosition: "0 0, 0 12px, 12px -12px, -12px 0px",
                backgroundColor: "#090d16",
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={resultado.lienzo.toDataURL("image/png")}
                alt="Spritesheet generado"
                className="block max-w-full rounded shadow"
                style={{ imageRendering: "pixelated" }}
              />
            </div>
          </div>

          <div className="space-y-4">
            <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4">
              <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-300">Resumen de metadatos</h3>
              <dl className="space-y-2 text-xs">
                <div className="flex justify-between gap-3 border-b border-slate-900 pb-1.5">
                  <dt className="text-slate-400">Animación</dt>
                  <dd className="font-medium text-slate-200">{resultado.metadata.animacion.nombre}</dd>
                </div>
                <div className="flex justify-between gap-3 border-b border-slate-900 pb-1.5">
                  <dt className="text-slate-400">Dirección</dt>
                  <dd className="font-medium text-slate-200">{resultado.metadata.animacion.direccion}</dd>
                </div>
                <div className="flex justify-between gap-3 border-b border-slate-900 pb-1.5">
                  <dt className="text-slate-400">Total frames</dt>
                  <dd className="font-medium text-slate-200">{resultado.metadata.animacion.totalFrames}</dd>
                </div>
                <div className="flex justify-between gap-3 border-b border-slate-900 pb-1.5">
                  <dt className="text-slate-400">Celda</dt>
                  <dd className="font-medium text-slate-200">
                    {resultado.metadata.animacion.frameWidth} × {resultado.metadata.animacion.frameHeight} px
                  </dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-slate-400">Tasa FPS</dt>
                  <dd className="font-medium text-slate-200">{resultado.metadata.animacion.fps}</dd>
                </div>
              </dl>
            </div>

            <div className="space-y-2">
              <Boton variante="primario" className="w-full" onClick={onDescargarPng}>
                <Download size={16} />
                Descargar Spritesheet PNG
              </Boton>
              <Boton variante="secundario" className="w-full" onClick={onDescargarJson}>
                <FileJson size={16} />
                Descargar Metadatos JSON
              </Boton>
              <Boton variante="secundario" className="w-full" onClick={onDescargarZip}>
                <Archive size={16} />
                Descargar Paquete ZIP (Frames sueltos + JSON)
              </Boton>
            </div>

            <p className="text-[11px] leading-relaxed text-slate-500">
              Compatible con Phaser, Unity, Godot y cualquier motor 2D mediante el JSON de coordenadas o frames individuales.
            </p>
          </div>
        </div>
      )}
    </ModalFlotante>
  );
}
