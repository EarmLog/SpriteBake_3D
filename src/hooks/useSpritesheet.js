"use client";

import { useCallback, useState } from "react";
import { capturarSpritesheet, descargarBlob, descargarJson, descargarZipFrames } from "@/lib/motor3d/empaquetadorSpritesheet";

export function useSpritesheet() {
  const [configuracion, setConfiguracion] = useState({
    anchoFrame: 128,
    altoFrame: 128,
    fps: 12,
    totalFrames: 12,
    columnasGrilla: 0,
    fondoTransparente: true,
    colorFondo: "#0f172a",
    frameInicio: 0,
    frameFin: 12,
  });
  const [exportando, setExportando] = useState(false);
  const [progreso, setProgreso] = useState({ frameActual: 0, totalFrames: 0, porcentaje: 0 });
  const [resultado, setResultado] = useState(null);
  const [error, setError] = useState("");

  const actualizarConfiguracion = useCallback((cambios) => {
    setConfiguracion((previa) => ({ ...previa, ...cambios }));
  }, []);

  const generarSpritesheet = useCallback(
    async ({ motor, controladorAnimacion, nombreAnimacion, direccion }) => {
      if (!motor || !controladorAnimacion) return null;
      setExportando(true);
      setError("");
      setProgreso({ frameActual: 0, totalFrames: configuracion.totalFrames, porcentaje: 0 });
      try {
        const resultadoCaptura = await capturarSpritesheet({
          motor,
          controladorAnimacion,
          configuracion: {
            ...configuracion,
            nombreAnimacion: nombreAnimacion || "animacion",
            direccion: direccion || "S",
          },
          onProgreso: (p) => setProgreso(p),
        });
        setResultado(resultadoCaptura);
        return resultadoCaptura;
      } catch (err) {
        const mensaje = err instanceof Error ? err.message : "Error al generar el spritesheet.";
        setError(mensaje);
        return null;
      } finally {
        setExportando(false);
      }
    },
    [configuracion]
  );

  const descargarPng = useCallback(() => {
    if (!resultado?.blobImagen) return;
    descargarBlob(resultado.blobImagen, resultado.nombreImagen);
  }, [resultado]);

  const descargarMetadatos = useCallback(() => {
    if (!resultado?.metadata) return;
    descargarJson(resultado.metadata, resultado.nombreJson);
  }, [resultado]);

  const descargarZip = useCallback(async () => {
    if (!resultado) return;
    await descargarZipFrames(resultado);
  }, [resultado]);

  const limpiarResultado = useCallback(() => {
    setResultado(null);
    setProgreso({ frameActual: 0, totalFrames: 0, porcentaje: 0 });
    setError("");
  }, []);

  return {
    configuracion,
    actualizarConfiguracion,
    exportando,
    progreso,
    resultado,
    error,
    generarSpritesheet,
    descargarPng,
    descargarMetadatos,
    descargarZip,
    limpiarResultado,
  };
}
