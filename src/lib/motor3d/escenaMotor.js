import * as THREE from "three";

export function crearMotor3D({ contenedor, tamanoRender = 512 }) {
  const escena = new THREE.Scene();
  escena.background = null;

  const camara = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 100);
  camara.position.set(2, 2, 2);
  camara.lookAt(0, 0.9, 0);

  const renderizador = new THREE.WebGLRenderer({
    antialias: true,
    alpha: true,
    preserveDrawingBuffer: true,
  });
  renderizador.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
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

  const renderizadorCaptura = new THREE.WebGLRenderer({
    antialias: true,
    alpha: true,
    preserveDrawingBuffer: true,
  });
  renderizadorCaptura.setPixelRatio(1);
  renderizadorCaptura.setSize(tamanoRender, tamanoRender, false);
  renderizadorCaptura.setClearColor(0x000000, 0);
  renderizadorCaptura.outputColorSpace = THREE.SRGBColorSpace;

  function ajustarTamano() {
    const ancho = contenedor.clientWidth || 1;
    const alto = contenedor.clientHeight || 1;
    renderizador.setSize(ancho, alto, false);
  }

  function limpiarGrupoModelo() {
    for (let i = grupoModelo.children.length - 1; i >= 0; i -= 1) {
      const hijo = grupoModelo.children[i];
      grupoModelo.remove(hijo);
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

  function renderizarParaCaptura({ ancho, alto, fondoTransparente }) {
    renderizadorCaptura.setSize(ancho, alto, false);
    renderizadorCaptura.setClearColor(0x000000, fondoTransparente ? 0 : 1);
    renderizadorCaptura.render(escena, camara);
    return renderizadorCaptura.domElement;
  }

  function disponer() {
    renderizador.dispose();
    renderizadorCaptura.dispose();
    if (renderizador.domElement.parentNode === contenedor) {
      contenedor.removeChild(renderizador.domElement);
    }
  }

  return {
    escena,
    camara,
    renderizador,
    renderizadorCaptura,
    grupoModelo,
    ajustarTamano,
    establecerModelo,
    obtenerGrupoModelo,
    renderizar,
    renderizarParaCaptura,
    disponer,
  };
}
