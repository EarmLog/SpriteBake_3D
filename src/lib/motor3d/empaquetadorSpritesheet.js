export function calcularDistribucionGrilla(totalFrames, columnasPreferidas = 0) {
  const total = Math.max(1, totalFrames);
  const columnas = columnasPreferidas > 0 ? columnasPreferidas : Math.ceil(Math.sqrt(total));
  const filas = Math.ceil(total / columnas);
  return { columnas, filas };
}

export function generarNombreDescarga(nombreBase) {
  const limpio = (nombreBase || "spritesheet")
    .toLowerCase()
    .replace(/[^a-z0-9-_]+/g, "_")
    .replace(/^_+|_+$/g, "");
  return limpio || "spritesheet";
}

function esperarSiguienteFrame() {
  return new Promise((resolver) => requestAnimationFrame(() => resolver()));
}

export async function capturarSpritesheet({
  motor,
  controladorAnimacion,
  configuracion,
  onProgreso,
}) {
  const {
    nombreAnimacion,
    anchoFrame,
    altoFrame,
    fps,
    totalFrames,
    columnasGrilla,
    fondoTransparente,
    direccion,
  } = configuracion;

  const { columnas, filas } = calcularDistribucionGrilla(totalFrames, columnasGrilla);
  const lienzoSalida = document.createElement("canvas");
  lienzoSalida.width = columnas * anchoFrame;
  lienzoSalida.height = filas * altoFrame;
  const contexto = lienzoSalida.getContext("2d");
  contexto.clearRect(0, 0, lienzoSalida.width, lienzoSalida.height);

  const frames = [];
  const duracion = Math.max(controladorAnimacion.obtenerDuracion(), 0.001);
  const framesACapturar = Math.max(1, totalFrames);

  const camara = motor.camara;
  const estadoCamaraOriginal = {
    left: camara.left,
    right: camara.right,
    top: camara.top,
    bottom: camara.bottom,
  };
  const aspectoFrame = anchoFrame / altoFrame;
  const frustumVertical = (camara.top - camara.bottom) / 2;
  const frustumHorizontal = frustumVertical * aspectoFrame;
  camara.left = -frustumHorizontal;
  camara.right = frustumHorizontal;
  camara.top = frustumVertical;
  camara.bottom = -frustumVertical;
  camara.updateProjectionMatrix();

  try {
    for (let indice = 0; indice < framesACapturar; indice += 1) {
      const progresoTiempo = framesACapturar === 1 ? 0 : indice / framesACapturar;
      const tiempo = progresoTiempo * duracion;

      controladorAnimacion.irATiempo(tiempo);
      motor.renderizar();
      await esperarSiguienteFrame();

      const fuente = motor.renderizarParaCaptura({
        ancho: anchoFrame,
        alto: altoFrame,
        fondoTransparente,
      });

      const columna = indice % columnas;
      const fila = Math.floor(indice / columnas);
      const x = columna * anchoFrame;
      const y = fila * altoFrame;

      contexto.drawImage(fuente, x, y, anchoFrame, altoFrame);

    frames.push({
      filename: `${generarNombreDescarga(nombreAnimacion)}_${direccion.toLowerCase()}_${String(indice).padStart(3, "0")}.png`,
      frame: { x, y, w: anchoFrame, h: altoFrame },
      rotated: false,
      trimmed: false,
      spriteSourceSize: { x: 0, y: 0, w: anchoFrame, h: altoFrame },
      sourceSize: { w: anchoFrame, h: altoFrame },
      duracionMs: Math.round(1000 / Math.max(fps, 1)),
    });

    if (typeof onProgreso === "function") {
      onProgreso({
        frameActual: indice + 1,
        totalFrames: framesACapturar,
        porcentaje: Math.round(((indice + 1) / framesACapturar) * 100),
      });
    }
    }
  } finally {
    camara.left = estadoCamaraOriginal.left;
    camara.right = estadoCamaraOriginal.right;
    camara.top = estadoCamaraOriginal.top;
    camara.bottom = estadoCamaraOriginal.bottom;
    camara.updateProjectionMatrix();
    motor.renderizar();
  }

  const nombreBase = generarNombreDescarga(nombreAnimacion);
  const nombreImagen = `${nombreBase}_spritesheet.png`;

  const metadata = {
    meta: {
      app: "SpriteBake_3D",
      version: "0.0.1",
      imagen: nombreImagen,
      formato: "RGBA8888",
      tamañoImagen: {
        w: lienzoSalida.width,
        h: lienzoSalida.height,
      },
    },
    animacion: {
      nombre: nombreAnimacion,
      fps,
      totalFrames: framesACapturar,
      frameWidth: anchoFrame,
      frameHeight: altoFrame,
      columnas,
      filas,
      direccion,
    },
    frames,
  };

  const blobImagen = await new Promise((resolver) =>
    lienzoSalida.toBlob((blob) => resolver(blob), "image/png")
  );

  return {
    lienzo: lienzoSalida,
    blobImagen,
    metadata,
    nombreImagen,
    nombreJson: `${nombreBase}_spritesheet.json`,
  };
}

export function descargarBlob(blob, nombreArchivo) {
  const url = URL.createObjectURL(blob);
  const enlace = document.createElement("a");
  enlace.href = url;
  enlace.download = nombreArchivo;
  document.body.appendChild(enlace);
  enlace.click();
  enlace.remove();
  URL.revokeObjectURL(url);
}

export function descargarJson(metadata, nombreArchivo) {
  const blob = new Blob([JSON.stringify(metadata, null, 2)], {
    type: "application/json",
  });
  descargarBlob(blob, nombreArchivo);
}
