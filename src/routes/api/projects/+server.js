import { json } from '@sveltejs/kit';
import { genId, getDb, getFullProject } from '$lib/server/db.js';
import { createDefaultGrid } from '$lib/server/grid.js';

export function GET() {
  const db = getDb();
  const projects = db
    .prepare(`
      SELECT p.id, p.title, p.product_type, p.owner_id, p.created_at, p.updated_at,
             COUNT(pg.id) AS page_count
      FROM projects p
      LEFT JOIN pages pg ON pg.project_id = p.id
      GROUP BY p.id
      ORDER BY p.updated_at DESC, p.created_at DESC
    `)
    .all();

  return json({ projects });
}

export async function POST({ request }) {
  const body = await request.json().catch(() => ({}));
  const title = (body.title || 'Untitled Printable').trim();
  const productType = body.product_type || 'workbook';
  const orientation = body.orientation === 'landscape' ? 'landscape' : 'portrait';
  const layoutMode = body.layout_mode === 'grid' ? 'grid' : 'freeform';

  const db = getDb();
  const projectId = genId('proj');
  const pageId = genId('page');

  const initialData = {
    schema_version: 1,
    layout_mode: layoutMode,
    elements:
      layoutMode === 'freeform'
        ? [
            {
              id: genId('el'),
              type: 'text',
              x: 80,
              y: 100,
              width: 540,
              text: title.toUpperCase(),
              font: 'display',
              fontSize: 72,
              color: '#2b251f',
              uppercase: true,
              ghost: true,
            },
          ]
        : [],
    grid: createDefaultGrid(orientation, title),
  };

  const tx = db.transaction(() => {
    db.prepare(`
      INSERT INTO projects (id, title, product_type, owner_id)
      VALUES (?, ?, ?, 'local')
    `).run(projectId, title, productType);

    db.prepare(`
      INSERT INTO pages (id, project_id, sort_order, page_size, orientation, frame_template_id, background_color, elements_json)
      VALUES (?, ?, 0, 'A4', ?, 'crop-marks', 'oklch(94% 0.012 85)', ?)
    `).run(pageId, projectId, orientation, JSON.stringify(initialData));
  });

  tx();
  return json({ project: getFullProject(db, projectId) }, { status: 201 });
}
