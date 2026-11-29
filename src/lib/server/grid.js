// Grid Layout Engine — Portrait 8 rows (1-2 cols), Landscape 6 rows (1-3 cols)
// Cells numbered sequentially from top-left (order = 1..n)

let cellSeq = 1;
const makeCellId = () => `cell_${Date.now().toString(36)}_${cellSeq++}`;

export function getMaxRows(orientation) {
  return orientation === 'landscape' ? 6 : 8;
}

export function getAllowedCols(orientation) {
  return orientation === 'landscape' ? [1, 2, 3] : [1, 2];
}

export function createCell(order = 1, overrides = {}) {
  return {
    id: overrides.id || makeCellId(),
    order,
    title: overrides.title ?? `BLOK ${String(order).padStart(2, '0')}`,
    content: overrides.content ?? 'Klik untuk mengisi konten workbook, checklist, atau catatan...',
    imageSrc: overrides.imageSrc ?? null,
    borderWidth: overrides.borderWidth ?? 1, // 0 | 1 | 2
    borderRadius: overrides.borderRadius ?? 'square', // 'square' | 'rounded'
  };
}

/**
 * Recompute top-left sequential order across all rows and enforce orientation limits.
 */
export function normalizeGrid(orientation, rawGrid) {
  const maxRows = getMaxRows(orientation);
  const allowedCols = getAllowedCols(orientation);
  const maxCol = allowedCols[allowedCols.length - 1];

  const sourceRows = Array.isArray(rawGrid?.rows) ? rawGrid.rows : [];
  const rows = [];
  let runningOrder = 1;

  for (let r = 0; r < maxRows; r++) {
    const srcRow = sourceRows[r];
    const requestedCols = Number(srcRow?.cols) || (r === 0 ? 1 : orientation === 'landscape' ? 3 : 2);
    const cols = Math.max(1, Math.min(maxCol, requestedCols));

    const cells = [];
    for (let c = 0; c < cols; c++) {
      const srcCell = srcRow?.cells?.[c];
      cells.push(
        createCell(runningOrder, {
          id: srcCell?.id,
          title: srcCell?.title ?? (r === 0 && c === 0 ? 'JUDUL BAGIAN / HEADER' : `GRID ${String(runningOrder).padStart(2, '0')}`),
          content: srcCell?.content ?? (r === 0 && c === 0 ? 'Ringkasan halaman atau instruksi utama.' : 'Area isian / catatan / latihan.'),
          imageSrc: srcCell?.imageSrc ?? null,
          borderWidth: [0, 1, 2].includes(Number(srcCell?.borderWidth)) ? Number(srcCell.borderWidth) : r === 0 ? 2 : 1,
          borderRadius: srcCell?.borderRadius === 'rounded' ? 'rounded' : 'square',
        })
      );
      runningOrder++;
    }

    rows.push({
      rowIndex: r,
      cols,
      cells,
    });
  }

  return { rows };
}

export function createDefaultGrid(orientation, topic = 'WORKBOOK STUDIO') {
  const maxRows = getMaxRows(orientation);
  const rows = [];
  let order = 1;

  for (let r = 0; r < maxRows; r++) {
    let cols = 1;
    if (r === 0) {
      cols = 1;
    } else if (orientation === 'landscape') {
      cols = r % 2 === 1 ? 3 : 2;
    } else {
      cols = r === 1 || r === maxRows - 1 ? 1 : 2;
    }

    const cells = [];
    for (let c = 0; c < cols; c++) {
      let title = `GRID ${String(order).padStart(2, '0')}`;
      let content = 'Area isian workbook, prompt refleksi, atau checklist creator.';
      let borderWidth = 1;
      let borderRadius = r % 2 === 0 ? 'square' : 'rounded';

      if (r === 0) {
        title = `${topic.toUpperCase()} — LEMBAR KERJA`;
        content = `Mode Grid ${orientation === 'landscape' ? '6 Row × 1–3 Col' : '8 Row × 1–2 Col'} (urut kiri-atas). Klik cell untuk ubah border (0/1/2) & sudut (square/rounded).`;
        borderWidth = 2;
        borderRadius = 'square';
      }

      cells.push(
        createCell(order, {
          title,
          content,
          borderWidth,
          borderRadius,
        })
      );
      order++;
    }

    rows.push({ rowIndex: r, cols, cells });
  }

  return { rows };
}

export function normalizePageData(orientation, rawData) {
  const layoutMode = rawData?.layout_mode === 'grid' ? 'grid' : 'freeform';
  const elements = Array.isArray(rawData?.elements) ? rawData.elements : [];
  const grid = normalizeGrid(orientation, rawData?.grid);

  return {
    schema_version: 1,
    layout_mode: layoutMode,
    elements,
    grid,
  };
}
