"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import * as THREE from "three";

export function useAnimacion({ modelo, clips, onActualizarTiempo, onRequestRender }) {
  const mezcladorRef = useRef(null);
  const accionActivaRef = useRef(null);
  const tiempoAnteriorRef = useRef(performance.now());
  const rafRef = useRef(null);
  const reproduciendoRef = useRef(false);
  const clipActualRef = useRef(null);
  const velocidadRef = useRef(1);

  const [clipActual, setClipActual] = useState(null);
  const [reproduciendo, setReproduciendo] = useState(false);
  const [tiempoActual, setTiempoActual] = useState(0);
  const [duracion, setDuracion] = useState(0);
  const [velocidad, setVelocidad] = useState(1);

  useEffect(() => {
    velocidadRef.current = velocidad;
  }, [velocidad]);

  const notificarTiempo = useCallback(
    (tiempo, duracionClip) => {
      setTiempoActual(tiempo);
      if (typeof onActualizarTiempo === "function") {
        onActualizarTiempo(tiempo, duracionClip);
      }
    },
    [onActualizarTiempo]
  );

  const detenerBucle = useCallback(() => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  const iniciarBucle = useCallback(() => {
    detenerBucle();
    tiempoAnteriorRef.current = performance.now();

    const tick = (ahora) => {
      const deltaMs = ahora - tiempoAnteriorRef.current;
      tiempoAnteriorRef.current = ahora;

      const mezclador = mezcladorRef.current;
      if (mezclador && reproduciendoRef.current) {
        const deltaSec = (deltaMs / 1000) * velocidadRef.current;
        mezclador.update(deltaSec);
        const accion = accionActivaRef.current;
        if (accion && clipActualRef.current) {
          notificarTiempo(accion.time, clipActualRef.current.duration);
          if (typeof onRequestRender === "function") {
            onRequestRender();
          }
        }
      }
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
  }, [detenerBucle, notificarTiempo, onRequestRender]);

  useEffect(() => {
    if (!modelo) {
      mezcladorRef.current = null;
      accionActivaRef.current = null;
      clipActualRef.current = null;
      setClipActual(null);
      setDuracion(0);
      setTiempoActual(0);
      setReproduciendo(false);
      reproduciendoRef.current = false;
      detenerBucle();
      return;
    }

    const mezclador = new THREE.AnimationMixer(modelo);
    mezcladorRef.current = mezclador;
    iniciarBucle();

    return () => {
      detenerBucle();
      mezclador.stopAllAction();
      mezcladorRef.current = null;
      accionActivaRef.current = null;
    };
  }, [modelo, iniciarBucle, detenerBucle]);

  const seleccionarClip = useCallback(
    (nombreClip) => {
      const mezclador = mezcladorRef.current;
      if (!mezclador || !clips || clips.length === 0) return;
      const clip = clips.find((c) => c.name === nombreClip) || clips[0];
      if (!clip) return;

      mezclador.stopAllAction();
      const accion = mezclador.clipAction(clip);
      accion.reset();
      accion.enabled = true;
      accion.clampWhenFinished = true;
      accion.setLoop(THREE.LoopRepeat, Infinity);
      accion.play();

      accionActivaRef.current = accion;
      clipActualRef.current = clip;
      setClipActual(clip.name);
      setDuracion(clip.duration || 0);
      setTiempoActual(0);
      notificarTiempo(0, clip.duration || 0);
      if (typeof onRequestRender === "function") {
        onRequestRender();
      }
    },
    [clips, notificarTiempo, onRequestRender]
  );

  useEffect(() => {
    if (clips && clips.length > 0) {
      seleccionarClip(clips[0].name);
    } else {
      clipActualRef.current = null;
      accionActivaRef.current = null;
      setClipActual(null);
      setDuracion(0);
      setTiempoActual(0);
    }
  }, [clips, seleccionarClip]);

  const reproducir = useCallback(() => {
    reproduciendoRef.current = true;
    setReproduciendo(true);
    tiempoAnteriorRef.current = performance.now();
    if (accionActivaRef.current) accionActivaRef.current.paused = false;
  }, []);

  const pausar = useCallback(() => {
    reproduciendoRef.current = false;
    setReproduciendo(false);
    if (accionActivaRef.current) accionActivaRef.current.paused = true;
    if (typeof onRequestRender === "function") {
      onRequestRender();
    }
  }, [onRequestRender]);

  const alternarReproduccion = useCallback(() => {
    if (reproduciendoRef.current) {
      pausar();
    } else {
      reproducir();
    }
  }, [pausar, reproducir]);

  const irATiempo = useCallback(
    (tiempo) => {
      const mezclador = mezcladorRef.current;
      const accion = accionActivaRef.current;
      const clip = clipActualRef.current;
      if (!mezclador || !accion || !clip) return;
      const duracionClip = clip.duration || 0;
      const tiempoSeguro = Math.max(0, Math.min(tiempo, duracionClip));
      accion.paused = true;
      accion.time = tiempoSeguro;
      mezclador.update(0);
      notificarTiempo(tiempoSeguro, duracionClip);
      if (typeof onRequestRender === "function") {
        onRequestRender();
      }
    },
    [notificarTiempo, onRequestRender]
  );

  const obtenerDuracion = useCallback(() => {
    return clipActualRef.current?.duration || 0;
  }, []);

  const obtenerNombreClipActual = useCallback(() => {
    return clipActualRef.current?.name || "", [];
  }, []);

  return {
    clipActual,
    reproduciendo,
    tiempoActual,
    duracion,
    velocidad,
    setVelocidad,
    seleccionarClip,
    reproducir,
    pausar,
    alternarReproduccion,
    irATiempo,
    obtenerDuracion,
    obtenerNombreClipActual,
  };
}
