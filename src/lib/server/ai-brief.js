import { createCell, getMaxRows, normalizeGrid } from './grid.js';

const PAPERS = [
  'oklch(94% 0.012 85)',
  'oklch(90% 0.016 80)',
  'oklch(93% 0.028 195)',
  'oklch(93% 0.032 35)',
];

const FRAMES = ['poster-slab', 'riso-double', 'hairline-editorial', 'broadsheet-columns', 'crop-marks'];

/**
 * Generate Grid-First A4 pages via external vqfagent (if VQFAGENT_URL is set)
 * or deterministic local Grid generator.
 */
export async function generateGridBriefPages({ topic, productType = 'workbook', pageCount = 3, orientationMode = 'mixed' }) {
  const cleanTopic = (topic || 'Workbook Creator').trim();
  const count = Math.max(1, Math.min(8, Number(pageCount) || 3));

  const vqfAgentUrl = process.env.VQFAGENT_URL;
  if (vqfAgentUrl) {
    try {
      const res = await fetch(`${vqfAgentUrl.replace(/\/$/, '')}/v1/dp-maker/grid-brief`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic: cleanTopic, productType, pageCount: count, orientationMode }),
        signal: AbortSignal.timeout(15000),
      });
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data?.pages) && data.pages.length > 0) {
          return {
            source: 'vqfagent',
            pages: data.pages.map((pg, i) => {
              const orientation = pg.orientation === 'landscape' ? 'landscape' : 'portrait';
              return {
                orientation,
                frame_template_id: pg.frame_template_id || FRAMES[i % FRAMES.length],
                background_color: pg.background_color || PAPERS[i % PAPERS.length],
                data: {
                  schema_version: 1,
                  layout_mode: 'grid',
                  elements: [],
                  grid: normalizeGrid(orientation, pg.grid),
                },
              };
            }),
          };
        }
      }
    } catch {
      // Fallback cleanly to deterministic local Grid engine
    }
  }

  const pages = [];
  for (let i = 0; i < count; i++) {
    let orientation = 'portrait';
    if (orientationMode === 'landscape') orientation = 'landscape';
    else if (orientationMode === 'mixed') orientation = i % 2 === 1 ? 'landscape' : 'portrait';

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
        let title = `${productType.toUpperCase()} · #${String(order).padStart(2, '0')}`;
        let content = 'Area latihan terstruktur atau poin refleksi.';
        let borderWidth = 1;
        let borderRadius = r % 2 === 0 ? 'square' : 'rounded';

        if (r === 0) {
          title = `${cleanTopic.toUpperCase()} — HALAMAN ${i + 1}`;
          content = `Fokus ${productType} | A4 ${orientation.toUpperCase()} (${maxRows} rows, urutan kiri-atas).`;
          borderWidth = 2;
          borderRadius = 'square';
        } else if (productType === 'planner') {
          title = c === 0 ? `PRIORITAS HARI ${r}` : `CATATAN / CHECKLIST ${r}.${c + 1}`;
          content = '[ ] Target utama\n[ ] Langkah eksekusi\n[ ] Evaluasi singkat';
        } else if (productType === 'workbook') {
          title = `LATIHAN ${r}.${c + 1}`;
          content = `Tuliskan jawaban atau sketsa ide terkait "${cleanTopic}" di kotak ini.`;
        } else if (productType === 'zine') {
          title = `KOLOM EDITORIAL ${order}`;
          content = `Narasi singkat edisi ${i + 1} untuk topik ${cleanTopic}.`;
          borderWidth = c === 0 ? 1 : 0;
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

    pages.push({
      orientation,
      frame_template_id: FRAMES[i % FRAMES.length],
      background_color: PAPERS[i % PAPERS.length],
      data: {
        schema_version: 1,
        layout_mode: 'grid',
        elements: [],
        grid: { rows },
      },
    });
  }

  return {
    source: 'local_grid_engine',
    pages,
  };
}
