"use client";

import { useEffect, useRef, useCallback } from "react";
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
  const inputRef = useRef(null);

  const solicitarRender = useCallback(() => {
    const motor = motorRef.current;
    if (motor) {
      motor.renderizar();
    }
  }, []);

  useEffect(() => {
    const contenedor = contenedorRef.current;
    if (!contenedor) return;

    const motor = crearMotor3D({ contenedor, tamanoRender: 512, calidad: "medio" });
    motorRef.current = motor;
    if (contenedorRefExterno) {
      contenedorRefExterno.current = contenedor;
    }
    if (typeof onMotorListo === "function") {
      onMotorListo(motor, solicitarRender);
    }

    motor.renderizar();

    const manejarResize = () => {
      motor.ajustarTamano();
      motor.renderizar();
    };
    const observador = new ResizeObserver(manejarResize);
    observador.observe(contenedor);

    return () => {
      observador.disconnect();
      motor.disponer();
      motorRef.current = null;
    };
  }, [onMotorListo, contenedorRefExterno, solicitarRender]);

  useEffect(() => {
    const motor = motorRef.current;
    if (!motor) return;
    motor.establecerModelo(modelo || null);
    motor.renderizar();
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
    <div className="flex flex-col overflow-hidden rounded-xl border border-slate-800 bg-slate-900/60 shadow-lg">
      <div className="flex items-center justify-between border-b border-slate-800 px-3 py-2">
        <div className="flex items-center gap-2 text-sm text-slate-300">
          <Move3D size={16} className="text-cyan-400" />
          <span className="font-medium">Visor 3D (Viewport)</span>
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
            className="inline-flex items-center gap-1.5 rounded-md bg-slate-800 px-3 py-1 text-xs font-medium text-slate-100 hover:bg-slate-700 transition-colors"
          >
            <Upload size={14} />
            Cargar modelo
          </button>
        </div>
      </div>

      <div
        className="relative h-[380px] w-full bg-slate-950 sm:h-[420px] lg:h-[460px]"
        onDrop={manejarDrop}
        onDragOver={manejarDragOver}
      >
        <div
          ref={contenedorRef}
          className="absolute inset-0"
          style={{
            backgroundImage:
              "linear-gradient(45deg, #1e293b 25%, transparent 25%), linear-gradient(-45deg, #1e293b 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #1e293b 75%), linear-gradient(-45deg, transparent 75%, #1e293b 75%)",
            backgroundSize: "24px 24px",
            backgroundPosition: "0 0, 0 12px, 12px -12px, -12px 0px",
            backgroundColor: "#090d16",
          }}
        />

        {!modelo && !cargando && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center p-6">
            <div className="max-w-sm rounded-xl border border-dashed border-slate-700 bg-slate-950/80 px-6 py-6 text-center backdrop-blur-sm">
              <p className="text-xs font-medium text-slate-200">Arrastra tu archivo .glb, .gltf o .fbx aquí</p>
              <p className="mt-1 text-[11px] text-slate-400">
                Se detectarán automáticamente las animaciones y el esqueleto.
              </p>
            </div>
          </div>
        )}

        {cargando && (
          <div className="absolute inset-0 flex items-center justify-center bg-slate-950/60 backdrop-blur-[2px]">
            <div className="rounded-lg border border-slate-700 bg-slate-900 px-4 py-2 text-xs text-slate-200 shadow-md">
              Cargando modelo 3D...
            </div>
          </div>
        )}

        {error && (
          <div className="absolute bottom-3 left-3 right-3 rounded-lg border border-rose-500/40 bg-rose-950/90 px-3 py-2 text-xs text-rose-100 shadow">
            {error}
          </div>
        )}
      </div>

      <div className="flex items-center justify-between border-t border-slate-800 bg-slate-950/60 px-3 py-1.5 text-[11px] text-slate-400">
        <span className="truncate">{nombreArchivo ? `Archivo: ${nombreArchivo}` : "Listo para importar"}</span>
        <span>Optimizaciones activas (Render bajo demanda)</span>
      </div>
    </div>
  );
}
