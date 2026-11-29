// Three.js 3D Asset Studio with automatic Canvas 2D fallback (offline-safe)

export async function initThreeStudio({ canvas, statusEl }) {
  const state = {
    shape: 'torusKnot',
    color: '#c83e2b',
    materialMode: 'standard',
    autoSpin: true,
    rotX: 0.45,
    rotY: 0.65,
    isDragging: false,
    lastX: 0,
    lastY: 0,
    mode: 'fallback',
    captureSnapshotDataUrl: null,
  };

  let threeApi = null;

  try {
    const THREE = await import('https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js');
    threeApi = setupWebGLRenderer(THREE, canvas, state);
    state.mode = 'threejs';
    statusEl.textContent = 'THREE.JS WEBGL';
  } catch (_err) {
    threeApi = setupFallback2DRenderer(canvas, state);
    state.mode = 'fallback';
    statusEl.textContent = '3D FALLBACK 2D';
  }

  // Pointer drag rotation on viewport
  canvas.addEventListener('pointerdown', (e) => {
    state.isDragging = true;
    state.lastX = e.clientX;
    state.lastY = e.clientY;
    canvas.setPointerCapture(e.pointerId);
  });

  canvas.addEventListener('pointermove', (e) => {
    if (!state.isDragging) return;
    const dx = e.clientX - state.lastX;
    const dy = e.clientY - state.lastY;
    state.lastX = e.clientX;
    state.lastY = e.clientY;
    state.rotY += dx * 0.012;
    state.rotX += dy * 0.012;
  });

  const endDrag = () => {
    state.isDragging = false;
  };
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);

  function tick() {
    if (state.autoSpin && !state.isDragging) {
      state.rotY += 0.012;
      state.rotX += 0.004;
    }
    threeApi.render();
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);

  return {
    setShape(shape) {
      state.shape = shape;
      threeApi.rebuild();
    },
    setColor(color) {
      state.color = color;
      threeApi.updateMaterial();
    },
    setMaterialMode(mat) {
      state.materialMode = mat;
      threeApi.updateMaterial();
    },
    toggleSpin() {
      state.autoSpin = !state.autoSpin;
      return state.autoSpin;
    },
    captureSnapshotDataUrl() {
      return threeApi.snapshot();
    },
    getMode() {
      return state.mode;
    },
  };
}

function setupWebGLRenderer(THREE, canvas, state) {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    preserveDrawingBuffer: true,
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(400, 400, false);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
  camera.position.set(0, 0, 4.2);

  const ambient = new THREE.AmbientLight(0xfff6ea, 0.9);
  scene.add(ambient);

  const keyLight = new THREE.DirectionalLight(0xffffff, 1.8);
  keyLight.position.set(3, 4, 4);
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0x52b6ba, 0.9);
  rimLight.position.set(-4, -2, 2);
  scene.add(rimLight);

  let mesh = null;

  function createGeometry(name) {
    switch (name) {
      case 'icosahedron':
        return new THREE.IcosahedronGeometry(1.15, 0);
      case 'octahedron':
        return new THREE.OctahedronGeometry(1.2, 0);
      case 'box':
        return new THREE.BoxGeometry(1.5, 1.5, 1.5);
      case 'torus':
        return new THREE.TorusGeometry(0.95, 0.36, 18, 48);
      case 'cone':
        return new THREE.ConeGeometry(1.05, 1.9, 24);
      case 'torusKnot':
      default:
        return new THREE.TorusKnotGeometry(0.78, 0.27, 96, 16);
    }
  }

  function createMaterial() {
    const col = new THREE.Color(state.color);
    if (state.materialMode === 'wireframe') {
      return new THREE.MeshBasicMaterial({ color: col, wireframe: true });
    }
    if (state.materialMode === 'flat') {
      return new THREE.MeshToonMaterial({ color: col });
    }
    return new THREE.MeshStandardMaterial({
      color: col,
      roughness: 0.35,
      metalness: 0.18,
    });
  }

  function rebuild() {
    if (mesh) {
      scene.remove(mesh);
      mesh.geometry.dispose();
    }
    mesh = new THREE.Mesh(createGeometry(state.shape), createMaterial());
    scene.add(mesh);
  }

  function updateMaterial() {
    if (!mesh) return;
    mesh.material.dispose();
    mesh.material = createMaterial();
  }

  function render() {
    if (!mesh) return;
    mesh.rotation.x = state.rotX;
    mesh.rotation.y = state.rotY;
    renderer.render(scene, camera);
  }

  function snapshot() {
    render();
    return canvas.toDataURL('image/png');
  }

  rebuild();
  return { rebuild, updateMaterial, render, snapshot };
}

function setupFallback2DRenderer(canvas, state) {
  const ctx = canvas.getContext('2d');
  canvas.width = 400;
  canvas.height = 400;

  function project(v) {
    const cx = Math.cos(state.rotX);
    const sx = Math.sin(state.rotX);
    const cy = Math.cos(state.rotY);
    const sy = Math.sin(state.rotY);
    const x1 = v[0] * cy - v[2] * sy;
    const z1 = v[0] * sy + v[2] * cy;
    const y2 = v[1] * cx - z1 * sx;
    const z2 = v[1] * sx + z1 * cx;
    const scale = 230 / (4.0 - z2);
    return [200 + x1 * scale, 200 - y2 * scale];
  }

  function getWireEdges(shape) {
    if (shape === 'box') {
      const pts = [
        [-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1],
        [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1],
      ];
      const edges = [
        [0, 1], [1, 2], [2, 3], [3, 0],
        [4, 5], [5, 6], [6, 7], [7, 4],
        [0, 4], [1, 5], [2, 6], [3, 7],
      ];
      return { pts, edges };
    }
    const pts = [
      [0, 1.3, 0], [1.2, 0, 0], [0, 0, 1.2], [-1.2, 0, 0], [0, 0, -1.2], [0, -1.3, 0],
    ];
    const edges = [
      [0, 1], [0, 2], [0, 3], [0, 4],
      [5, 1], [5, 2], [5, 3], [5, 4],
      [1, 2], [2, 3], [3, 4], [4, 1],
    ];
    return { pts, edges };
  }

  function render() {
    ctx.clearRect(0, 0, 400, 400);
    const { pts, edges } = getWireEdges(state.shape);
    const projected = pts.map(project);
    ctx.lineWidth = state.materialMode === 'wireframe' ? 2.5 : 5;
    ctx.strokeStyle = state.color;
    ctx.beginPath();
    for (const [a, b] of edges) {
      ctx.moveTo(projected[a][0], projected[a][1]);
      ctx.lineTo(projected[b][0], projected[b][1]);
    }
    ctx.stroke();
  }

  function snapshot() {
    render();
    return canvas.toDataURL('image/png');
  }

  return { rebuild() {}, updateMaterial() {}, render, snapshot };
}
