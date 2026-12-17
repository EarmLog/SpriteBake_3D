import * as THREE from "three";

export function crearMotor3D({ contenedor, tamanoRender = 512, calidad = "medio" }) {
  const escena = new THREE.Scene();
  escena.background = null;

  const camara = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 100);
  camara.position.set(2, 2, 2);
  camara.lookAt(0, 0.9, 0);

  const usarAntialias = calidad === "alto";
  const pixelRatioMax = calidad === "alto" ? 2 : calidad === "medio" ? 1.5 : 1;

  const renderizador = new THREE.WebGLRenderer({
    antialias: usarAntialias,
    alpha: true,
    preserveDrawingBuffer: false,
    powerPreference: "low-power",
    stencil: false,
    depth: true,
  });
  renderizador.setPixelRatio(Math.min(window.devicePixelRatio || 1, pixelRatioMax));
  renderizador.setSize(contenedor.clientWidth, contenedor.clientHeight, false);
  renderizador.setClearColor(0x000000, 0);
  renderizador.outputColorSpace = THREE.SRGBColorSpace;

  contenedor.innerHTML = "";
  contenedor.appendChild(renderizador.domElement);

  const luzAmbiente = new THREE.AmbientLight(0xffffff, 1.1);
  escena.add(luzAmbiente);

  const luzDireccional = new THREE.DirectionalLight(0xffffff, 1.4);
  luzDireccional.position.set(3, 5, 4);
  escena.add(luzDireccional);

  const luzRelleno = new THREE.DirectionalLight(0xffffff, 0.6);
  luzRelleno.position.set(-4, 2, -3);
  escena.add(luzRelleno);

  const grupoModelo = new THREE.Group();
  escena.add(grupoModelo);

  let renderizadorCaptura = null;

  function obtenerRenderizadorCaptura() {
    if (!renderizadorCaptura) {
      renderizadorCaptura = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        preserveDrawingBuffer: true,
        powerPreference: "default",
        stencil: false,
        depth: true,
      });
      renderizadorCaptura.setPixelRatio(1);
      renderizadorCaptura.setClearColor(0x000000, 0);
      renderizadorCaptura.outputColorSpace = THREE.SRGBColorSpace;
    }
    return renderizadorCaptura;
  }

  function ajustarTamano() {
    const ancho = contenedor.clientWidth || 1;
    const alto = contenedor.clientHeight || 1;
    renderizador.setSize(ancho, alto, false);
  }

  function limpiarRecursosObjeto(objeto) {
    objeto.traverse((hijo) => {
      if (hijo.geometry) {
        hijo.geometry.dispose();
      }
      if (hijo.material) {
        const materiales = Array.isArray(hijo.material) ? hijo.material : [hijo.material];
        materiales.forEach((mat) => {
          Object.keys(mat).forEach((propiedad) => {
            const valor = mat[propiedad];
            if (valor && typeof valor === "object" && typeof valor.dispose === "function") {
              valor.dispose();
            }
          });
          mat.dispose();
        });
      }
    });
  }

  function limpiarGrupoModelo() {
    for (let i = grupoModelo.children.length - 1; i >= 0; i -= 1) {
      const hijo = grupoModelo.children[i];
      grupoModelo.remove(hijo);
      limpiarRecursosObjeto(hijo);
    }
  }

  function establecerModelo(modelo) {
    limpiarGrupoModelo();
    if (modelo) {
      grupoModelo.add(modelo);
    }
  }

  function obtenerGrupoModelo() {
    return grupoModelo;
  }

  function renderizar() {
    renderizador.render(escena, camara);
  }

  function renderizarParaCaptura({ ancho, alto, fondoTransparente, colorFondo = "#000000" }) {
    const capturador = obtenerRenderizadorCaptura();
    capturador.setSize(ancho, alto, false);
    if (fondoTransparente) {
      capturador.setClearColor(0x000000, 0);
    } else {
      capturador.setClearColor(colorFondo, 1);
    }
    capturador.render(escena, camara);
    return capturador.domElement;
  }

  function disponer() {
    limpiarGrupoModelo();
    renderizador.dispose();
    if (renderizadorCaptura) {
      renderizadorCaptura.dispose();
      renderizadorCaptura = null;
    }
    if (renderizador.domElement.parentNode === contenedor) {
      contenedor.removeChild(renderizador.domElement);
    }
  }

  return {
    escena,
    camara,
    renderizador,
    grupoModelo,
    ajustarTamano,
    establecerModelo,
    obtenerGrupoModelo,
    renderizar,
    renderizarParaCaptura,
    disponer,
  };
}
