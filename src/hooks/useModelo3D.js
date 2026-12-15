"use client";

import { useCallback, useState } from "react";
import { cargarModeloDesdeArchivo } from "@/lib/motor3d/cargadorModelos";

export function useModelo3D() {
  const [modelo, setModelo] = useState(null);
  const [clips, setClips] = useState([]);
  const [nombreArchivo, setNombreArchivo] = useState("");
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState("");

  const cargarArchivo = useCallback(async (archivo) => {
    if (!archivo) return null;
    setCargando(true);
    setError("");
    try {
      const resultado = await cargarModeloDesdeArchivo(archivo);
      setModelo(resultado.modelo);
      setClips(resultado.clips);
      setNombreArchivo(resultado.nombreArchivo);
      return resultado;
    } catch (err) {
      const mensaje = err instanceof Error ? err.message : "No se pudo cargar el modelo.";
      setError(mensaje);
      setModelo(null);
      setClips([]);
      setNombreArchivo("");
      return null;
    } finally {
      setCargando(false);
    }
  }, []);

  const limpiarModelo = useCallback(() => {
    setModelo(null);
    setClips([]);
    setNombreArchivo("");
    setError("");
  }, []);

  return {
    modelo,
    clips,
    nombreArchivo,
    cargando,
    error,
    cargarArchivo,
    limpiarModelo,
  };
}
