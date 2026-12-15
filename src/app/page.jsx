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
  } = useAnimacion({ modelo, clips });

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
  } = useSpritesheet();

  const manejarMotorListo = useCallback((motor) => {
    motorRef.current = motor;
    setMotorListo(true);
  }, []);

  const manejarCargarArchivo = useCallback(
    async (archivo) => {
      const resultado = await cargarArchivo(archivo);
      if (resultado && motorRef.current) {
        motorRef.current.establecerModelo(resultado.modelo);
        requestAnimationFrame(() => {
          encuadrarModelo();
        });
      }
      return resultado;
    },
    [cargarArchivo, encuadrarModelo]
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
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <NavbarStudio nombreArchivo={nombreArchivo} />

      <main className="mx-auto flex w-full max-w-[1800px] flex-col gap-4 p-4 lg:flex-row">
        <section className="flex min-w-0 flex-1 flex-col">
          <Visor3D
            modelo={modelo}
            nombreArchivo={nombreArchivo}
            cargando={cargando}
            error={errorModelo}
            onCargarArchivo={manejarCargarArchivo}
            onMotorListo={manejarMotorListo}
            contenedorRefExterno={contenedorVisorRef}
          />

          <div className="mt-4 grid gap-4 md:grid-cols-2 xl:hidden">
            <PanelAnimacion
              clips={clips}
              clipActual={clipActual}
              reproduciendo={reproduciendo}
              tiempoActual={tiempoActual}
              duracion={duracion}
              velocidad={velocidad}
              onSeleccionarClip={seleccionarClip}
              onAlternarReproduccion={alternarReproduccion}
              onIrATiempo={irATiempo}
              onCambiarVelocidad={setVelocidad}
            />
            <PanelCamara
              presetActivo={presetActivo}
              zoom={zoom}
              modoDirecciones={modoDirecciones}
              direccionActiva={direccionActiva}
              onAplicarPreset={aplicarPreset}
              onCambiarZoom={actualizarZoom}
              onEncuadrar={encuadrarModelo}
              onCambiarModoDirecciones={setModoDirecciones}
              onSeleccionarDireccion={seleccionarDireccion}
            />
            <div className="md:col-span-2">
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
        </section>

        <aside className="hidden w-full max-w-[380px] shrink-0 flex-col gap-4 xl:flex">
          <PanelAnimacion
            clips={clips}
            clipActual={clipActual}
            reproduciendo={reproduciendo}
            tiempoActual={tiempoActual}
            duracion={duracion}
            velocidad={velocidad}
            onSeleccionarClip={seleccionarClip}
            onAlternarReproduccion={alternarReproduccion}
            onIrATiempo={irATiempo}
            onCambiarVelocidad={setVelocidad}
          />
          <PanelCamara
            presetActivo={presetActivo}
            zoom={zoom}
            modoDirecciones={modoDirecciones}
            direccionActiva={direccionActiva}
            onAplicarPreset={aplicarPreset}
            onCambiarZoom={actualizarZoom}
            onEncuadrar={encuadrarModelo}
            onCambiarModoDirecciones={setModoDirecciones}
            onSeleccionarDireccion={seleccionarDireccion}
          />
          <PanelExportacion
            configuracion={configuracion}
            exportando={exportando}
            progreso={progreso}
            error={errorExportacion}
            onCambiarConfiguracion={actualizarConfiguracion}
            onGenerar={manejarGenerar}
            puedeExportar={Boolean(modelo && clipActual)}
          />
        </aside>
      </main>

      <ModalPrevisualizacion
        abierto={modalAbierto}
        onCerrar={() => setModalAbierto(false)}
        resultado={resultado}
        onDescargarPng={descargarPng}
        onDescargarJson={descargarMetadatos}
      />
    </div>
  );
}
