import { json } from '@sveltejs/kit';
import { genId, getDb, getFullProject } from '$lib/server/db.js';
import { generateGridBriefPages } from '$lib/server/ai-brief.js';

export async function POST({ params, request }) {
  const db = getDb();
  const existing = db.prepare('SELECT id FROM projects WHERE id = ?').get(params.id);
  if (!existing) return json({ error: 'Project not found' }, { status: 404 });

  const body = await request.json().catch(() => ({}));
  const topic = (body.topic || 'Workbook Creator').trim();
  const productType = body.productType || 'workbook';
  const pageCount = Math.max(1, Math.min(8, Number(body.pageCount) || 3));
  const orientationMode = body.orientationMode || 'mixed';

  const result = await generateGridBriefPages({
    topic,
    productType,
    pageCount,
    orientationMode,
  });

  const tx = db.transaction(() => {
    db.prepare(`
      UPDATE projects
      SET title = ?,
          product_type = ?,
          ai_brief_json = ?,
          updated_at = datetime('now')
      WHERE id = ?
    `).run(topic, productType, JSON.stringify({ topic, productType, pageCount, orientationMode, source: result.source }), params.id);

    db.prepare('DELETE FROM pages WHERE project_id = ?').run(params.id);

    const insertPage = db.prepare(`
      INSERT INTO pages (id, project_id, sort_order, page_size, orientation, frame_template_id, background_color, elements_json)
      VALUES (?, ?, ?, 'A4', ?, ?, ?, ?)
    `);

    result.pages.forEach((pg, idx) => {
      insertPage.run(
        genId('page'),
        params.id,
        idx,
        pg.orientation,
        pg.frame_template_id,
        pg.background_color,
        JSON.stringify(pg.data)
      );
    });
  });

  tx();
  return json({
    source: result.source,
    project: getFullProject(db, params.id),
  });
}
