import { json } from '@sveltejs/kit';
import { getDb } from '$lib/server/db.js';
import { enqueuePdfExport } from '$lib/server/pdf-export.js';

export async function POST({ params }) {
  const db = getDb();
  const job = await enqueuePdfExport(db, params.id);
  if (!job) return json({ error: 'Project not found' }, { status: 404 });
  return json({ job });
}
