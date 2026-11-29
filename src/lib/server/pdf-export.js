import { genId, getFullProject } from './db.js';

// Single-concurrency lock (max 1 active PDF export job at a time)
let activeExportLock = Promise.resolve();

export function enqueuePdfExport(db, projectId) {
  const run = activeExportLock.then(() => processExport(db, projectId));
  activeExportLock = run.catch(() => {});
  return run;
}

async function processExport(db, projectId) {
  const project = getFullProject(db, projectId);
  if (!project) return null;

  const jobId = genId('exp');
  const pageCount = project.pages.length;

  db.prepare(`
    INSERT INTO export_jobs (id, project_id, status, mode, page_count)
    VALUES (?, ?, 'processing', 'client_print', ?)
  `).run(jobId, projectId, pageCount);

  // Hybrid PDF Strategy (Opsi 2B):
  // Route SSR /print/[projectId] provides exact A4 Portrait/Landscape @page rendering.
  // If headless Playwright + pdf-lib worker is added later, this queue slot upgrades seamlessly.
  db.prepare(`
    UPDATE export_jobs
    SET status = 'done', mode = 'client_print', finished_at = datetime('now')
    WHERE id = ?
  `).run(jobId);

  const job = db.prepare('SELECT * FROM export_jobs WHERE id = ?').get(jobId);
  return {
    ...job,
    printUrl: `/print/${projectId}?autoprint=1`,
    downloadUrl: null,
  };
}
