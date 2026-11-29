import { getDb, getFullProject } from '$lib/server/db.js';

export function load() {
  const db = getDb();
  const projects = db
    .prepare(`
      SELECT p.id, p.title, p.product_type, p.updated_at, COUNT(pg.id) AS page_count
      FROM projects p
      LEFT JOIN pages pg ON pg.project_id = p.id
      GROUP BY p.id
      ORDER BY p.updated_at DESC, p.created_at DESC
    `)
    .all();

  const frames = db.prepare('SELECT id, slug, name, css_class FROM frame_templates ORDER BY rowid ASC').all();
  const initialProject = projects.length > 0 ? getFullProject(db, projects[0].id) : null;

  return {
    projects,
    frames,
    initialProject,
  };
}
