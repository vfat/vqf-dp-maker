import fs from 'node:fs';
import path from 'node:path';
import { ASSETS_DIR } from '$lib/server/db.js';

export function GET({ params }) {
  const safeName = path.basename(params.filename || '');
  if (!safeName || !/^[a-zA-Z0-9._-]+$/.test(safeName)) {
    return new Response('Invalid filename', { status: 400 });
  }

  const fullPath = path.join(ASSETS_DIR, safeName);
  if (!fs.existsSync(fullPath)) {
    return new Response('Asset not found', { status: 404 });
  }

  const data = fs.readFileSync(fullPath);
  return new Response(data, {
    status: 200,
    headers: {
      'Content-Type': 'image/png',
      'Cache-Control': 'public, max-age=3600',
    },
  });
}
