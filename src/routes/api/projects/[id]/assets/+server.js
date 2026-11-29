import fs from 'node:fs';
import path from 'node:path';
import { json } from '@sveltejs/kit';
import { ASSETS_DIR, genId, getDb } from '$lib/server/db.js';

export async function POST({ params, request }) {
  const db = getDb();
  const proj = db.prepare('SELECT id FROM projects WHERE id = ?').get(params.id);
  if (!proj) return json({ error: 'Project not found' }, { status: 404 });

  const body = await request.json().catch(() => null);
  const dataUrl = body?.dataUrl;
  if (typeof dataUrl !== 'string' || !dataUrl.startsWith('data:image/png;base64,')) {
    return json({ error: 'Expected base64 PNG dataUrl' }, { status: 400 });
  }

  const base64 = dataUrl.slice('data:image/png;base64,'.length);
  const buffer = Buffer.from(base64, 'base64');
  const assetId = genId('ast');
  const filename = `${assetId}.png`;
  const targetPath = path.join(ASSETS_DIR, filename);

  fs.mkdirSync(ASSETS_DIR, { recursive: true });
  fs.writeFileSync(targetPath, buffer);

  db.prepare(`
    INSERT INTO assets (id, project_id, kind, file_path, three_config_json)
    VALUES (?, ?, ?, ?, ?)
  `).run(
    assetId,
    params.id,
    body.kind === 'upload' ? 'upload' : 'threejs_snapshot',
    filename,
    body.threeConfig ? JSON.stringify(body.threeConfig) : null
  );

  return json(
    {
      asset: {
        id: assetId,
        project_id: params.id,
        kind: body.kind === 'upload' ? 'upload' : 'threejs_snapshot',
        file_path: filename,
        url: `/api/assets/${filename}`,
      },
    },
    { status: 201 }
  );
}
