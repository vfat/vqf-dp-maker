import { error } from '@sveltejs/kit';
import { getDb, getFullProject } from '$lib/server/db.js';

export function load({ params }) {
  const db = getDb();
  const project = getFullProject(db, params.projectId);
  if (!project) {
    throw error(404, 'Project not found');
  }
  return { project };
}
