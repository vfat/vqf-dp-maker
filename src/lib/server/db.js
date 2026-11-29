import fs from 'node:fs';
import path from 'node:path';
import Database from 'better-sqlite3';
import { createDefaultGrid, normalizePageData } from './grid.js';

const STORAGE_DIR = path.resolve(process.cwd(), 'storage');
export const ASSETS_DIR = path.join(STORAGE_DIR, 'assets');
export const EXPORTS_DIR = path.join(STORAGE_DIR, 'exports');
const DB_PATH = path.join(STORAGE_DIR, 'printable-studio.db');

let dbInstance = null;

const BUILTIN_FRAMES = [
  { id: 'frm_none', slug: 'none', name: 'None', css_class: 'frame-none', css_code: 'display: none;' },
  { id: 'frm_riso', slug: 'riso-double', name: 'Riso Double', css_class: 'frame-riso-double', css_code: 'border: 4px double var(--color-ink);' },
  { id: 'frm_crop', slug: 'crop-marks', name: 'Crop Marks', css_class: 'frame-crop-marks', css_code: 'corner L-shaped crop marks' },
  { id: 'frm_hair', slug: 'hairline-editorial', name: 'Hairline', css_class: 'frame-hairline-editorial', css_code: '1px rule + 3px top/bottom' },
  { id: 'frm_slab', slug: 'poster-slab', name: 'Poster Slab', css_class: 'frame-poster-slab', css_code: '3px ink + off-register ghost' },
  { id: 'frm_broad', slug: 'broadsheet-columns', name: 'Broadsheet', css_class: 'frame-broadsheet-columns', css_code: '4px double top/bottom + center guide' },
];

export function genId(prefix = 'id') {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

export function getDb() {
  if (dbInstance) return dbInstance;

  fs.mkdirSync(ASSETS_DIR, { recursive: true });
  fs.mkdirSync(EXPORTS_DIR, { recursive: true });

  const db = new Database(DB_PATH);
  db.pragma('journal_mode = WAL');
  db.pragma('foreign_keys = ON');

  db.exec(`
    CREATE TABLE IF NOT EXISTS projects (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL DEFAULT 'Untitled Printable',
      product_type TEXT NOT NULL DEFAULT 'workbook',
      ai_brief_json TEXT,
      owner_id TEXT NOT NULL DEFAULT 'local',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS pages (
      id TEXT PRIMARY KEY,
      project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
      sort_order INTEGER NOT NULL DEFAULT 0,
      page_size TEXT NOT NULL DEFAULT 'A4',
      orientation TEXT NOT NULL DEFAULT 'portrait' CHECK (orientation IN ('portrait', 'landscape')),
      frame_template_id TEXT NOT NULL DEFAULT 'none',
      background_color TEXT NOT NULL DEFAULT 'oklch(94% 0.012 85)',
      elements_json TEXT NOT NULL DEFAULT '{}',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE INDEX IF NOT EXISTS idx_pages_project_order ON pages(project_id, sort_order);

    CREATE TABLE IF NOT EXISTS assets (
      id TEXT PRIMARY KEY,
      project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
      kind TEXT NOT NULL DEFAULT 'threejs_snapshot' CHECK (kind IN ('threejs_snapshot', 'upload')),
      file_path TEXT NOT NULL,
      three_config_json TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE INDEX IF NOT EXISTS idx_assets_project ON assets(project_id);

    CREATE TABLE IF NOT EXISTS frame_templates (
      id TEXT PRIMARY KEY,
      slug TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      css_class TEXT NOT NULL,
      css_code TEXT NOT NULL DEFAULT '',
      is_builtin INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS export_jobs (
      id TEXT PRIMARY KEY,
      project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
      status TEXT NOT NULL DEFAULT 'queued' CHECK (status IN ('queued', 'processing', 'done', 'failed')),
      mode TEXT NOT NULL DEFAULT 'client_print',
      output_pdf_path TEXT,
      page_count INTEGER NOT NULL DEFAULT 0,
      error_message TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      finished_at TEXT
    );

    CREATE INDEX IF NOT EXISTS idx_export_jobs_project ON export_jobs(project_id, created_at DESC);
  `);

  seedBuiltins(db);
  seedDemoProjectIfEmpty(db);

  dbInstance = db;
  return db;
}

function seedBuiltins(db) {
  const upsert = db.prepare(`
    INSERT INTO frame_templates (id, slug, name, css_class, css_code, is_builtin)
    VALUES (@id, @slug, @name, @css_class, @css_code, 1)
    ON CONFLICT(slug) DO UPDATE SET name = excluded.name, css_class = excluded.css_class, css_code = excluded.css_code
  `);
  const tx = db.transaction(() => {
    for (const f of BUILTIN_FRAMES) upsert.run(f);
  });
  tx();
}

function seedDemoProjectIfEmpty(db) {
  const countRow = db.prepare('SELECT COUNT(*) AS cnt FROM projects').get();
  if (countRow.cnt > 0) return;

  const projectId = 'proj_demo_01';
  const page1Data = {
    schema_version: 1,
    layout_mode: 'freeform',
    elements: [
      {
        id: 'el_demo_1',
        type: 'text',
        x: 78,
        y: 78,
        width: 500,
        text: 'ED.01 // PRINTABLE STUDIO BROADSHEET',
        font: 'mono',
        fontSize: 13,
        color: '#a33524',
        uppercase: true,
        ghost: false,
      },
      {
        id: 'el_demo_2',
        type: 'text',
        x: 74,
        y: 120,
        width: 630,
        text: 'MAKE DIGITAL\nPRINTABLES.',
        font: 'display',
        fontSize: 108,
        color: '#2b251f',
        uppercase: true,
        ghost: true,
      },
      {
        id: 'el_demo_3',
        type: 'text',
        x: 80,
        y: 380,
        width: 460,
        text: 'Studio produk digital A4 multi-halaman dengan mode Freeform (ala Canva), Grid Workbook AI-friendly, bingkai CSS, warna kertas OKLCH, dan aset 3D Three.js.',
        font: 'body',
        fontSize: 20,
        color: '#3f3831',
        uppercase: false,
        ghost: false,
      },
      {
        id: 'el_demo_4',
        type: 'text',
        x: 80,
        y: 960,
        width: 620,
        text: 'A4 PORTRAIT · 210×297MM · SQLITE PERSISTENT WORKSPACE',
        font: 'mono',
        fontSize: 12,
        color: '#5a5047',
        uppercase: true,
        ghost: false,
      },
    ],
    grid: createDefaultGrid('portrait', 'COVER PRINTABLE'),
  };

  const page2Data = {
    schema_version: 1,
    layout_mode: 'grid',
    elements: [],
    grid: createDefaultGrid('landscape', 'WEEKLY MAKER WORKBOOK'),
  };

  const tx = db.transaction(() => {
    db.prepare(`
      INSERT INTO projects (id, title, product_type, ai_brief_json, owner_id)
      VALUES (?, ?, ?, ?, 'local')
    `).run(projectId, 'Zine & Workbook Riso Edition', 'workbook', JSON.stringify({ topic: 'Weekly Maker Workbook', mode: 'demo' }));

    const insertPage = db.prepare(`
      INSERT INTO pages (id, project_id, sort_order, page_size, orientation, frame_template_id, background_color, elements_json)
      VALUES (?, ?, ?, 'A4', ?, ?, ?, ?)
    `);

    insertPage.run(
      'page_demo_1',
      projectId,
      0,
      'portrait',
      'poster-slab',
      'oklch(94% 0.012 85)',
      JSON.stringify(page1Data)
    );
    insertPage.run(
      'page_demo_2',
      projectId,
      1,
      'landscape',
      'riso-double',
      'oklch(90% 0.016 80)',
      JSON.stringify(page2Data)
    );
  });

  tx();
}

export function getFullProject(db, projectId) {
  const project = db.prepare('SELECT * FROM projects WHERE id = ?').get(projectId);
  if (!project) return null;

  const rawPages = db
    .prepare('SELECT * FROM pages WHERE project_id = ? ORDER BY sort_order ASC, created_at ASC')
    .all(projectId);

  const pages = rawPages.map((p) => {
    let parsed = {};
    try {
      parsed = JSON.parse(p.elements_json || '{}');
    } catch {
      parsed = {};
    }
    return {
      id: p.id,
      project_id: p.project_id,
      sort_order: p.sort_order,
      page_size: p.page_size,
      orientation: p.orientation,
      frame_template_id: p.frame_template_id,
      background_color: p.background_color,
      data: normalizePageData(p.orientation, parsed),
      created_at: p.created_at,
      updated_at: p.updated_at,
    };
  });

  const assets = db
    .prepare('SELECT * FROM assets WHERE project_id = ? ORDER BY created_at DESC')
    .all(projectId)
    .map((a) => ({
      ...a,
      url: `/api/assets/${a.file_path}`,
    }));

  return {
    ...project,
    pages,
    assets,
  };
}
