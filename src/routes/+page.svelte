<script>
  import { onDestroy, onMount } from 'svelte';
  import ThreeStudio from '$lib/components/ThreeStudio.svelte';
  import { getAllowedCols, normalizeGridClient } from '$lib/client/grid.js';

  let { data } = $props();

  const A4_SHORT = 794;
  const A4_LONG = 1123;
  const FONT_CSS = {
    display: 'var(--font-display)',
    body: 'var(--font-body)',
    mono: 'var(--font-mono)',
  };

  let projectsList = $state(data.projects || []);
  let project = $state(data.initialProject);
  let activePageIndex = $state(0);
  let selectedElId = $state(null);
  let selectedCellId = $state(null);
  let editingElId = $state(null);
  let zoom = $state(0.6);
  let leftTab = $state('three');
  let saveStatus = $state('SYNCED');
  let toastMsg = $state('');
  let isBusyAi = $state(false);
  let dragPayload = $state(null);

  // AI Brief form state
  let aiTopic = $state('Weekly Maker Workbook & Planner');
  let aiType = $state('workbook');
  let aiPages = $state(3);
  let aiOrient = $state('mixed');

  let canvasStageEl;
  let a4SheetEl;
  let saveTimer = null;
  let toastTimer = null;

  const activePage = $derived(project?.pages?.[activePageIndex] || null);
  const selectedEl = $derived(
    activePage?.data?.layout_mode === 'freeform' && selectedElId
      ? activePage.data.elements.find((e) => e.id === selectedElId) || null
      : null
  );
  const selectedCell = $derived.by(() => {
    if (activePage?.data?.layout_mode !== 'grid' || !selectedCellId) return null;
    for (const row of activePage.data.grid?.rows || []) {
      const found = row.cells.find((c) => c.id === selectedCellId);
      if (found) return found;
    }
    return null;
  });

  function showToast(msg) {
    toastMsg = msg;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => (toastMsg = ''), 2400);
  }

  function nextId(prefix = 'id') {
    return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
  }

  function scheduleSave() {
    if (!project) return;
    saveStatus = 'SAVING...';
    clearTimeout(saveTimer);
    saveTimer = setTimeout(flushSave, 450);
  }

  async function flushSave() {
    if (!project) return;
    clearTimeout(saveTimer);
    try {
      const res = await fetch(`/api/projects/${project.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: project.title,
          product_type: project.product_type,
          pages: project.pages,
        }),
      });
      if (res.ok) {
        saveStatus = 'SAVED · SQLITE';
        projectsList = projectsList.map((p) =>
          p.id === project.id ? { ...p, title: project.title, page_count: project.pages.length } : p
        );
      } else {
        saveStatus = 'SAVE ERR';
      }
    } catch {
      saveStatus = 'OFFLINE';
    }
  }

  async function selectProject(id) {
    await flushSave();
    const res = await fetch(`/api/projects/${id}`);
    if (res.ok) {
      const json = await res.json();
      project = json.project;
      activePageIndex = 0;
      selectedElId = null;
      selectedCellId = null;
    }
  }

  async function createNewProject() {
    await flushSave();
    const res = await fetch('/api/projects', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: `Printable Project ${projectsList.length + 1}`,
        product_type: 'workbook',
        orientation: 'portrait',
        layout_mode: 'grid',
      }),
    });
    if (res.ok) {
      const json = await res.json();
      project = json.project;
      projectsList = [
        {
          id: project.id,
          title: project.title,
          product_type: project.product_type,
          page_count: project.pages.length,
        },
        ...projectsList,
      ];
      activePageIndex = 0;
      selectedElId = null;
      selectedCellId = null;
      showToast('Proyek baru disimpan ke SQLite');
    }
  }

  function setOrientation(orientation) {
    if (!activePage) return;
    activePage.orientation = orientation;
    activePage.data.grid = normalizeGridClient(orientation, activePage.data.grid);
    selectedCellId = null;
    scheduleSave();
  }

  function setLayoutMode(mode) {
    if (!activePage) return;
    activePage.data.layout_mode = mode;
    if (mode === 'grid') {
      activePage.data.grid = normalizeGridClient(activePage.orientation, activePage.data.grid);
      selectedElId = null;
    } else {
      selectedCellId = null;
    }
    scheduleSave();
  }

  function setRowCols(rowIndex, cols) {
    if (!activePage || activePage.data.layout_mode !== 'grid') return;
    const rows = activePage.data.grid.rows;
    if (rows[rowIndex]) {
      rows[rowIndex].cols = cols;
      activePage.data.grid = normalizeGridClient(activePage.orientation, activePage.data.grid);
      scheduleSave();
    }
  }

  function applyFrameAndBgToAll() {
    if (!activePage || !project) return;
    const { frame_template_id, background_color } = activePage;
    project.pages.forEach((pg) => {
      pg.frame_template_id = frame_template_id;
      pg.background_color = background_color;
    });
    scheduleSave();
    showToast('Frame & warna latar diterapkan ke semua halaman');
  }

  // Freeform blocks
  function createBlockElement(kind, x = 90, y = 140) {
    if (kind === 'slab') {
      return { id: nextId('el'), type: 'text', x, y, width: 540, text: 'SLAB HEADLINE', font: 'display', fontSize: 84, color: '#2b251f', uppercase: true, ghost: true };
    }
    if (kind === 'title') {
      return { id: nextId('el'), type: 'text', x, y, width: 460, text: 'SECTION HEADING', font: 'display', fontSize: 44, color: '#2b251f', uppercase: true, ghost: false };
    }
    if (kind === 'mono') {
      return { id: nextId('el'), type: 'text', x, y, width: 420, text: 'EDITION // NOTE · A4', font: 'mono', fontSize: 14, color: '#a33524', uppercase: true, ghost: false };
    }
    if (kind === 'checklist') {
      return { id: nextId('el'), type: 'text', x, y, width: 420, text: '[ ] Tugas pertama\n[ ] Tugas kedua\n[ ] Export ke 1 PDF', font: 'mono', fontSize: 16, color: '#2b251f', uppercase: false, ghost: false };
    }
    return { id: nextId('el'), type: 'text', x, y, width: 440, text: 'Double-click untuk mengedit teks editorial ini.', font: 'body', fontSize: 19, color: '#3f3831', uppercase: false, ghost: false };
  }

  function addFreeformBlock(kind, x = 95, y = 160) {
    if (!activePage) return;
    if (activePage.data.layout_mode !== 'freeform') {
      activePage.data.layout_mode = 'freeform';
      showToast('Pindah ke mode Freeform untuk menambah blok bebas');
    }
    const el = createBlockElement(kind, x, y);
    activePage.data.elements.push(el);
    selectedElId = el.id;
    scheduleSave();
  }

  async function saveThreeAssetToServer(dataUrl, threeConfig) {
    if (!project) return dataUrl;
    try {
      const res = await fetch(`/api/projects/${project.id}/assets`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ kind: 'threejs_snapshot', dataUrl, threeConfig }),
      });
      if (res.ok) {
        const json = await res.json();
        return json.asset.url;
      }
    } catch {
      // fallback to dataUrl if request fails
    }
    return dataUrl;
  }

  async function handleStampThree(dataUrl, threeConfig, dropCoords = null) {
    if (!activePage) return;
    const assetUrl = await saveThreeAssetToServer(dataUrl, threeConfig);

    if (activePage.data.layout_mode === 'grid') {
      const targetCell = selectedCell || activePage.data.grid?.rows?.[0]?.cells?.[0];
      if (targetCell) {
        targetCell.imageSrc = assetUrl;
        selectedCellId = targetCell.id;
        scheduleSave();
        showToast(`3D Graphic ditempel ke Grid G${targetCell.order}`);
      }
      return;
    }

    const el = {
      id: nextId('el'),
      type: 'graphic',
      src: assetUrl,
      x: dropCoords ? dropCoords.x : 250,
      y: dropCoords ? dropCoords.y : 250,
      width: 220,
      rotation: 0,
    };
    activePage.data.elements.push(el);
    selectedElId = el.id;
    scheduleSave();
    showToast('3D Graphic tersimpan ke SQLite & ditambahkan ke halaman');
  }

  function startDragEl(e, el) {
    if (editingElId === el.id) return;
    e.stopPropagation();
    selectedElId = el.id;
    const startX = e.clientX;
    const startY = e.clientY;
    const origX = el.x;
    const origY = el.y;

    const onMove = (ev) => {
      el.x = Math.round(origX + (ev.clientX - startX) / zoom);
      el.y = Math.round(origY + (ev.clientY - startY) / zoom);
    };
    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      scheduleSave();
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  }

  function startResizeEl(e, el) {
    e.stopPropagation();
    const startX = e.clientX;
    const origW = el.width;
    const origFs = el.fontSize || 24;

    const onMove = (ev) => {
      const dx = (ev.clientX - startX) / zoom;
      const newW = Math.max(60, Math.round(origW + dx));
      el.width = newW;
      if (el.type === 'text' && el.font === 'display') {
        el.fontSize = Math.max(14, Math.min(180, Math.round(origFs * (newW / origW))));
      }
    };
    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      scheduleSave();
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  }

  async function handleDropOnSheet(e) {
    e.preventDefault();
    if (!dragPayload || !a4SheetEl) return;
    const rect = a4SheetEl.getBoundingClientRect();
    const x = Math.max(20, Math.round((e.clientX - rect.left) / zoom - 70));
    const y = Math.max(20, Math.round((e.clientY - rect.top) / zoom - 35));

    if (dragPayload.kind === 'three') {
      await handleStampThree(dragPayload.dataUrl, dragPayload.threeConfig, { x, y });
    } else if (dragPayload.kind === 'block') {
      addFreeformBlock(dragPayload.blockType, x, y);
    }
    dragPayload = null;
  }

  function deleteSelectedEl() {
    if (!activePage || !selectedElId) return;
    activePage.data.elements = activePage.data.elements.filter((el) => el.id !== selectedElId);
    selectedElId = null;
    scheduleSave();
  }

  function moveElLayer(dir) {
    if (!activePage || !selectedElId) return;
    const arr = activePage.data.elements;
    const idx = arr.findIndex((e) => e.id === selectedElId);
    if (dir === 'front' && idx > -1 && idx < arr.length - 1) {
      const [item] = arr.splice(idx, 1);
      arr.push(item);
      scheduleSave();
    } else if (dir === 'back' && idx > 0) {
      const [item] = arr.splice(idx, 1);
      arr.unshift(item);
      scheduleSave();
    }
  }

  function duplicateSelectedEl() {
    if (!activePage || !selectedEl) return;
    const copy = { ...selectedEl, id: nextId('el'), x: selectedEl.x + 24, y: selectedEl.y + 24 };
    activePage.data.elements.push(copy);
    selectedElId = copy.id;
    scheduleSave();
  }

  // Page management
  function addPage(orientation, layoutMode = 'grid') {
    if (!project || !activePage) return;
    project.pages.push({
      id: nextId('page'),
      project_id: project.id,
      sort_order: project.pages.length,
      page_size: 'A4',
      orientation,
      frame_template_id: activePage.frame_template_id,
      background_color: activePage.background_color,
      data: {
        schema_version: 1,
        layout_mode: layoutMode,
        elements:
          layoutMode === 'freeform'
            ? [
                {
                  id: nextId('el'),
                  type: 'text',
                  x: 80,
                  y: 80,
                  width: 500,
                  text: `HALAMAN BARU · A4 ${orientation.toUpperCase()}`,
                  font: 'display',
                  fontSize: 54,
                  color: '#2b251f',
                  uppercase: true,
                  ghost: false,
                },
              ]
            : [],
        grid: normalizeGridClient(orientation, null),
      },
    });
    activePageIndex = project.pages.length - 1;
    selectedElId = null;
    selectedCellId = null;
    scheduleSave();
  }

  function duplicateActivePage() {
    if (!project || !activePage) return;
    const cloned = JSON.parse(JSON.stringify(activePage));
    cloned.id = nextId('page');
    project.pages.splice(activePageIndex + 1, 0, cloned);
    activePageIndex += 1;
    selectedElId = null;
    selectedCellId = null;
    scheduleSave();
  }

  function moveActivePage(delta) {
    if (!project) return;
    const target = activePageIndex + delta;
    if (target < 0 || target >= project.pages.length) return;
    const [pg] = project.pages.splice(activePageIndex, 1);
    project.pages.splice(target, 0, pg);
    activePageIndex = target;
    scheduleSave();
  }

  function deleteActivePage() {
    if (!project) return;
    if (project.pages.length <= 1) {
      showToast('Minimal harus tersisa 1 halaman');
      return;
    }
    project.pages.splice(activePageIndex, 1);
    activePageIndex = Math.max(0, activePageIndex - 1);
    selectedElId = null;
    selectedCellId = null;
    scheduleSave();
  }

  async function runAiBrief() {
    if (!project || isBusyAi) return;
    isBusyAi = true;
    try {
      const res = await fetch(`/api/projects/${project.id}/ai-brief`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: aiTopic,
          productType: aiType,
          pageCount: Number(aiPages) || 3,
          orientationMode: aiOrient,
        }),
      });
      if (res.ok) {
        const json = await res.json();
        project = json.project;
        activePageIndex = 0;
        selectedElId = null;
        selectedCellId = null;
        saveStatus = 'SAVED · SQLITE';
        showToast(`AI Brief (${json.source}) membuat ${project.pages.length} halaman Grid`);
      }
    } finally {
      isBusyAi = false;
    }
  }

  async function handleExportPdf() {
    if (!project) return;
    await flushSave();
    const res = await fetch(`/api/projects/${project.id}/export`, { method: 'POST' });
    if (res.ok) {
      const json = await res.json();
      window.open(json.job.printUrl, '_blank');
    }
  }

  function handleKeydown(e) {
    if (e.key !== 'Delete' && e.key !== 'Backspace') return;
    const tag = document.activeElement?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || document.activeElement?.isContentEditable) return;
    if (selectedElId) {
      e.preventDefault();
      deleteSelectedEl();
    }
  }

  onMount(() => {
    document.body.classList.add('studio-body');
    window.addEventListener('keydown', handleKeydown);
  });

  onDestroy(() => {
    if (typeof document !== 'undefined') {
      document.body.classList.remove('studio-body');
      window.removeEventListener('keydown', handleKeydown);
    }
  });
</script>

{#if project && activePage}
  {@const dimsW = activePage.orientation === 'landscape' ? A4_LONG : A4_SHORT}
  {@const dimsH = activePage.orientation === 'landscape' ? A4_SHORT : A4_LONG}
  {@const mmLabel = activePage.orientation === 'landscape' ? '297×210MM' : '210×297MM'}

  <div class="studio-shell">
    <!-- MASTHEAD -->
    <header class="masthead">
      <div class="masthead-brand">
        <div class="brand-mark-wrap">
          <span class="brand-mark-ghost" aria-hidden="true">PRINTABLE STUDIO</span>
          <span class="brand-mark">PRINTABLE STUDIO</span>
        </div>
        <span class="edition-badge">{saveStatus}</span>
      </div>

      <div class="project-bar">
        <select
          class="project-select"
          value={project.id}
          onchange={(e) => selectProject(e.currentTarget.value)}
          aria-label="Pilih Proyek"
        >
          {#each projectsList as p}
            <option value={p.id}>{p.title} ({p.page_count}p)</option>
          {/each}
        </select>
        <button class="btn-mono" type="button" onclick={createNewProject}>+ New</button>
        <input
          class="doc-title-input"
          type="text"
          bind:value={project.title}
          oninput={scheduleSave}
          aria-label="Judul Dokumen"
        />
      </div>

      <div class="masthead-actions">
        <button class="btn-mono" type="button" onclick={() => (leftTab = 'ai')}>AI Brief</button>
        <div class="zoom-group">
          <button class="btn-mono" type="button" onclick={() => (zoom = Math.max(0.3, +(zoom - 0.1).toFixed(2)))}>−</button>
          <span class="zoom-readout">{Math.round(zoom * 100)}%</span>
          <button class="btn-mono" type="button" onclick={() => (zoom = Math.min(1.2, +(zoom + 0.1).toFixed(2)))}>+</button>
          <button
            class="btn-mono"
            type="button"
            onclick={() => {
              const w = (canvasStageEl?.clientWidth || 720) - 80;
              zoom = Math.max(0.35, Math.min(0.95, +(w / dimsW).toFixed(2)));
            }}
          >
            Fit
          </button>
        </div>
        <button class="btn-accent" type="button" onclick={handleExportPdf}>Export 1 PDF →</button>
      </div>
    </header>

    <!-- 3-PANEL STUDIO -->
    <div class="workspace">
      <!-- LEFT PANEL -->
      <aside class="panel-left">
        <div class="panel-tabs">
          <button class="tab-btn" class:is-active={leftTab === 'three'} type="button" onclick={() => (leftTab = 'three')}>3D Studio</button>
          <button class="tab-btn" class:is-active={leftTab === 'blocks'} type="button" onclick={() => (leftTab = 'blocks')}>Blocks</button>
          <button class="tab-btn" class:is-active={leftTab === 'ai'} type="button" onclick={() => (leftTab = 'ai')}>AI Brief</button>
        </div>

        <div class="panel-scroll">
          {#if leftTab === 'three'}
            <ThreeStudio
              onStamp={(url, cfg) => handleStampThree(url, cfg)}
              onDragStartPayload={(payload) => (dragPayload = payload)}
            />
          {:else if leftTab === 'blocks'}
            <div class="section-block">
              <div class="section-heading"><h2>Editorial Text Blocks</h2></div>
              <p class="helper-note">Untuk halaman mode <strong>Freeform</strong>. Klik atau <strong>Drag &amp; Drop</strong> ke kanvas A4.</p>
              <div style="display: flex; flex-direction: column; gap: 8px;">
                {#each [
                  ['slab', 'SLAB HEADLINE', 'Big Shoulders Display · Off-Register Ghost'],
                  ['title', 'Section Heading', 'Big Shoulders 700 · Uppercase'],
                  ['body', 'Editorial Paragraph', 'Fraunces Serif · Body Text'],
                  ['mono', 'MONO LABEL', 'Spline Sans Mono · Edition Tag'],
                  ['checklist', 'Planner Checklist', 'Mono Task List · Printable'],
                ] as [kind, label, meta]}
                  <button
                    class="block-card"
                    type="button"
                    draggable="true"
                    onclick={() => addFreeformBlock(kind)}
                    ondragstart={(e) => {
                      dragPayload = { kind: 'block', blockType: kind };
                      e.dataTransfer.setData('text/plain', kind);
                    }}
                  >
                    <span class="block-card-title">{label}</span>
                    <span class="block-card-meta">{meta}</span>
                  </button>
                {/each}
              </div>
            </div>
          {:else}
            <div class="section-block">
              <div class="section-heading">
                <h2>AI Brief (Grid-First)</h2>
                <span class="mono-label">WORKBOOK</span>
              </div>
              <p class="helper-note">AI menghasilkan halaman bertipe <strong>Grid</strong> (Portrait 8 rows × 1–2 col, Landscape 6 rows × 1–3 col) agar deterministik dan rapi.</p>

              <div class="field-group">
                <label class="mono-label" for="ai-topic">Topik Produk Digital</label>
                <textarea id="ai-topic" class="field-textarea" bind:value={aiTopic}></textarea>
              </div>
              <div class="field-group">
                <label class="mono-label" for="ai-type">Jenis Produk</label>
                <select id="ai-type" class="field-select" bind:value={aiType}>
                  <option value="workbook">Workbook Latihan</option>
                  <option value="planner">Weekly Planner</option>
                  <option value="zine">Editorial Zine</option>
                </select>
              </div>
              <div class="grid-2">
                <div class="field-group">
                  <label class="mono-label" for="ai-pages">Halaman</label>
                  <select id="ai-pages" class="field-select" bind:value={aiPages}>
                    <option value={2}>2 Hal</option>
                    <option value={3}>3 Hal</option>
                    <option value={4}>4 Hal</option>
                    <option value={6}>6 Hal</option>
                  </select>
                </div>
                <div class="field-group">
                  <label class="mono-label" for="ai-orient">Orientasi</label>
                  <select id="ai-orient" class="field-select" bind:value={aiOrient}>
                    <option value="mixed">Campur (P+L)</option>
                    <option value="portrait">Portrait</option>
                    <option value="landscape">Landscape</option>
                  </select>
                </div>
              </div>
              <button class="btn-accent" type="button" style="width: 100%;" disabled={isBusyAi} onclick={runAiBrief}>
                {isBusyAi ? 'Generating...' : 'Generate Halaman Grid →'}
              </button>
            </div>
          {/if}
        </div>
      </aside>

      <!-- CENTER A4 STAGE -->
      <main class="canvas-stage" bind:this={canvasStageEl}>
        <div class="stage-hud">
          <span>
            PAGE {activePageIndex + 1}/{project.pages.length} · A4 {activePage.orientation.toUpperCase()} ({mmLabel}) · MODE: {activePage.data.layout_mode.toUpperCase()}
          </span>
          <span>
            {activePage.data.layout_mode === 'grid'
              ? 'KLIK CELL UNTUK EDIT BORDER / RADIUS / KONTEN'
              : 'DBL-CLICK TEKS UNTUK EDIT · DRAG UNTUK GESER'}
          </span>
        </div>

        <div class="a4-zoom-shell" style="width: {dimsW * zoom}px; height: {dimsH * zoom}px;">
          <div
            bind:this={a4SheetEl}
            class="a4-sheet {activePage.orientation === 'landscape' ? 'is-landscape' : 'is-portrait'}"
            style="background-color: {activePage.background_color}; transform: scale({zoom});"
            ondragover={(e) => e.preventDefault()}
            ondrop={handleDropOnSheet}
            onpointerdown={(e) => {
              if (e.target === a4SheetEl || e.target.classList.contains('a4-elements-layer')) {
                selectedElId = null;
                selectedCellId = null;
              }
            }}
          >
            {#if activePage.data.layout_mode === 'grid'}
              <div class="grid-canvas {activePage.orientation === 'landscape' ? 'is-landscape' : 'is-portrait'}">
                {#each activePage.data.grid.rows as row}
                  <div class="grid-row cols-{row.cols}">
                    {#each row.cells as cell (cell.id)}
                      <div
                        class="grid-cell border-{cell.borderWidth} radius-{cell.borderRadius}"
                        class:is-selected={selectedCellId === cell.id}
                        role="button"
                        tabindex="0"
                        onclick={() => (selectedCellId = cell.id)}
                        onkeydown={(e) => e.key === 'Enter' && (selectedCellId = cell.id)}
                      >
                        <div class="grid-cell-head">
                          <span class="grid-cell-title">{cell.title}</span>
                          <span class="grid-cell-badge">G{cell.order}</span>
                        </div>
                        <div class="grid-cell-body">
                          <div class="grid-cell-text">{cell.content}</div>
                          {#if cell.imageSrc}
                            <img class="grid-cell-img" src={cell.imageSrc} alt="" />
                          {/if}
                        </div>
                      </div>
                    {/each}
                  </div>
                {/each}
              </div>
            {:else}
              <div class="a4-elements-layer">
                {#each activePage.data.elements as el (el.id)}
                  <div
                    class="canvas-el"
                    class:is-selected={selectedElId === el.id}
                    style="left: {el.x}px; top: {el.y}px; width: {el.width}px; {el.rotation ? `transform: rotate(${el.rotation}deg);` : ''}"
                    onpointerdown={(e) => startDragEl(e, el)}
                    ondblclick={(e) => {
                      if (el.type === 'text') {
                        e.stopPropagation();
                        editingElId = el.id;
                      }
                    }}
                  >
                    {#if el.type === 'text'}
                      <div
                        class="el-text-wrap"
                        style="font-family: {FONT_CSS[el.font] || FONT_CSS.body}; font-size: {el.fontSize}px; font-weight: {el.font === 'display' ? 800 : el.font === 'mono' ? 600 : 400}; line-height: {el.font === 'display' ? 1.0 : el.font === 'mono' ? 1.45 : 1.5}; text-transform: {el.uppercase ? 'uppercase' : 'none'};"
                      >
                        {#if el.ghost}
                          <div class="el-text-ghost" aria-hidden="true">{el.text}</div>
                        {/if}
                        {#if editingElId === el.id}
                          <textarea
                            class="field-textarea"
                            style="font-family: inherit; font-size: inherit; color: {el.color};"
                            bind:value={el.text}
                            onblur={() => {
                              editingElId = null;
                              scheduleSave();
                            }}
                          ></textarea>
                        {:else}
                          <div class="el-text-main" style="color: {el.color};">{el.text}</div>
                        {/if}
                      </div>
                    {:else}
                      <img class="el-graphic-img" src={el.src} alt="3D Asset" />
                    {/if}

                    <div
                      class="el-resize-handle"
                      onpointerdown={(e) => startResizeEl(e, el)}
                    ></div>
                  </div>
                {/each}
              </div>
            {/if}

            <div class="a4-frame-layer frame-{activePage.frame_template_id}"></div>
          </div>
        </div>
      </main>

      <!-- RIGHT INSPECTOR -->
      <aside class="panel-right">
        <div class="panel-right-header">Inspector · Page &amp; Style</div>
        <div class="panel-scroll">
          <!-- Layout Mode -->
          <section class="section-block">
            <div class="section-heading"><h2>Canvas Layout Mode</h2></div>
            <div class="grid-2">
              <button
                class="btn-mono"
                class:is-active={activePage.data.layout_mode === 'freeform'}
                type="button"
                onclick={() => setLayoutMode('freeform')}
              >
                Freeform
              </button>
              <button
                class="btn-mono"
                class:is-active={activePage.data.layout_mode === 'grid'}
                type="button"
                onclick={() => setLayoutMode('grid')}
              >
                Grid (AI)
              </button>
            </div>
          </section>

          <!-- Orientation -->
          <section class="section-block">
            <div class="section-heading">
              <h2>Orientasi A4</h2>
              <span class="mono-label">{mmLabel}</span>
            </div>
            <div class="grid-2">
              <button
                class="btn-mono"
                class:is-active={activePage.orientation === 'portrait'}
                type="button"
                onclick={() => setOrientation('portrait')}
              >
                Portrait
              </button>
              <button
                class="btn-mono"
                class:is-active={activePage.orientation === 'landscape'}
                type="button"
                onclick={() => setOrientation('landscape')}
              >
                Landscape
              </button>
            </div>
          </section>

          <!-- CSS Frame -->
          <section class="section-block">
            <div class="section-heading">
              <h2>CSS Frame Template</h2>
              <span class="mono-label">CSS-ONLY</span>
            </div>
            <div class="frame-grid">
              {#each data.frames as frm}
                <button
                  class="frame-preset-btn"
                  class:is-active={activePage.frame_template_id === frm.slug}
                  type="button"
                  onclick={() => {
                    activePage.frame_template_id = frm.slug;
                    scheduleSave();
                  }}
                >
                  <span class="frame-mini-preview" data-frame={frm.slug}></span>
                  <span class="frame-preset-name">{frm.name}</span>
                </button>
              {/each}
            </div>
          </section>

          <!-- Page Background Color -->
          <section class="section-block">
            <div class="section-heading"><h2>Page Background Color</h2></div>
            <div class="swatch-grid">
              {#each [
                'oklch(94% 0.012 85)',
                'oklch(90% 0.016 80)',
                'oklch(85% 0.022 78)',
                'oklch(93% 0.028 195)',
                'oklch(93% 0.032 35)',
                'oklch(24% 0.018 65)',
              ] as bg}
                <button
                  class="swatch-btn"
                  class:is-active={activePage.background_color === bg}
                  style="background: {bg};"
                  type="button"
                  onclick={() => {
                    activePage.background_color = bg;
                    scheduleSave();
                  }}
                ></button>
              {/each}
            </div>
            <div class="color-picker-row">
              <input
                class="color-picker-input"
                type="color"
                value="#efeae0"
                oninput={(e) => {
                  activePage.background_color = e.currentTarget.value;
                  scheduleSave();
                }}
              />
              <input
                class="field-input"
                type="text"
                bind:value={activePage.background_color}
                onchange={scheduleSave}
              />
            </div>
            <button class="btn-mono" type="button" style="width: 100%; margin-top: 8px;" onclick={applyFrameAndBgToAll}>
              Apply Frame &amp; Bg to All
            </button>
          </section>

          <!-- Contextual Inspector: GRID vs FREEFORM -->
          {#if activePage.data.layout_mode === 'grid'}
            <section class="section-block">
              <div class="section-heading">
                <h2>Grid Cell Terpilih</h2>
                <span class="mono-label">{selectedCell ? `G${selectedCell.order}` : 'NONE'}</span>
              </div>

              {#if selectedCell}
                <div class="field-group">
                  <label class="mono-label" for="cell-title">Judul Cell</label>
                  <input id="cell-title" class="field-input" type="text" bind:value={selectedCell.title} oninput={scheduleSave} />
                </div>
                <div class="field-group">
                  <label class="mono-label" for="cell-content">Isi Konten</label>
                  <textarea id="cell-content" class="field-textarea" bind:value={selectedCell.content} oninput={scheduleSave}></textarea>
                </div>
                <div class="field-group">
                  <span class="mono-label">Border Container</span>
                  <div class="grid-3">
                    {#each [[0, '0 (None)'], [1, '1px'], [2, 'Tebal']] as [bw, lbl]}
                      <button
                        class="btn-mono"
                        class:is-active={selectedCell.borderWidth === bw}
                        type="button"
                        onclick={() => {
                          selectedCell.borderWidth = bw;
                          scheduleSave();
                        }}
                      >
                        {lbl}
                      </button>
                    {/each}
                  </div>
                </div>
                <div class="field-group">
                  <span class="mono-label">Corner Radius</span>
                  <div class="grid-2">
                    <button
                      class="btn-mono"
                      class:is-active={selectedCell.borderRadius === 'square'}
                      type="button"
                      onclick={() => {
                        selectedCell.borderRadius = 'square';
                        scheduleSave();
                      }}
                    >
                      Square
                    </button>
                    <button
                      class="btn-mono"
                      class:is-active={selectedCell.borderRadius === 'rounded'}
                      type="button"
                      onclick={() => {
                        selectedCell.borderRadius = 'rounded';
                        scheduleSave();
                      }}
                    >
                      Rounded
                    </button>
                  </div>
                </div>
                {#if selectedCell.imageSrc}
                  <button
                    class="btn-mono"
                    type="button"
                    style="width: 100%; color: var(--color-accent-deep);"
                    onclick={() => {
                      selectedCell.imageSrc = null;
                      scheduleSave();
                    }}
                  >
                    Hapus Gambar 3D di Cell Ini
                  </button>
                {/if}
              {:else}
                <p class="helper-note">Klik salah satu kotak Grid di kanvas untuk mengatur isi, ketebalan border (0/1/2), dan sudut (square/rounded).</p>
              {/if}

              <div class="section-heading" style="margin-top: 12px;">
                <h2>Kolom Per Baris ({activePage.orientation === 'landscape' ? '6 Rows' : '8 Rows'})</h2>
              </div>
              <div class="row-config-list">
                {#each activePage.data.grid.rows as row}
                  <div class="row-config-item">
                    <span class="mono-label">Row {row.rowIndex + 1}</span>
                    <div style="display: flex; gap: 4px;">
                      {#each getAllowedCols(activePage.orientation) as colCount}
                        <button
                          class="chip-btn"
                          class:is-active={row.cols === colCount}
                          type="button"
                          onclick={() => setRowCols(row.rowIndex, colCount)}
                        >
                          {colCount} Col
                        </button>
                      {/each}
                    </div>
                  </div>
                {/each}
              </div>
            </section>
          {:else}
            <section class="section-block">
              <div class="section-heading">
                <h2>Elemen Freeform</h2>
                <span class="mono-label">{selectedEl ? selectedEl.type.toUpperCase() : 'NONE'}</span>
              </div>

              {#if selectedEl}
                {#if selectedEl.type === 'text'}
                  <div class="field-group">
                    <label class="mono-label" for="el-font">Font</label>
                    <select id="el-font" class="field-select" bind:value={selectedEl.font} onchange={scheduleSave}>
                      <option value="display">Big Shoulders Display</option>
                      <option value="body">Fraunces Editorial</option>
                      <option value="mono">Spline Sans Mono</option>
                    </select>
                  </div>
                  <div class="grid-2">
                    <div class="field-group">
                      <label class="mono-label" for="el-sz">Size (px)</label>
                      <input id="el-sz" class="field-input" type="number" min="10" max="180" bind:value={selectedEl.fontSize} oninput={scheduleSave} />
                    </div>
                    <div class="field-group">
                      <label class="mono-label" for="el-col">Tinta</label>
                      <input id="el-col" class="color-picker-input" style="width: 100%; height: 31px;" type="color" bind:value={selectedEl.color} oninput={scheduleSave} />
                    </div>
                  </div>
                  <div class="grid-2" style="margin-bottom: 6px;">
                    <button class="btn-mono" class:is-active={selectedEl.ghost} type="button" onclick={() => { selectedEl.ghost = !selectedEl.ghost; scheduleSave(); }}>Riso Ghost</button>
                    <button class="btn-mono" class:is-active={selectedEl.uppercase} type="button" onclick={() => { selectedEl.uppercase = !selectedEl.uppercase; scheduleSave(); }}>Uppercase</button>
                  </div>
                {:else}
                  <div class="grid-2">
                    <div class="field-group">
                      <label class="mono-label" for="el-w">Lebar (px)</label>
                      <input id="el-w" class="field-input" type="number" min="40" max="1000" bind:value={selectedEl.width} oninput={scheduleSave} />
                    </div>
                    <div class="field-group">
                      <label class="mono-label" for="el-rot">Rotasi (°)</label>
                      <input id="el-rot" class="field-input" type="number" min="-180" max="180" bind:value={selectedEl.rotation} oninput={scheduleSave} />
                    </div>
                  </div>
                {/if}
                <div class="grid-2" style="margin-top: 6px;">
                  <button class="btn-mono" type="button" onclick={() => moveElLayer('front')}>Bring Front</button>
                  <button class="btn-mono" type="button" onclick={() => moveElLayer('back')}>Send Back</button>
                  <button class="btn-mono" type="button" onclick={duplicateSelectedEl}>Duplicate</button>
                  <button class="btn-mono" type="button" style="color: var(--color-accent-deep);" onclick={deleteSelectedEl}>Delete</button>
                </div>
              {:else}
                <p class="helper-note">Klik elemen di kanvas A4 untuk mengubah propertinya.</p>
              {/if}
            </section>
          {/if}
        </div>
      </aside>
    </div>

    <!-- BOTTOM PAGE STRIP -->
    <footer class="page-strip-bar">
      <div class="page-cards-list">
        {#each project.pages as pg, idx}
          <button
            type="button"
            class="page-chip"
            class:is-active={idx === activePageIndex}
            onclick={() => {
              activePageIndex = idx;
              selectedElId = null;
              selectedCellId = null;
            }}
          >
            <span
              class="page-chip-thumb {pg.orientation === 'landscape' ? 'is-landscape' : 'is-portrait'}"
              style="background: {pg.background_color};"
            ></span>
            <span class="page-chip-label">
              P{idx + 1} · {pg.orientation === 'landscape' ? 'L' : 'P'} · {pg.data.layout_mode === 'grid' ? 'GRID' : 'FREE'}
            </span>
          </button>
        {/each}
      </div>

      <div class="page-strip-actions">
        <button class="btn-mono" type="button" onclick={() => addPage('portrait', 'grid')}>+ Portrait Grid</button>
        <button class="btn-mono" type="button" onclick={() => addPage('landscape', 'grid')}>+ Landscape Grid</button>
        <button class="btn-mono" type="button" onclick={() => addPage('portrait', 'freeform')}>+ Freeform</button>
        <button class="btn-mono" type="button" onclick={duplicateActivePage}>Dup</button>
        <button class="btn-mono" type="button" onclick={() => moveActivePage(-1)}>◀</button>
        <button class="btn-mono" type="button" onclick={() => moveActivePage(1)}>▶</button>
        <button class="btn-mono" type="button" style="color: var(--color-accent-deep);" onclick={deleteActivePage}>Del</button>
      </div>
    </footer>
  </div>
{/if}

{#if toastMsg}
  <div class="studio-toast" role="status">{toastMsg}</div>
{/if}
