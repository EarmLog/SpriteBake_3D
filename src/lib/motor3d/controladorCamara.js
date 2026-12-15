import * as THREE from "three";

export const PRESETS_CAMARA = {
  isometrica: {
    nombre: "Isométrica",
    posicion: { x: 1, y: 1, z: 1 },
    elevacion: 35.264,
  },
  tercera_persona: {
    nombre: "Tercera persona",
    posicion: { x: 0, y: 0.55, z: 1 },
    elevacion: 20,
  },
  top_down: {
    nombre: "Top-down",
    posicion: { x: 0, y: 1.2, z: 0.75 },
    elevacion: 58,
  },
  cenital: {
    nombre: "Cenital",
    posicion: { x: 0, y: 1, z: 0.001 },
    elevacion: 90,
  },
};

export const DIRECCIONES_8 = [
  { id: "S", etiqueta: "S", grados: 0 },
  { id: "SE", etiqueta: "SE", grados: 45 },
  { id: "E", etiqueta: "E", grados: 90 },
  { id: "NE", etiqueta: "NE", grados: 135 },
  { id: "N", etiqueta: "N", grados: 180 },
  { id: "NW", etiqueta: "NW", grados: 225 },
  { id: "W", etiqueta: "W", grados: 270 },
  { id: "SW", etiqueta: "SW", grados: 315 },
];

export const DIRECCIONES_4 = DIRECCIONES_8.filter((d) =>
  ["S", "E", "N", "W"].includes(d.id)
);

export function crearControladorCamara(camara, grupoModelo) {
  const estado = {
    preset: "isometrica",
    zoom: 2.2,
    objetivo: new THREE.Vector3(0, 0.9, 0),
    direccionGrados: 0,
    distanciaBase: 5,
  };

  function obtenerVectorDireccion(presetId) {
    const preset = PRESETS_CAMARA[presetId] || PRESETS_CAMARA.isometrica;
    const vector = new THREE.Vector3(
      preset.posicion.x,
      preset.posicion.y,
      preset.posicion.z
    );
    if (vector.lengthSq() === 0) {
      vector.set(1, 1, 1);
    }
    return vector.normalize();
  }

  function actualizarCamara() {
    const direccion = obtenerVectorDireccion(estado.preset);
    const distancia = estado.distanciaBase / Math.max(estado.zoom, 0.1);
    camara.position.copy(
      estado.objetivo.clone().add(direccion.multiplyScalar(distancia))
    );
    camara.lookAt(estado.objetivo);
    camara.near = 0.1;
    camara.far = 100;
    camara.updateProjectionMatrix();
  }

  function ajustarProyeccionAlContenedor(contenedor, zoom = estado.zoom) {
    const ancho = Math.max(contenedor.clientWidth, 1);
    const alto = Math.max(contenedor.clientHeight, 1);
    const aspecto = ancho / alto;
    const mitadAltura = 1 / Math.max(zoom, 0.1);
    const mitadAncho = mitadAltura * aspecto;

    camara.left = -mitadAncho;
    camara.right = mitadAncho;
    camara.top = mitadAltura;
    camara.bottom = -mitadAltura;
    camara.updateProjectionMatrix();
  }

  function encuadrarModelo() {
    if (!grupoModelo || grupoModelo.children.length === 0) {
      estado.objetivo.set(0, 0.9, 0);
      actualizarCamara();
      return;
    }
    const caja = new THREE.Box3().setFromObject(grupoModelo);
    const tamano = new THREE.Vector3();
    const centro = new THREE.Vector3();
    caja.getSize(tamano);
    caja.getCenter(centro);

    const altura = tamano.y || 1.8;
    estado.objetivo.set(0, altura * 0.45, 0);
    estado.zoom = 1.15 / Math.max(altura / 1.8, 0.001);
    actualizarCamara();
  }

  function aplicarPreset(presetId) {
    if (!PRESETS_CAMARA[presetId]) return;
    estado.preset = presetId;
    actualizarCamara();
  }

  function establecerZoom(nuevoZoom) {
    estado.zoom = Math.min(6, Math.max(0.4, nuevoZoom));
    actualizarCamara();
  }

  function rotarModeloAGrados(grados) {
    estado.direccionGrados = grados;
    grupoModelo.rotation.y = THREE.MathUtils.degToRad(grados);
  }

  function obtenerEstado() {
    return { ...estado };
  }

  return {
    aplicarPreset,
    ajustarProyeccionAlContenedor,
    encuadrarModelo,
    establecerZoom,
    rotarModeloAGrados,
    actualizarCamara,
    obtenerEstado,
  };
}
