"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { crearControladorCamara, PRESETS_CAMARA } from "@/lib/motor3d/controladorCamara";

export function useCamara({ motorRef, contenedorRef, motorListo }) {
  const controladorRef = useRef(null);
  const [presetActivo, setPresetActivo] = useState("isometrica");
  const [zoom, setZoom] = useState(2.2);
  const [modoDirecciones, setModoDirecciones] = useState(8);
  const [direccionActiva, setDireccionActiva] = useState("S");

  useEffect(() => {
    const motor = motorRef.current;
    if (!motor || !motorListo) return;
    const controlador = crearControladorCamara(motor.camara, motor.grupoModelo);
    controladorRef.current = controlador;
    controlador.aplicarPreset("isometrica");
    controlador.establecerZoom(2.2);
    if (contenedorRef.current) {
      controlador.ajustarProyeccionAlContenedor(contenedorRef.current, 2.2);
    }
    controlador.actualizarCamara();
  }, [motorRef, contenedorRef, motorListo]);

  const sincronizarProyeccion = useCallback(() => {
    const controlador = controladorRef.current;
    const contenedor = contenedorRef.current;
    if (!controlador || !contenedor) return;
    controlador.ajustarProyeccionAlContenedor(contenedor, zoom);
    controlador.actualizarCamara();
  }, [contenedorRef, zoom]);

  useEffect(() => {
    sincronizarProyeccion();
  }, [zoom, sincronizarProyeccion]);

  useEffect(() => {
    const manejarResize = () => {
      const motor = motorRef.current;
      if (motor) {
        motor.ajustarTamano();
      }
      sincronizarProyeccion();
    };
    window.addEventListener("resize", manejarResize);
    return () => window.removeEventListener("resize", manejarResize);
  }, [motorRef, sincronizarProyeccion]);

  const aplicarPreset = useCallback((presetId) => {
    const controlador = controladorRef.current;
    if (!controlador || !PRESETS_CAMARA[presetId]) return;
    controlador.aplicarPreset(presetId);
    setPresetActivo(presetId);
    const contenedor = contenedorRef.current;
    if (contenedor) {
      controlador.ajustarProyeccionAlContenedor(contenedor, zoom);
    }
  }, [contenedorRef, zoom]);

  const actualizarZoom = useCallback((nuevoZoom) => {
    const valor = Number(nuevoZoom);
    setZoom(valor);
    const controlador = controladorRef.current;
    const contenedor = contenedorRef.current;
    if (controlador && contenedor) {
      controlador.establecerZoom(valor);
      controlador.ajustarProyeccionAlContenedor(contenedor, valor);
    }
  }, [contenedorRef]);

  const encuadrarModelo = useCallback(() => {
    const controlador = controladorRef.current;
    const contenedor = contenedorRef.current;
    if (!controlador) return;
    controlador.encuadrarModelo();
    const estado = controlador.obtenerEstado();
    setZoom(estado.zoom);
    if (contenedor) {
      controlador.ajustarProyeccionAlContenedor(contenedor, estado.zoom);
    }
  }, [contenedorRef]);

  const seleccionarDireccion = useCallback((direccion) => {
    const controlador = controladorRef.current;
    if (!controlador) return;
    setDireccionActiva(direccion.id);
    controlador.rotarModeloAGrados(direccion.grados);
  }, []);

  return {
    presetActivo,
    zoom,
    modoDirecciones,
    direccionActiva,
    setModoDirecciones,
    aplicarPreset,
    actualizarZoom,
    encuadrarModelo,
    seleccionarDireccion,
  };
}
