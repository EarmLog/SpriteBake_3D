"use client";

import { useEffect, useRef } from "react";
import { Upload, Move3D } from "lucide-react";
import { crearMotor3D } from "@/lib/motor3d/escenaMotor";

export function Visor3D({
  modelo,
  nombreArchivo,
  cargando,
  error,
  onCargarArchivo,
  onMotorListo,
  contenedorRefExterno,
}) {
  const contenedorRef = useRef(null);
  const motorRef = useRef(null);
  const frameRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    const contenedor = contenedorRef.current;
    if (!contenedor) return;

    const motor = crearMotor3D({ contenedor, tamanoRender: 512 });
    motorRef.current = motor;
    if (contenedorRefExterno) {
      contenedorRefExterno.current = contenedor;
    }
    if (typeof onMotorListo === "function") {
      onMotorListo(motor);
    }

    const bucle = () => {
      motor.renderizar();
      frameRef.current = requestAnimationFrame(bucle);
    };
    bucle();

    const manejarResize = () => {
      motor.ajustarTamano();
    };
    const observador = new ResizeObserver(manejarResize);
    observador.observe(contenedor);

    return () => {
      observador.disconnect();
      if (frameRef.current) cancelAnimationFrame(frameRef.current);
      motor.disponer();
      motorRef.current = null;
    };
  }, [onMotorListo, contenedorRefExterno]);

  useEffect(() => {
    const motor = motorRef.current;
    if (!motor) return;
    motor.establecerModelo(modelo || null);
  }, [modelo]);

  const manejarCambioArchivo = async (evento) => {
    const archivo = evento.target.files?.[0];
    if (archivo && onCargarArchivo) {
      await onCargarArchivo(archivo);
      evento.target.value = "";
    }
  };

  const manejarDrop = async (evento) => {
    evento.preventDefault();
    const archivo = evento.dataTransfer.files?.[0];
    if (archivo && onCargarArchivo) {
      await onCargarArchivo(archivo);
    }
  };

  const manejarDragOver = (evento) => {
    evento.preventDefault();
  };

  return (
    <div className="flex min-h-[420px] flex-1 flex-col overflow-hidden rounded-xl border border-slate-800 bg-slate-900/60">
      <div className="flex items-center justify-between border-b border-slate-800 px-3 py-2">
        <div className="flex items-center gap-2 text-sm text-slate-300">
          <Move3D size={16} className="text-cyan-400" />
          <span>Visor 3D</span>
        </div>
        <div className="flex items-center gap-2">
          <input
            ref={inputRef}
            type="file"
            accept=".glb,.gltf,.fbx"
            className="hidden"
            onChange={manejarCambioArchivo}
          />
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="inline-flex items-center gap-2 rounded-md bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-100 hover:bg-slate-700"
          >
            <Upload size={14} />
            Cargar modelo
          </button>
        </div>
      </div>

      <div
        className="relative flex-1 bg-slate-950"
        onDrop={manejarDrop}
        onDragOver={manejarDragOver}
      >
        <div
          ref={contenedorRef}
          className="absolute inset-0"
          style={{
            backgroundImage:
              "linear-gradient(45deg, #1e293b 25%, transparent 25%), linear-gradient(-45deg, #1e293b 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #1e293b 75%), linear-gradient(-45deg, transparent 75%, #1e293b 75%)",
            backgroundSize: "32px 32px",
            backgroundPosition: "0 0, 0 16px, 16px -16px, -16px 0px",
            backgroundColor: "#0f172a",
          }}
        />

        {!modelo && !cargando && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center p-6">
            <div className="max-w-md rounded-xl border border-dashed border-slate-700 bg-slate-950/70 px-6 py-8 text-center backdrop-blur-sm">
              <p className="text-sm font-medium text-slate-200">Arrastra un archivo .glb, .gltf o .fbx aquí</p>
              <p className="mt-2 text-xs text-slate-400">
                El modelo se cargará en el navegador y se detectarán sus animaciones automáticamente.
              </p>
            </div>
          </div>
        )}

        {cargando && (
          <div className="absolute inset-0 flex items-center justify-center bg-slate-950/40">
            <div className="rounded-lg border border-slate-700 bg-slate-900 px-4 py-2 text-sm text-slate-200">
              Cargando modelo...
            </div>
          </div>
        )}

        {error && (
          <div className="absolute bottom-3 left-3 right-3 rounded-lg border border-rose-500/40 bg-rose-950/80 px-3 py-2 text-xs text-rose-100">
            {error}
          </div>
        )}
      </div>

      <div className="flex items-center justify-between border-t border-slate-800 px-3 py-2 text-[11px] text-slate-400">
        <span>{nombreArchivo ? `Archivo: ${nombreArchivo}` : "Sin archivo"}</span>
        <span>Fondo transparente de previsualización</span>
      </div>
    </div>
  );
}
