import { json } from '@sveltejs/kit';
import { getDb } from '$lib/server/db.js';

export function GET() {
  const db = getDb();
  const frames = db.prepare('SELECT id, slug, name, css_class, css_code, is_builtin FROM frame_templates ORDER BY rowid ASC').all();
  return json({ frames });
}
