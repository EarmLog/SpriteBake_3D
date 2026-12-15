import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { FBXLoader } from "three/examples/jsm/loaders/FBXLoader.js";
import { clone as clonarEsqueleto } from "three/examples/jsm/utils/SkeletonUtils.js";

const cargadorGLTF = new GLTFLoader();
const cargadorFBX = new FBXLoader();

function obtenerExtension(nombreArchivo) {
  const partes = nombreArchivo.toLowerCase().split(".");
  return partes.length > 1 ? partes[partes.length - 1] : "";
}

function prepararMateriales(objeto3D) {
  objeto3D.traverse((hijo) => {
    if (hijo.isMesh) {
      hijo.castShadow = false;
      hijo.receiveShadow = false;
      hijo.frustumCulled = false;
      if (Array.isArray(hijo.material)) {
        hijo.material.forEach((material) => {
          material.side = THREE.DoubleSide;
          material.transparent = true;
          material.needsUpdate = true;
        });
      } else if (hijo.material) {
        hijo.material.side = THREE.DoubleSide;
        hijo.material.transparent = true;
        hijo.material.needsUpdate = true;
      }
    }
  });
}

function normalizarEscalaYCentro(objeto3D) {
  const caja = new THREE.Box3().setFromObject(objeto3D);
  const tamano = new THREE.Vector3();
  const centro = new THREE.Vector3();
  caja.getSize(tamano);
  caja.getCenter(centro);

  const altura = tamano.y || 1;
  const escalaObjetivo = 1.8;
  const factorEscala = escalaObjetivo / altura;
  objeto3D.scale.setScalar(factorEscala);

  objeto3D.position.sub(centro.multiplyScalar(factorEscala));

  const cajaFinal = new THREE.Box3().setFromObject(objeto3D);
  const centroFinal = new THREE.Vector3();
  cajaFinal.getCenter(centroFinal);
  objeto3D.position.x -= centroFinal.x;
  objeto3D.position.z -= centroFinal.z;
  objeto3D.position.y -= cajaFinal.min.y;

  objeto3D.updateMatrixWorld(true);
}

export async function cargarModeloDesdeArchivo(archivo) {
  const extension = obtenerExtension(archivo.name);
  const url = URL.createObjectURL(archivo);

  try {
    let raiz;
    let animaciones = [];

    if (extension === "glb" || extension === "gltf") {
      const gltf = await cargadorGLTF.loadAsync(url);
      raiz = gltf.scene;
      animaciones = gltf.animations || [];
    } else if (extension === "fbx") {
      const fbx = await cargadorFBX.loadAsync(url);
      raiz = fbx;
      animaciones = fbx.animations || [];
    } else {
      throw new Error(
        "Formato no soportado. Usa archivos .glb, .gltf o .fbx."
      );
    }

    const modelo = clonarEsqueleto(raiz);
    prepararMateriales(modelo);
    normalizarEscalaYCentro(modelo);

    const clips = animaciones.map((clip, indice) => {
      const nombre = clip.name && clip.name.trim() ? clip.name : `Animacion_${indice + 1}`;
      const clipNormalizado = clip.clone();
      clipNormalizado.name = nombre;
      return clipNormalizado;
    });

    return {
      nombreArchivo: archivo.name,
      modelo,
      clips,
    };
  } finally {
    URL.revokeObjectURL(url);
  }
}

export function obtenerNombresAnimaciones(clips) {
  return clips.map((clip) => clip.name);
}
