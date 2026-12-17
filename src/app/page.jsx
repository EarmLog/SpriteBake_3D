"use client";

import { useCallback, useRef, useState } from "react";
import { NavbarStudio } from "@/components/layout/NavbarStudio";
import { Visor3D } from "@/components/modules/Visor3D";
import { PanelAnimacion } from "@/components/modules/PanelAnimacion";
import { PanelCamara } from "@/components/modules/PanelCamara";
import { PanelExportacion } from "@/components/modules/PanelExportacion";
import { ModalPrevisualizacion } from "@/components/modules/ModalPrevisualizacion";
import { useModelo3D } from "@/hooks/useModelo3D";
import { useAnimacion } from "@/hooks/useAnimacion";
import { useCamara } from "@/hooks/useCamara";
import { useSpritesheet } from "@/hooks/useSpritesheet";

export default function PaginaInicio() {
  const motorRef = useRef(null);
  const contenedorVisorRef = useRef(null);
  const [motorListo, setMotorListo] = useState(false);
  const [modalAbierto, setModalAbierto] = useState(false);
  const [pestanaActiva, setPestanaActiva] = useState("animacion"); // "animacion" | "camara" | "exportacion"

  const solicitarRender = useCallback(() => {
    if (motorRef.current) {
      motorRef.current.renderizar();
    }
  }, []);

  const {
    modelo,
    clips,
    nombreArchivo,
    cargando,
    error: errorModelo,
    cargarArchivo,
  } = useModelo3D();

  const {
    clipActual,
    reproduciendo,
    tiempoActual,
    duracion,
    velocidad,
    setVelocidad,
    seleccionarClip,
    alternarReproduccion,
    irATiempo,
    obtenerDuracion,
    obtenerNombreClipActual,
  } = useAnimacion({ modelo, clips, onRequestRender: solicitarRender });

  const {
    presetActivo,
    zoom,
    modoDirecciones,
    direccionActiva,
    setModoDirecciones,
    aplicarPreset,
    actualizarZoom,
    encuadrarModelo,
    seleccionarDireccion,
  } = useCamara({ motorRef, contenedorRef: contenedorVisorRef, motorListo, modelo });

  const {
    configuracion,
    actualizarConfiguracion,
    exportando,
    progreso,
    resultado,
    error: errorExportacion,
    generarSpritesheet,
    descargarPng,
    descargarMetadatos,
    descargarZip,
  } = useSpritesheet();

  const manejarMotorListo = useCallback((motor) => {
    motorRef.current = motor;
    setMotorListo(true);
    motor.renderizar();
  }, []);

  const manejarCargarArchivo = useCallback(
    async (archivo) => {
      const resultado = await cargarArchivo(archivo);
      if (resultado && motorRef.current) {
        motorRef.current.establecerModelo(resultado.modelo);
        requestAnimationFrame(() => {
          encuadrarModelo();
          solicitarRender();
        });
      }
      return resultado;
    },
    [cargarArchivo, encuadrarModelo, solicitarRender]
  );

  const manejarGenerar = useCallback(async () => {
    if (!motorRef.current) return;
    const nombreAnimacion = obtenerNombreClipActual() || "animacion";
    const resultadoGenerado = await generarSpritesheet({
      motor: motorRef.current,
      controladorAnimacion: {
        irATiempo,
        obtenerDuracion,
      },
      nombreAnimacion,
      direccion: direccionActiva,
    });
    if (resultadoGenerado) {
      setModalAbierto(true);
    }
  }, [generarSpritesheet, irATiempo, obtenerDuracion, obtenerNombreClipActual, direccionActiva]);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      <NavbarStudio nombreArchivo={nombreArchivo} />

      <main className="mx-auto flex w-full max-w-[1700px] flex-1 flex-col gap-4 p-4 lg:flex-row">
        {/* Sección central: Visor 3D compacto */}
        <section className="flex flex-1 flex-col min-w-0">
          <Visor3D
            modelo={modelo}
            nombreArchivo={nombreArchivo}
            cargando={cargando}
            error={errorModelo}
            onCargarArchivo={manejarCargarArchivo}
            onMotorListo={manejarMotorListo}
            contenedorRefExterno={contenedorVisorRef}
          />
        </section>

        {/* Panel lateral estilo Blender (Inspector) */}
        <aside className="w-full shrink-0 lg:w-[400px] flex flex-col gap-4">
          <div className="flex rounded-xl border border-slate-800 bg-slate-900/80 p-1">
            <button
              type="button"
              onClick={() => setPestanaActiva("animacion")}
              className={`flex-1 rounded-lg py-2 text-xs font-medium transition-colors ${
                pestanaActiva === "animacion"
                  ? "bg-cyan-500/20 text-cyan-200 border border-cyan-500/40"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              Animación
            </button>
            <button
              type="button"
              onClick={() => setPestanaActiva("camara")}
              className={`flex-1 rounded-lg py-2 text-xs font-medium transition-colors ${
                pestanaActiva === "camara"
                  ? "bg-cyan-500/20 text-cyan-200 border border-cyan-500/40"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              Cámara
            </button>
            <button
              type="button"
              onClick={() => setPestanaActiva("exportacion")}
              className={`flex-1 rounded-lg py-2 text-xs font-medium transition-colors ${
                pestanaActiva === "exportacion"
                  ? "bg-cyan-500/20 text-cyan-200 border border-cyan-500/40"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              Exportar
            </button>
          </div>

          <div className="flex flex-col gap-4">
            <div style={{ display: pestanaActiva === "animacion" ? "block" : "none" }}>
              <PanelAnimacion
                clips={clips}
                clipActual={clipActual}
                reproduciendo={reproduciendo}
                tiempoActual={tiempoActual}
                duracion={duracion}
                velocidad={velocidad}
                onSeleccionarClip={seleccionarClip}
                onAlternarReproduccion={alternarReproduccion}
                onIrATiempo={(t) => {
                  irATiempo(t);
                  solicitarRender();
                }}
                onCambiarVelocidad={setVelocidad}
              />
            </div>

            <div style={{ display: pestanaActiva === "camara" ? "block" : "none" }}>
              <PanelCamara
                presetActivo={presetActivo}
                zoom={zoom}
                modoDirecciones={modoDirecciones}
                direccionActiva={direccionActiva}
                onAplicarPreset={(p) => {
                  aplicarPreset(p);
                  solicitarRender();
                }}
                onCambiarZoom={(z) => {
                  actualizarZoom(z);
                  solicitarRender();
                }}
                onEncuadrar={() => {
                  encuadrarModelo();
                  solicitarRender();
                }}
                onCambiarModoDirecciones={setModoDirecciones}
                onSeleccionarDireccion={(d) => {
                  seleccionarDireccion(d);
                  solicitarRender();
                }}
              />
            </div>

            <div style={{ display: pestanaActiva === "exportacion" ? "block" : "none" }}>
              <PanelExportacion
                configuracion={configuracion}
                exportando={exportando}
                progreso={progreso}
                error={errorExportacion}
                onCambiarConfiguracion={actualizarConfiguracion}
                onGenerar={manejarGenerar}
                puedeExportar={Boolean(modelo && clipActual)}
              />
            </div>
          </div>
        </aside>
      </main>

      <ModalPrevisualizacion
        abierto={modalAbierto}
        onCerrar={() => setModalAbierto(false)}
        resultado={resultado}
        onDescargarPng={descargarPng}
        onDescargarJson={descargarMetadatos}
        onDescargarZip={descargarZip}
      />
    </div>
  );
}
