<script>
  import { onDestroy, onMount } from 'svelte';

  let { onStamp = () => {}, onDragStartPayload = () => {} } = $props();

  let canvasEl;
  let statusText = $state('INIT...');
  let shape = $state('torusKnot');
  let color = $state('#c83e2b');
  let materialMode = $state('standard');
  let autoSpin = $state(true);

  let rotX = 0.45;
  let rotY = 0.65;
  let isDragging = false;
  let lastX = 0;
  let lastY = 0;
  let rafId = null;
  let engine = null;

  function setupFallback2D() {
    const ctx = canvasEl.getContext('2d');
    canvasEl.width = 400;
    canvasEl.height = 400;

    function project(v) {
      const cx = Math.cos(rotX), sx = Math.sin(rotX);
      const cy = Math.cos(rotY), sy = Math.sin(rotY);
      const x1 = v[0] * cy - v[2] * sy;
      const z1 = v[0] * sy + v[2] * cy;
      const y2 = v[1] * cx - z1 * sx;
      const z2 = v[1] * sx + z1 * cx;
      const scale = 230 / (4.0 - z2);
      return [200 + x1 * scale, 200 - y2 * scale];
    }

    function render() {
      ctx.clearRect(0, 0, 400, 400);
      const pts =
        shape === 'box'
          ? [[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1],[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]]
          : [[0,1.3,0],[1.2,0,0],[0,0,1.2],[-1.2,0,0],[0,0,-1.2],[0,-1.3,0]];
      const edges =
        shape === 'box'
          ? [[0,1],[1,2],[2,3],[3,0],[4,5],[5,6],[6,7],[7,4],[0,4],[1,5],[2,6],[3,7]]
          : [[0,1],[0,2],[0,3],[0,4],[5,1],[5,2],[5,3],[5,4],[1,2],[2,3],[3,4],[4,1]];
      const proj = pts.map(project);
      ctx.lineWidth = materialMode === 'wireframe' ? 2.5 : 5;
      ctx.strokeStyle = color;
      ctx.beginPath();
      for (const [a, b] of edges) {
        ctx.moveTo(proj[a][0], proj[a][1]);
        ctx.lineTo(proj[b][0], proj[b][1]);
      }
      ctx.stroke();
    }

    return {
      rebuild() {},
      updateMaterial() {},
      render,
      snapshot() {
        render();
        return canvasEl.toDataURL('image/png');
      },
      dispose() {},
    };
  }

  onMount(async () => {
    try {
      const THREE = await import('three');
      const renderer = new THREE.WebGLRenderer({
        canvas: canvasEl,
        alpha: true,
        antialias: true,
        preserveDrawingBuffer: true,
      });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(400, 400, false);

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
      camera.position.set(0, 0, 4.2);

      scene.add(new THREE.AmbientLight(0xfff6ea, 0.9));
      const keyLight = new THREE.DirectionalLight(0xffffff, 1.8);
      keyLight.position.set(3, 4, 4);
      scene.add(keyLight);

      const rimLight = new THREE.DirectionalLight(0x52b6ba, 0.9);
      rimLight.position.set(-4, -2, 2);
      scene.add(rimLight);

      let mesh = null;

      const makeGeo = (s) => {
        if (s === 'icosahedron') return new THREE.IcosahedronGeometry(1.15, 0);
        if (s === 'octahedron') return new THREE.OctahedronGeometry(1.2, 0);
        if (s === 'box') return new THREE.BoxGeometry(1.5, 1.5, 1.5);
        if (s === 'torus') return new THREE.TorusGeometry(0.95, 0.36, 18, 48);
        if (s === 'cone') return new THREE.ConeGeometry(1.05, 1.9, 24);
        return new THREE.TorusKnotGeometry(0.78, 0.27, 96, 16);
      };

      const makeMat = () => {
        const col = new THREE.Color(color);
        if (materialMode === 'wireframe') return new THREE.MeshBasicMaterial({ color: col, wireframe: true });
        if (materialMode === 'flat') return new THREE.MeshToonMaterial({ color: col });
        return new THREE.MeshStandardMaterial({ color: col, roughness: 0.35, metalness: 0.18 });
      };

      const rebuild = () => {
        if (mesh) {
          scene.remove(mesh);
          mesh.geometry.dispose();
        }
        mesh = new THREE.Mesh(makeGeo(shape), makeMat());
        scene.add(mesh);
      };

      const updateMaterial = () => {
        if (!mesh) return;
        mesh.material.dispose();
        mesh.material = makeMat();
      };

      const render = () => {
        if (!mesh) return;
        mesh.rotation.x = rotX;
        mesh.rotation.y = rotY;
        renderer.render(scene, camera);
      };

      rebuild();
      statusText = 'THREE.JS LOCAL';
      engine = {
        rebuild,
        updateMaterial,
        render,
        snapshot() {
          render();
          return canvasEl.toDataURL('image/png');
        },
        dispose() {
          renderer.dispose();
        },
      };
    } catch {
      statusText = '3D FALLBACK 2D';
      engine = setupFallback2D();
    }

    const tick = () => {
      if (autoSpin && !isDragging) {
        rotY += 0.012;
        rotX += 0.004;
      }
      engine?.render();
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
  });

  onDestroy(() => {
    if (rafId) cancelAnimationFrame(rafId);
    engine?.dispose();
  });

  function onPointerDown(e) {
    isDragging = true;
    lastX = e.clientX;
    lastY = e.clientY;
    canvasEl.setPointerCapture(e.pointerId);
  }

  function onPointerMove(e) {
    if (!isDragging) return;
    rotY += (e.clientX - lastX) * 0.012;
    rotX += (e.clientY - lastY) * 0.012;
    lastX = e.clientX;
    lastY = e.clientY;
  }

  function handleStamp() {
    if (!engine) return;
    const dataUrl = engine.snapshot();
    onStamp(dataUrl, { shape, color, materialMode, rotX, rotY });
  }

  function handleDragStart(e) {
    if (!engine) return;
    const dataUrl = engine.snapshot();
    onDragStartPayload({
      kind: 'three',
      dataUrl,
      threeConfig: { shape, color, materialMode, rotX, rotY },
    });
    e.dataTransfer.setData('text/plain', 'three-snapshot');
  }
</script>

<div class="section-block">
  <div class="section-heading">
    <h2>Three.js 3D Asset Lab</h2>
    <span class="mono-label">{autoSpin ? 'Spin: ON' : 'Spin: OFF'}</span>
  </div>
  <p class="helper-note">Putar objek 3D, pilih tinta cetak, lalu <strong>Stamp</strong> ke kanvas / cell Grid aktif.</p>

  <div class="three-viewport-wrap">
    <canvas
      bind:this={canvasEl}
      width="400"
      height="400"
      onpointerdown={onPointerDown}
      onpointermove={onPointerMove}
      onpointerup={() => (isDragging = false)}
      onpointercancel={() => (isDragging = false)}
    ></canvas>
    <span class="three-status-pill">{statusText}</span>
  </div>

  <div
    class="three-drag-handle"
    draggable="true"
    role="button"
    tabindex="0"
    ondragstart={handleDragStart}
  >
    ⋮⋮ Drag 3D Snapshot ke Kanvas
  </div>

  <div class="grid-2" style="margin-top: 8px;">
    <button class="btn-accent" type="button" onclick={handleStamp}>Stamp to Page</button>
    <button class="btn-mono" type="button" onclick={() => (autoSpin = !autoSpin)}>Toggle Spin</button>
  </div>
</div>

<div class="section-block">
  <div class="section-heading"><h2>Geometri 3D</h2></div>
  <div class="chip-grid">
    {#each [
      ['torusKnot', 'Torus Knot'],
      ['icosahedron', 'Icosa'],
      ['octahedron', 'Octa'],
      ['box', 'Prism'],
      ['torus', 'Ring'],
      ['cone', 'Cone'],
    ] as [val, lbl]}
      <button
        class="chip-btn"
        class:is-active={shape === val}
        type="button"
        onclick={() => {
          shape = val;
          engine?.rebuild();
        }}
      >
        {lbl}
      </button>
    {/each}
  </div>
</div>

<div class="section-block">
  <div class="section-heading"><h2>Tinta &amp; Material</h2></div>
  <div class="chip-grid" style="margin-bottom: 6px;">
    {#each [
      ['#c83e2b', 'Riso Red'],
      ['#2d8a8e', 'Mineral Teal'],
      ['#3a332c', 'Oxide Ink'],
      ['#b88428', 'Ochre'],
    ] as [hex, lbl]}
      <button
        class="chip-btn"
        class:is-active={color === hex}
        type="button"
        onclick={() => {
          color = hex;
          engine?.updateMaterial();
        }}
      >
        {lbl}
      </button>
    {/each}
  </div>
  <div class="chip-grid">
    {#each [
      ['standard', 'Standard'],
      ['wireframe', 'Wireframe'],
      ['flat', 'Flat Riso'],
    ] as [m, lbl]}
      <button
        class="chip-btn"
        class:is-active={materialMode === m}
        type="button"
        onclick={() => {
          materialMode = m;
          engine?.updateMaterial();
        }}
      >
        {lbl}
      </button>
    {/each}
  </div>
</div>
