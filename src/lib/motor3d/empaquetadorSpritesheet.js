import JSZip from "jszip";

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
    colorFondo,
    direccion,
    frameInicio = 0,
    frameFin,
  } = configuracion;

  const duracionTotal = Math.max(controladorAnimacion.obtenerDuracion(), 0.001);
  const totalFramesClip = Math.max(1, totalFrames);
  const inicio = Math.max(0, frameInicio);
  const fin = typeof frameFin === "number" && frameFin > inicio ? Math.min(frameFin, totalFramesClip) : totalFramesClip;
  const framesACapturar = Math.max(1, fin - inicio);

  const { columnas, filas } = calcularDistribucionGrilla(framesACapturar, columnasGrilla);
  const lienzoSalida = document.createElement("canvas");
  lienzoSalida.width = columnas * anchoFrame;
  lienzoSalida.height = filas * altoFrame;
  const contexto = lienzoSalida.getContext("2d");
  contexto.clearRect(0, 0, lienzoSalida.width, lienzoSalida.height);

  if (!fondoTransparente && colorFondo) {
    contexto.fillStyle = colorFondo;
    contexto.fillRect(0, 0, lienzoSalida.width, lienzoSalida.height);
  }

  const frames = [];
  const blobsIndividuales = [];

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
    for (let i = 0; i < framesACapturar; i += 1) {
      const indiceFrameReal = inicio + i;
      const progresoTiempo = totalFramesClip <= 1 ? 0 : indiceFrameReal / totalFramesClip;
      const tiempo = progresoTiempo * duracionTotal;

      controladorAnimacion.irATiempo(tiempo);
      motor.renderizar();
      await esperarSiguienteFrame();

      const fuente = motor.renderizarParaCaptura({
        ancho: anchoFrame,
        alto: altoFrame,
        fondoTransparente,
        colorFondo: colorFondo || "#000000",
      });

      const columna = i % columnas;
      const fila = Math.floor(i / columnas);
      const x = columna * anchoFrame;
      const y = fila * altoFrame;

      contexto.drawImage(fuente, x, y, anchoFrame, altoFrame);

      const nombreFrameActual = `${generarNombreDescarga(nombreAnimacion)}_${direccion.toLowerCase()}_${String(i).padStart(3, "0")}.png`;

      frames.push({
        filename: nombreFrameActual,
        frame: { x, y, w: anchoFrame, h: altoFrame },
        rotated: false,
        trimmed: false,
        spriteSourceSize: { x: 0, y: 0, w: anchoFrame, h: altoFrame },
        sourceSize: { w: anchoFrame, h: altoFrame },
        duracionMs: Math.round(1000 / Math.max(fps, 1)),
      });

      const blobIndividual = await new Promise((resolver) => fuente.toBlob((b) => resolver(b), "image/png"));
      blobsIndividuales.push({ nombre: nombreFrameActual, blob: blobIndividual });

      if (typeof onProgreso === "function") {
        onProgreso({
          frameActual: i + 1,
          totalFrames: framesACapturar,
          porcentaje: Math.round(((i + 1) / framesACapturar) * 100),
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
      app: "SpriteBake 3D",
      version: "0.0.2",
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
    blobsIndividuales,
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

export async function descargarZipFrames(resultado) {
  if (!resultado || !resultado.blobsIndividuales) return;
  const zip = new JSZip();
  const carpetaFrames = zip.folder("frames");

  for (const item of resultado.blobsIndividuales) {
    carpetaFrames.file(item.nombre, item.blob);
  }
  zip.file(resultado.nombreJson, JSON.stringify(resultado.metadata, null, 2));

  const contenidoZip = await zip.generateAsync({ type: "blob" });
  descargarBlob(contenidoZip, `${generarNombreDescarga(resultado.metadata.animacion.nombre)}_paquete.zip`);
}
