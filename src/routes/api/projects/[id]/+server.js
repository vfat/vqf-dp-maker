import { json } from '@sveltejs/kit';
import { genId, getDb, getFullProject } from '$lib/server/db.js';
import { normalizePageData } from '$lib/server/grid.js';

export function GET({ params }) {
  const db = getDb();
  const project = getFullProject(db, params.id);
  if (!project) return json({ error: 'Project not found' }, { status: 404 });
  return json({ project });
}

export async function PATCH({ params, request }) {
  const db = getDb();
  const existing = db.prepare('SELECT id FROM projects WHERE id = ?').get(params.id);
  if (!existing) return json({ error: 'Project not found' }, { status: 404 });

  const body = await request.json().catch(() => null);
  if (!body || typeof body !== 'object') {
    return json({ error: 'Invalid JSON body' }, { status: 400 });
  }

  const tx = db.transaction(() => {
    if (typeof body.title === 'string' || typeof body.product_type === 'string') {
      db.prepare(`
        UPDATE projects
        SET title = COALESCE(?, title),
            product_type = COALESCE(?, product_type),
            updated_at = datetime('now')
        WHERE id = ?
      `).run(
        typeof body.title === 'string' ? body.title.trim() || 'Untitled Printable' : null,
        typeof body.product_type === 'string' ? body.product_type : null,
        params.id
      );
    } else {
      db.prepare(`UPDATE projects SET updated_at = datetime('now') WHERE id = ?`).run(params.id);
    }

    if (Array.isArray(body.pages)) {
      db.prepare('DELETE FROM pages WHERE project_id = ?').run(params.id);

      const insertPage = db.prepare(`
        INSERT INTO pages (id, project_id, sort_order, page_size, orientation, frame_template_id, background_color, elements_json, updated_at)
        VALUES (?, ?, ?, 'A4', ?, ?, ?, ?, datetime('now'))
      `);

      body.pages.forEach((pg, index) => {
        const orientation = pg.orientation === 'landscape' ? 'landscape' : 'portrait';
        const frameId = typeof pg.frame_template_id === 'string' ? pg.frame_template_id : 'none';
        const bgColor = typeof pg.background_color === 'string' ? pg.background_color : 'oklch(94% 0.012 85)';
        const normalized = normalizePageData(orientation, pg.data);

        insertPage.run(
          pg.id || genId('page'),
          params.id,
          index,
          orientation,
          frameId,
          bgColor,
          JSON.stringify(normalized)
        );
      });
    }
  });

  tx();
  return json({ project: getFullProject(db, params.id) });
}

export function DELETE({ params }) {
  const db = getDb();
  const res = db.prepare('DELETE FROM projects WHERE id = ?').run(params.id);
  if (res.changes === 0) return json({ error: 'Project not found' }, { status: 404 });
  return json({ deleted: true, id: params.id });
}
