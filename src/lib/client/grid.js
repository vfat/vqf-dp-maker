export function getMaxRows(orientation) {
  return orientation === 'landscape' ? 6 : 8;
}

export function getAllowedCols(orientation) {
  return orientation === 'landscape' ? [1, 2, 3] : [1, 2];
}

export function normalizeGridClient(orientation, rawGrid) {
  const maxRows = getMaxRows(orientation);
  const allowedCols = getAllowedCols(orientation);
  const maxCol = allowedCols[allowedCols.length - 1];
  const srcRows = Array.isArray(rawGrid?.rows) ? rawGrid.rows : [];
  const rows = [];
  let order = 1;

  for (let r = 0; r < maxRows; r++) {
    const srcRow = srcRows[r];
    const reqCols = Number(srcRow?.cols) || (r === 0 ? 1 : orientation === 'landscape' ? 3 : 2);
    const cols = Math.max(1, Math.min(maxCol, reqCols));
    const cells = [];

    for (let c = 0; c < cols; c++) {
      const sc = srcRow?.cells?.[c];
      cells.push({
        id: sc?.id || `cell_${r}_${c}_${Date.now().toString(36)}`,
        order,
        title: sc?.title ?? `GRID ${String(order).padStart(2, '0')}`,
        content: sc?.content ?? 'Area isian workbook atau catatan.',
        imageSrc: sc?.imageSrc ?? null,
        borderWidth: [0, 1, 2].includes(Number(sc?.borderWidth)) ? Number(sc.borderWidth) : 1,
        borderRadius: sc?.borderRadius === 'rounded' ? 'rounded' : 'square',
      });
      order++;
    }

    rows.push({ rowIndex: r, cols, cells });
  }

  return { rows };
}
