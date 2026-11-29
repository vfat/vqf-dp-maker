import { initThreeStudio } from './three-studio.js';

const STORAGE_KEY = 'vqf_dp_maker_mockup_v1';
const A4_SHORT = 794;
const A4_LONG = 1123;

const FRAME_LABELS = {
  none: 'None',
  'riso-double': 'Riso Double Rule',
  'crop-marks': 'Corner Crop Marks',
  'hairline-editorial': 'Hairline Editorial',
  'poster-slab': 'Poster Slab Border',
  'broadsheet-columns': 'Broadsheet Columns',
};

const FONT_CSS = {
  display: "var(--font-display)",
  body: "var(--font-body)",
  mono: "var(--font-mono)",
};

let uidSeq = 1;
const nextId = (prefix) => `${prefix}_${Date.now().toString(36)}_${uidSeq++}`;

function createDefaultPages() {
  return [
    {
      id: nextId('page'),
      orientation: 'portrait',
      frame: 'poster-slab',
      backgroundColor: 'oklch(94% 0.012 85)',
      elements: [
        {
          id: nextId('el'),
          type: 'text',
          x: 78,
          y: 78,
          width: 480,
          text: 'ED.01 // PRINTABLE STUDIO BROADSHEET',
          font: 'mono',
          fontSize: 13,
          color: '#a33524',
          uppercase: true,
          ghost: false,
        },
        {
          id: nextId('el'),
          type: 'text',
          x: 74,
          y: 120,
          width: 630,
          text: 'MAKE DIGITAL\nPRINTABLES.',
          font: 'display',
          fontSize: 108,
          color: '#2b251f',
          uppercase: true,
          ghost: true,
        },
        {
          id: nextId('el'),
          type: 'text',
          x: 80,
          y: 380,
          width: 440,
          text: 'Draft awal produk digital multi-halaman A4 dengan kontrol frame CSS, palet kertas hangat OKLCH, dan aset grafis 3D Three.js yang bisa langsung dicetak ke 1 PDF.',
          font: 'body',
          fontSize: 20,
          color: '#3f3831',
          uppercase: false,
          ghost: false,
        },
        {
          id: nextId('el'),
          type: 'text',
          x: 80,
          y: 960,
          width: 620,
          text: 'A4 PORTRAIT · 210×297MM · RISO VERMILION + MINERAL TEAL PASS',
          font: 'mono',
          fontSize: 12,
          color: '#5a5047',
          uppercase: true,
          ghost: false,
        },
      ],
    },
    {
      id: nextId('page'),
      orientation: 'landscape',
      frame: 'riso-double',
      backgroundColor: 'oklch(90% 0.016 80)',
      elements: [
        {
          id: nextId('el'),
          type: 'text',
          x: 82,
          y: 76,
          width: 560,
          text: 'PAGE 02 // LANDSCAPE WORKSHEET',
          font: 'mono',
          fontSize: 13,
          color: '#a33524',
          uppercase: true,
          ghost: false,
        },
        {
          id: nextId('el'),
          type: 'text',
          x: 80,
          y: 112,
          width: 920,
          text: 'WEEKLY MAKER SPRINT PLANNER',
          font: 'display',
          fontSize: 72,
          color: '#2b251f',
          uppercase: true,
          ghost: true,
        },
        {
          id: nextId('el'),
          type: 'text',
          x: 82,
          y: 230,
          width: 460,
          text: '[ ] Finalisasi desain frame CSS & palet OKLCH\n[ ] Stamp objek 3D Three.js ke halaman\n[ ] Tambah halaman Portrait / Landscape\n[ ] Uji Export 1 PDF multi-halaman',
          font: 'mono',
          fontSize: 16,
          color: '#2b251f',
          uppercase: false,
          ghost: false,
        },
        {
          id: nextId('el'),
          type: 'text',
          x: 610,
          y: 230,
          width: 410,
          text: 'CATATAN CREATOR:\nHalaman ini memakai orientasi Landscape (297×210mm) dalam 1 dokumen yang sama dengan Page 1 Portrait. Klik kanan atau panel inspector untuk mengubah frame & warna latar.',
          font: 'body',
          fontSize: 18,
          color: '#3f3831',
          uppercase: false,
          ghost: false,
        },
      ],
    },
  ];
}

function loadInitialState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.pages) && parsed.pages.length > 0) {
        return {
          title: parsed.title || 'Printable Studio Project',
          pages: parsed.pages,
          activePageIndex: Math.min(parsed.activePageIndex || 0, parsed.pages.length - 1),
          selectedElId: null,
          zoom: parsed.zoom || 0.62,
        };
      }
    }
  } catch (_e) {
    // ignore corrupted local storage
  }
  return {
    title: 'Zine & Planner Riso Edition',
    pages: createDefaultPages(),
    activePageIndex: 0,
    selectedElId: null,
    zoom: 0.62,
  };
}

const state = loadInitialState();
let threeStudio = null;
let dragPayload = null;
let toastTimer = null;

// DOM References
const els = {
  docTitleInput: document.getElementById('doc-title-input'),
  zoomReadout: document.getElementById('zoom-readout'),
  a4ZoomShell: document.getElementById('a4-zoom-shell'),
  a4Sheet: document.getElementById('a4-sheet'),
  a4ElementsLayer: document.getElementById('a4-elements-layer'),
  a4FrameLayer: document.getElementById('a4-frame-layer'),
  canvasStage: document.getElementById('canvas-stage'),
  hudPageInfo: document.getElementById('hud-page-info'),
  inspMmLabel: document.getElementById('insp-mm-label'),
  btnOrientPortrait: document.getElementById('btn-orient-portrait'),
  btnOrientLandscape: document.getElementById('btn-orient-landscape'),
  framePresetGrid: document.getElementById('frame-preset-grid'),
  bgSwatchGrid: document.getElementById('bg-swatch-grid'),
  bgColorPicker: document.getElementById('bg-color-picker'),
  bgColorText: document.getElementById('bg-color-text'),
  pageCardsList: document.getElementById('page-cards-list'),
  printStage: document.getElementById('print-stage'),
  toast: document.getElementById('studio-toast'),
  // Element inspector
  elTypeBadge: document.getElementById('el-type-badge'),
  elNoneMsg: document.getElementById('el-none-msg'),
  elControls: document.getElementById('el-controls'),
  elTextControls: document.getElementById('el-text-controls'),
  elGraphicControls: document.getElementById('el-graphic-controls'),
  elFontSelect: document.getElementById('el-font-select'),
  elFontSizeInput: document.getElementById('el-fontsize-input'),
  elColorInput: document.getElementById('el-color-input'),
  btnElGhost: document.getElementById('btn-el-ghost'),
  btnElUpper: document.getElementById('btn-el-upper'),
  elWidthInput: document.getElementById('el-width-input'),
  elRotateInput: document.getElementById('el-rotate-input'),
};

function showToast(msg) {
  els.toast.textContent = msg;
  els.toast.classList.add('is-visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    els.toast.classList.remove('is-visible');
  }, 2200);
}

function saveState() {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        title: state.title,
        pages: state.pages,
        activePageIndex: state.activePageIndex,
        zoom: state.zoom,
      })
    );
  } catch (_e) {
    // ignore quota exceeded
  }
}

function activePage() {
  return state.pages[state.activePageIndex];
}

function selectedElement() {
  const page = activePage();
  if (!page || !state.selectedElId) return null;
  return page.elements.find((el) => el.id === state.selectedElId) || null;
}

function getPageDims(page) {
  return page.orientation === 'landscape'
    ? { w: A4_LONG, h: A4_SHORT, mm: '297×210MM' }
    : { w: A4_SHORT, h: A4_LONG, mm: '210×297MM' };
}

function switchLeftTab(tabName) {
  document.querySelectorAll('.tab-btn').forEach((btn) => {
    btn.classList.toggle('is-active', btn.dataset.tab === tabName);
  });
  document.querySelectorAll('.tab-pane').forEach((pane) => {
    pane.hidden = pane.dataset.pane !== tabName;
  });
}

// ==========================================================================
// Rendering
// ==========================================================================

function renderAll() {
  els.docTitleInput.value = state.title;
  renderCanvas();
  renderInspector();
  renderPageStrip();
  saveState();
}

function renderCanvas() {
  const page = activePage();
  const dims = getPageDims(page);

  // Zoom shell sizing so scroll area fits scaled sheet accurately
  els.zoomReadout.textContent = `${Math.round(state.zoom * 100)}%`;
  els.a4ZoomShell.style.width = `${dims.w * state.zoom}px`;
  els.a4ZoomShell.style.height = `${dims.h * state.zoom}px`;
  els.a4Sheet.style.transform = `scale(${state.zoom})`;
  els.a4Sheet.style.transformOrigin = 'top left';

  els.a4Sheet.classList.toggle('is-portrait', page.orientation === 'portrait');
  els.a4Sheet.classList.toggle('is-landscape', page.orientation === 'landscape');
  els.a4Sheet.style.backgroundColor = page.backgroundColor;

  els.a4FrameLayer.className = `a4-frame-layer frame-${page.frame}`;
  els.a4FrameLayer.style.backgroundColor = 'transparent';

  els.hudPageInfo.textContent = `PAGE ${state.activePageIndex + 1} OF ${state.pages.length} · A4 ${page.orientation.toUpperCase()} (${dims.mm}) · FRAME: ${(FRAME_LABELS[page.frame] || page.frame).toUpperCase()}`;

  els.a4ElementsLayer.innerHTML = '';
  for (const el of page.elements) {
    els.a4ElementsLayer.appendChild(createCanvasElementDom(el));
  }
}

function createCanvasElementDom(el) {
  const wrapper = document.createElement('div');
  wrapper.className = 'canvas-el';
  if (el.id === state.selectedElId) wrapper.classList.add('is-selected');
  wrapper.dataset.elId = el.id;
  wrapper.style.left = `${el.x}px`;
  wrapper.style.top = `${el.y}px`;
  wrapper.style.width = `${el.width}px`;
  if (el.rotation) {
    wrapper.style.transform = `rotate(${el.rotation}deg)`;
  }

  if (el.type === 'text') {
    const textWrap = document.createElement('div');
    textWrap.className = 'el-text-wrap';
    textWrap.style.fontFamily = FONT_CSS[el.font] || FONT_CSS.body;
    textWrap.style.fontSize = `${el.fontSize}px`;
    textWrap.style.fontWeight = el.font === 'display' ? '800' : el.font === 'mono' ? '600' : '400';
    textWrap.style.lineHeight = el.font === 'display' ? '1.0' : el.font === 'mono' ? '1.45' : '1.5';
    textWrap.style.textTransform = el.uppercase ? 'uppercase' : 'none';

    if (el.ghost) {
      const ghost = document.createElement('div');
      ghost.className = 'el-text-ghost';
      ghost.setAttribute('aria-hidden', 'true');
      ghost.textContent = el.text;
      textWrap.appendChild(ghost);
    }

    const main = document.createElement('div');
    main.className = 'el-text-main';
    main.style.color = el.color;
    main.textContent = el.text;
    textWrap.appendChild(main);
    wrapper.appendChild(textWrap);

    // Double-click to inline edit
    wrapper.addEventListener('dblclick', (e) => {
      e.stopPropagation();
      wrapper.classList.add('is-editing');
      main.contentEditable = 'true';
      main.focus();
      const finishEdit = () => {
        main.contentEditable = 'false';
        wrapper.classList.remove('is-editing');
        el.text = main.innerText;
        renderCanvas();
        saveState();
      };
      main.addEventListener('blur', finishEdit, { once: true });
    });
  } else if (el.type === 'graphic') {
    const img = document.createElement('img');
    img.className = 'el-graphic-img';
    img.src = el.src;
    img.alt = el.label || '3D Graphic Asset';
    wrapper.appendChild(img);
  }

  // Resize handle
  const handle = document.createElement('div');
  handle.className = 'el-resize-handle';
  handle.title = 'Tarik untuk ubah ukuran';
  wrapper.appendChild(handle);

  attachElementPointerHandlers(wrapper, handle, el);
  return wrapper;
}

function attachElementPointerHandlers(wrapper, handle, el) {
  wrapper.addEventListener('pointerdown', (e) => {
    if (wrapper.classList.contains('is-editing')) return;
    if (e.target === handle) return;
    e.stopPropagation();

    state.selectedElId = el.id;
    renderInspector();
    document.querySelectorAll('.canvas-el').forEach((n) => {
      n.classList.toggle('is-selected', n.dataset.elId === el.id);
    });

    const startX = e.clientX;
    const startY = e.clientY;
    const origX = el.x;
    const origY = el.y;

    const onMove = (ev) => {
      const dx = (ev.clientX - startX) / state.zoom;
      const dy = (ev.clientY - startY) / state.zoom;
      el.x = Math.round(origX + dx);
      el.y = Math.round(origY + dy);
      wrapper.style.left = `${el.x}px`;
      wrapper.style.top = `${el.y}px`;
    };

    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      saveState();
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  });

  handle.addEventListener('pointerdown', (e) => {
    e.stopPropagation();
    const startX = e.clientX;
    const origW = el.width;
    const origFs = el.fontSize || 24;

    const onMove = (ev) => {
      const dx = (ev.clientX - startX) / state.zoom;
      const newW = Math.max(60, Math.round(origW + dx));
      el.width = newW;
      wrapper.style.width = `${newW}px`;
      if (el.type === 'text' && el.font === 'display') {
        const scaleRatio = newW / origW;
        el.fontSize = Math.max(14, Math.min(180, Math.round(origFs * scaleRatio)));
        const textWrap = wrapper.querySelector('.el-text-wrap');
        if (textWrap) textWrap.style.fontSize = `${el.fontSize}px`;
      }
      if (el.type === 'graphic') {
        els.elWidthInput.value = el.width;
      } else {
        els.elFontSizeInput.value = el.fontSize;
      }
    };

    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      saveState();
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  });
}

function renderInspector() {
  const page = activePage();
  const dims = getPageDims(page);

  els.inspMmLabel.textContent = dims.mm;
  els.btnOrientPortrait.classList.toggle('is-active', page.orientation === 'portrait');
  els.btnOrientLandscape.classList.toggle('is-active', page.orientation === 'landscape');

  els.framePresetGrid.querySelectorAll('.frame-preset-btn').forEach((btn) => {
    btn.classList.toggle('is-active', btn.dataset.frame === page.frame);
  });

  els.bgSwatchGrid.querySelectorAll('.swatch-btn').forEach((btn) => {
    btn.classList.toggle('is-active', btn.dataset.bg === page.backgroundColor);
  });
  els.bgColorText.value = page.backgroundColor;
  if (/^#[0-9a-fA-F]{6}$/.test(page.backgroundColor)) {
    els.bgColorPicker.value = page.backgroundColor;
  }

  const el = selectedElement();
  if (!el) {
    els.elTypeBadge.textContent = 'NONE';
    els.elNoneMsg.hidden = false;
    els.elControls.hidden = true;
    return;
  }

  els.elNoneMsg.hidden = true;
  els.elControls.hidden = false;
  els.elTypeBadge.textContent = el.type.toUpperCase();

  if (el.type === 'text') {
    els.elTextControls.hidden = false;
    els.elGraphicControls.hidden = true;
    els.elFontSelect.value = el.font;
    els.elFontSizeInput.value = el.fontSize;
    els.elColorInput.value = el.color.startsWith('#') ? el.color : '#2b251f';
    els.btnElGhost.classList.toggle('is-active', Boolean(el.ghost));
    els.btnElUpper.classList.toggle('is-active', Boolean(el.uppercase));
  } else {
    els.elTextControls.hidden = true;
    els.elGraphicControls.hidden = false;
    els.elWidthInput.value = el.width;
    els.elRotateInput.value = el.rotation || 0;
  }
}

function renderPageStrip() {
  els.pageCardsList.innerHTML = '';
  state.pages.forEach((page, idx) => {
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.className = 'page-chip';
    if (idx === state.activePageIndex) chip.classList.add('is-active');

    const thumb = document.createElement('span');
    thumb.className = `page-chip-thumb ${page.orientation === 'landscape' ? 'is-landscape' : 'is-portrait'}`;
    thumb.style.background = page.backgroundColor;

    const label = document.createElement('span');
    label.className = 'page-chip-label';
    label.textContent = `P${idx + 1} · ${page.orientation === 'landscape' ? 'L' : 'P'}`;

    chip.appendChild(thumb);
    chip.appendChild(label);
    chip.addEventListener('click', () => {
      state.activePageIndex = idx;
      state.selectedElId = null;
      renderAll();
    });
    els.pageCardsList.appendChild(chip);
  });
}

// ==========================================================================
// Element Creation Helpers
// ==========================================================================

function createBlockElement(kind, x = 90, y = 140) {
  switch (kind) {
    case 'slab':
      return {
        id: nextId('el'),
        type: 'text',
        x,
        y,
        width: 560,
        text: 'SLAB HEADLINE',
        font: 'display',
        fontSize: 88,
        color: '#2b251f',
        uppercase: true,
        ghost: true,
      };
    case 'title':
      return {
        id: nextId('el'),
        type: 'text',
        x,
        y,
        width: 480,
        text: 'SECTION HEADING TITLE',
        font: 'display',
        fontSize: 46,
        color: '#2b251f',
        uppercase: true,
        ghost: false,
      };
    case 'mono':
      return {
        id: nextId('el'),
        type: 'text',
        x,
        y,
        width: 420,
        text: 'EDITION // NOTE · 210×297MM',
        font: 'mono',
        fontSize: 14,
        color: '#a33524',
        uppercase: true,
        ghost: false,
      };
    case 'checklist':
      return {
        id: nextId('el'),
        type: 'text',
        x,
        y,
        width: 420,
        text: '[ ] Item pertama yang perlu dikerjakan\n[ ] Item kedua untuk produk digital\n[ ] Siap cetak ke format PDF A4',
        font: 'mono',
        fontSize: 16,
        color: '#2b251f',
        uppercase: false,
        ghost: false,
      };
    case 'body':
    default:
      return {
        id: nextId('el'),
        type: 'text',
        x,
        y,
        width: 440,
        text: 'Klik dua kali blok teks ini untuk mengedit konten editorial secara langsung di atas lembar A4.',
        font: 'body',
        fontSize: 19,
        color: '#3f3831',
        uppercase: false,
        ghost: false,
      };
  }
}

function stampThreeAsset(x = 240, y = 240) {
  if (!threeStudio) return;
  const src = threeStudio.captureSnapshotDataUrl();
  const page = activePage();
  const el = {
    id: nextId('el'),
    type: 'graphic',
    label: '3D Three.js Asset',
    src,
    x,
    y,
    width: 240,
    rotation: 0,
  };
  page.elements.push(el);
  state.selectedElId = el.id;
  renderAll();
  showToast('3D Graphic ditambahkan ke halaman aktif');
}

function generateMockAIBrief({ topic, productType, count, orientMode }) {
  const frames = ['poster-slab', 'riso-double', 'hairline-editorial', 'broadsheet-columns', 'crop-marks'];
  const papers = [
    'oklch(94% 0.012 85)',
    'oklch(90% 0.016 80)',
    'oklch(93% 0.028 195)',
    'oklch(93% 0.032 35)',
  ];
  const pages = [];
  const cleanTopic = (topic || 'Untitled Printable').trim();

  for (let i = 0; i < count; i++) {
    let orientation = 'portrait';
    if (orientMode === 'landscape') orientation = 'landscape';
    else if (orientMode === 'mixed') orientation = i % 2 === 1 ? 'landscape' : 'portrait';

    const frame = frames[i % frames.length];
    const backgroundColor = papers[i % papers.length];
    const isCover = i === 0;

    const elements = [
      {
        id: nextId('el'),
        type: 'text',
        x: 78,
        y: 74,
        width: 560,
        text: `${productType.toUpperCase()} // HALAMAN ${i + 1} DARI ${count}`,
        font: 'mono',
        fontSize: 13,
        color: '#a33524',
        uppercase: true,
        ghost: false,
      },
      {
        id: nextId('el'),
        type: 'text',
        x: 76,
        y: 112,
        width: orientation === 'landscape' ? 900 : 620,
        text: isCover ? cleanTopic.toUpperCase() : `${cleanTopic.toUpperCase()} — BAGIAN 0${i + 1}`,
        font: 'display',
        fontSize: isCover ? 86 : 60,
        color: '#2b251f',
        uppercase: true,
        ghost: isCover,
      },
      {
        id: nextId('el'),
        type: 'text',
        x: 80,
        y: isCover ? 340 : 240,
        width: orientation === 'landscape' ? 500 : 480,
        text:
          productType === 'planner'
            ? '[ ] Fokus Prioritas Hari Ini\n[ ] Target Output Creator\n[ ] Evaluasi & Catatan Cepat\n[ ] Arsip ke PDF A4'
            : `Draf otomatis untuk "${cleanTopic}". Anda dapat mengedit teks ini (double-click), mengganti frame CSS di panel kanan, atau menempelkan aset grafis 3D Three.js dari panel kiri.`,
        font: productType === 'planner' ? 'mono' : 'body',
        fontSize: productType === 'planner' ? 17 : 19,
        color: '#3f3831',
        uppercase: false,
        ghost: false,
      },
    ];

    pages.push({
      id: nextId('page'),
      orientation,
      frame,
      backgroundColor,
      elements,
    });
  }

  state.title = cleanTopic;
  state.pages = pages;
  state.activePageIndex = 0;
  state.selectedElId = null;
  renderAll();
  showToast(`AI Brief (Mock) membuat ${count} halaman A4`);
}

// ==========================================================================
// Unified Multi-Page 1-PDF Export (Client-Side @media print)
// ==========================================================================

function exportUnifiedPdf() {
  els.printStage.innerHTML = '';

  state.pages.forEach((page) => {
    const pageDiv = document.createElement('div');
    pageDiv.className = `print-page ${page.orientation === 'landscape' ? 'is-landscape' : 'is-portrait'}`;
    pageDiv.style.backgroundColor = page.backgroundColor;

    const dims = getPageDims(page);
    const elLayer = document.createElement('div');
    elLayer.className = 'a4-elements-layer';

    page.elements.forEach((el) => {
      const node = document.createElement('div');
      node.style.position = 'absolute';
      node.style.left = `${(el.x / dims.w) * 100}%`;
      node.style.top = `${(el.y / dims.h) * 100}%`;
      node.style.width = `${(el.width / dims.w) * 100}%`;
      if (el.rotation) node.style.transform = `rotate(${el.rotation}deg)`;

      if (el.type === 'text') {
        const wrap = document.createElement('div');
        wrap.className = 'el-text-wrap';
        wrap.style.fontFamily = FONT_CSS[el.font] || FONT_CSS.body;
        wrap.style.fontSize = `${el.fontSize}px`;
        wrap.style.fontWeight = el.font === 'display' ? '800' : el.font === 'mono' ? '600' : '400';
        wrap.style.lineHeight = el.font === 'display' ? '1.0' : el.font === 'mono' ? '1.45' : '1.5';
        wrap.style.textTransform = el.uppercase ? 'uppercase' : 'none';

        if (el.ghost) {
          const ghost = document.createElement('div');
          ghost.className = 'el-text-ghost';
          ghost.textContent = el.text;
          wrap.appendChild(ghost);
        }

        const main = document.createElement('div');
        main.className = 'el-text-main';
        main.style.color = el.color;
        main.textContent = el.text;
        wrap.appendChild(main);
        node.appendChild(wrap);
      } else if (el.type === 'graphic') {
        const img = document.createElement('img');
        img.className = 'el-graphic-img';
        img.src = el.src;
        img.alt = '';
        node.appendChild(img);
      }

      elLayer.appendChild(node);
    });

    const frameLayer = document.createElement('div');
    frameLayer.className = `a4-frame-layer frame-${page.frame}`;

    pageDiv.appendChild(elLayer);
    pageDiv.appendChild(frameLayer);
    els.printStage.appendChild(pageDiv);
  });

  window.print();
}

// ==========================================================================
// Event Wiring
// ==========================================================================

function bindEvents() {
  // Left panel tabs
  document.querySelectorAll('.tab-btn').forEach((btn) => {
    btn.addEventListener('click', () => switchLeftTab(btn.dataset.tab));
  });

  document.getElementById('btn-quick-ai').addEventListener('click', () => {
    switchLeftTab('ai');
    document.getElementById('ai-topic').focus();
  });

  document.getElementById('btn-blank-doc').addEventListener('click', () => {
    state.title = 'Untitled Blank A4';
    state.pages = [
      {
        id: nextId('page'),
        orientation: 'portrait',
        frame: 'crop-marks',
        backgroundColor: 'oklch(94% 0.012 85)',
        elements: [],
      },
    ];
    state.activePageIndex = 0;
    state.selectedElId = null;
    renderAll();
    showToast('Dokumen baru A4 kosong dibuat');
  });

  document.getElementById('btn-reset-demo').addEventListener('click', () => {
    localStorage.removeItem(STORAGE_KEY);
    state.title = 'Zine & Planner Riso Edition';
    state.pages = createDefaultPages();
    state.activePageIndex = 0;
    state.selectedElId = null;
    renderAll();
    showToast('Demo dikembalikan ke kondisi awal');
  });

  els.docTitleInput.addEventListener('input', (e) => {
    state.title = e.target.value;
    saveState();
  });

  // Zoom controls
  document.getElementById('btn-zoom-in').addEventListener('click', () => {
    state.zoom = Math.min(1.25, +(state.zoom + 0.1).toFixed(2));
    renderCanvas();
    saveState();
  });
  document.getElementById('btn-zoom-out').addEventListener('click', () => {
    state.zoom = Math.max(0.3, +(state.zoom - 0.1).toFixed(2));
    renderCanvas();
    saveState();
  });
  document.getElementById('btn-zoom-fit').addEventListener('click', () => {
    const stageW = els.canvasStage.clientWidth - 80;
    const dims = getPageDims(activePage());
    state.zoom = Math.max(0.35, Math.min(0.95, +(stageW / dims.w).toFixed(2)));
    renderCanvas();
    saveState();
  });

  document.getElementById('btn-export-pdf').addEventListener('click', exportUnifiedPdf);

  // Deselect when clicking empty canvas background
  els.a4Sheet.addEventListener('pointerdown', (e) => {
    if (e.target === els.a4Sheet || e.target === els.a4ElementsLayer) {
      state.selectedElId = null;
      renderAll();
    }
  });

  // Blocks click & drag-start
  document.querySelectorAll('#blocks-catalog .block-card').forEach((card) => {
    card.addEventListener('click', () => {
      const el = createBlockElement(card.dataset.block, 95, 160);
      activePage().elements.push(el);
      state.selectedElId = el.id;
      renderAll();
    });
    card.addEventListener('dragstart', (e) => {
      dragPayload = { kind: 'block', blockType: card.dataset.block };
      e.dataTransfer.setData('text/plain', card.dataset.block);
    });
  });

  // 3D Studio drag-start & buttons
  document.getElementById('three-drag-source').addEventListener('dragstart', (e) => {
    if (!threeStudio) return;
    dragPayload = { kind: 'three', src: threeStudio.captureSnapshotDataUrl() };
    e.dataTransfer.setData('text/plain', 'three-snapshot');
  });

  document.getElementById('btn-stamp-3d').addEventListener('click', () => {
    stampThreeAsset(260, 260);
  });

  document.getElementById('btn-toggle-spin').addEventListener('click', () => {
    if (!threeStudio) return;
    const spinning = threeStudio.toggleSpin();
    document.getElementById('three-spin-state').textContent = spinning ? 'Spin: ON' : 'Spin: OFF';
  });

  document.querySelectorAll('#three-shape-grid .chip-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#three-shape-grid .chip-btn').forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      threeStudio?.setShape(btn.dataset.shape);
    });
  });

  document.querySelectorAll('#three-color-grid .chip-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#three-color-grid .chip-btn').forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      threeStudio?.setColor(btn.dataset.color);
    });
  });

  document.querySelectorAll('#three-mat-grid .chip-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#three-mat-grid .chip-btn').forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      threeStudio?.setMaterialMode(btn.dataset.mat);
    });
  });

  // Drop target on A4 Sheet
  els.a4Sheet.addEventListener('dragover', (e) => {
    e.preventDefault();
    els.a4Sheet.classList.add('is-drop-target');
  });
  els.a4Sheet.addEventListener('dragleave', () => {
    els.a4Sheet.classList.remove('is-drop-target');
  });
  els.a4Sheet.addEventListener('drop', (e) => {
    e.preventDefault();
    els.a4Sheet.classList.remove('is-drop-target');
    if (!dragPayload) return;

    const rect = els.a4Sheet.getBoundingClientRect();
    const x = Math.max(20, Math.round((e.clientX - rect.left) / state.zoom - 80));
    const y = Math.max(20, Math.round((e.clientY - rect.top) / state.zoom - 40));

    if (dragPayload.kind === 'three') {
      const el = {
        id: nextId('el'),
        type: 'graphic',
        label: '3D Three.js Asset',
        src: dragPayload.src,
        x,
        y,
        width: 220,
        rotation: 0,
      };
      activePage().elements.push(el);
      state.selectedElId = el.id;
      renderAll();
      showToast('3D Graphic di-drop ke kanvas A4');
    } else if (dragPayload.kind === 'block') {
      const el = createBlockElement(dragPayload.blockType, x, y);
      activePage().elements.push(el);
      state.selectedElId = el.id;
      renderAll();
    }
    dragPayload = null;
  });

  // AI Brief Mock Runner
  document.getElementById('btn-run-ai-brief').addEventListener('click', () => {
    generateMockAIBrief({
      topic: document.getElementById('ai-topic').value,
      productType: document.getElementById('ai-type').value,
      count: Number(document.getElementById('ai-pages').value) || 3,
      orientMode: document.getElementById('ai-orient').value,
    });
  });

  // Right Inspector: Orientation, Frame, Background Color
  els.btnOrientPortrait.addEventListener('click', () => {
    activePage().orientation = 'portrait';
    renderAll();
  });
  els.btnOrientLandscape.addEventListener('click', () => {
    activePage().orientation = 'landscape';
    renderAll();
  });

  els.framePresetGrid.querySelectorAll('.frame-preset-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      activePage().frame = btn.dataset.frame;
      renderAll();
    });
  });

  els.bgSwatchGrid.querySelectorAll('.swatch-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      activePage().backgroundColor = btn.dataset.bg;
      renderAll();
    });
  });

  els.bgColorPicker.addEventListener('input', (e) => {
    activePage().backgroundColor = e.target.value;
    renderAll();
  });
  els.bgColorText.addEventListener('change', (e) => {
    const val = e.target.value.trim();
    if (val) {
      activePage().backgroundColor = val;
      renderAll();
    }
  });

  document.getElementById('btn-apply-all-pages').addEventListener('click', () => {
    const cur = activePage();
    state.pages.forEach((p) => {
      p.frame = cur.frame;
      p.backgroundColor = cur.backgroundColor;
    });
    renderAll();
    showToast('Frame & warna latar diterapkan ke semua halaman');
  });

  // Selected Element Inspector
  els.elFontSelect.addEventListener('change', (e) => {
    const el = selectedElement();
    if (el && el.type === 'text') {
      el.font = e.target.value;
      renderAll();
    }
  });
  els.elFontSizeInput.addEventListener('input', (e) => {
    const el = selectedElement();
    if (el && el.type === 'text') {
      el.fontSize = Math.max(10, Math.min(180, Number(e.target.value) || 16));
      renderCanvas();
      saveState();
    }
  });
  els.elColorInput.addEventListener('input', (e) => {
    const el = selectedElement();
    if (el && el.type === 'text') {
      el.color = e.target.value;
      renderCanvas();
      saveState();
    }
  });
  els.btnElGhost.addEventListener('click', () => {
    const el = selectedElement();
    if (el && el.type === 'text') {
      el.ghost = !el.ghost;
      renderAll();
    }
  });
  els.btnElUpper.addEventListener('click', () => {
    const el = selectedElement();
    if (el && el.type === 'text') {
      el.uppercase = !el.uppercase;
      renderAll();
    }
  });

  els.elWidthInput.addEventListener('input', (e) => {
    const el = selectedElement();
    if (el && el.type === 'graphic') {
      el.width = Math.max(40, Math.min(1000, Number(e.target.value) || 200));
      renderCanvas();
      saveState();
    }
  });
  els.elRotateInput.addEventListener('input', (e) => {
    const el = selectedElement();
    if (el && el.type === 'graphic') {
      el.rotation = Number(e.target.value) || 0;
      renderCanvas();
      saveState();
    }
  });

  document.getElementById('btn-el-forward').addEventListener('click', () => {
    const page = activePage();
    const idx = page.elements.findIndex((item) => item.id === state.selectedElId);
    if (idx > -1 && idx < page.elements.length - 1) {
      const [item] = page.elements.splice(idx, 1);
      page.elements.push(item);
      renderAll();
    }
  });

  document.getElementById('btn-el-backward').addEventListener('click', () => {
    const page = activePage();
    const idx = page.elements.findIndex((item) => item.id === state.selectedElId);
    if (idx > 0) {
      const [item] = page.elements.splice(idx, 1);
      page.elements.unshift(item);
      renderAll();
    }
  });

  document.getElementById('btn-el-duplicate').addEventListener('click', () => {
    const el = selectedElement();
    if (!el) return;
    const copy = { ...el, id: nextId('el'), x: el.x + 24, y: el.y + 24 };
    activePage().elements.push(copy);
    state.selectedElId = copy.id;
    renderAll();
  });

  const deleteSelected = () => {
    if (!state.selectedElId) return;
    const page = activePage();
    page.elements = page.elements.filter((el) => el.id !== state.selectedElId);
    state.selectedElId = null;
    renderAll();
  };

  document.getElementById('btn-el-delete').addEventListener('click', deleteSelected);

  window.addEventListener('keydown', (e) => {
    if (e.key !== 'Delete' && e.key !== 'Backspace') return;
    const tag = document.activeElement?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || document.activeElement?.isContentEditable) return;
    if (state.selectedElId) {
      e.preventDefault();
      deleteSelected();
    }
  });

  // Bottom Multi-Page Strip
  const addPage = (orientation) => {
    const cur = activePage();
    state.pages.push({
      id: nextId('page'),
      orientation,
      frame: cur.frame,
      backgroundColor: cur.backgroundColor,
      elements: [
        {
          id: nextId('el'),
          type: 'text',
          x: 80,
          y: 80,
          width: 480,
          text: `HALAMAN BARU · A4 ${orientation.toUpperCase()}`,
          font: 'display',
          fontSize: 54,
          color: '#2b251f',
          uppercase: true,
          ghost: false,
        },
      ],
    });
    state.activePageIndex = state.pages.length - 1;
    state.selectedElId = null;
    renderAll();
  };

  document.getElementById('btn-add-portrait').addEventListener('click', () => addPage('portrait'));
  document.getElementById('btn-add-landscape').addEventListener('click', () => addPage('landscape'));

  document.getElementById('btn-dup-page').addEventListener('click', () => {
    const cur = activePage();
    const cloned = {
      ...cur,
      id: nextId('page'),
      elements: cur.elements.map((el) => ({ ...el, id: nextId('el') })),
    };
    state.pages.splice(state.activePageIndex + 1, 0, cloned);
    state.activePageIndex += 1;
    state.selectedElId = null;
    renderAll();
  });

  document.getElementById('btn-move-left').addEventListener('click', () => {
    const i = state.activePageIndex;
    if (i > 0) {
      [state.pages[i - 1], state.pages[i]] = [state.pages[i], state.pages[i - 1]];
      state.activePageIndex = i - 1;
      renderAll();
    }
  });

  document.getElementById('btn-move-right').addEventListener('click', () => {
    const i = state.activePageIndex;
    if (i < state.pages.length - 1) {
      [state.pages[i + 1], state.pages[i]] = [state.pages[i], state.pages[i + 1]];
      state.activePageIndex = i + 1;
      renderAll();
    }
  });

  document.getElementById('btn-del-page').addEventListener('click', () => {
    if (state.pages.length <= 1) {
      showToast('Minimal harus tersisa 1 halaman');
      return;
    }
    state.pages.splice(state.activePageIndex, 1);
    state.activePageIndex = Math.max(0, state.activePageIndex - 1);
    state.selectedElId = null;
    renderAll();
  });
}

// ==========================================================================
// Bootstrap
// ==========================================================================

async function bootstrap() {
  bindEvents();
  renderAll();
  threeStudio = await initThreeStudio({
    canvas: document.getElementById('three-canvas'),
    statusEl: document.getElementById('three-status'),
  });
}

bootstrap();
