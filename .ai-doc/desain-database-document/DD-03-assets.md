# DD-03: Tabel `assets`

> **Database**: SQLite (`./storage/printable-studio.db`)  
> **Deskripsi**: Menyimpan referensi file grafis lokal (snapshot PNG dari Three.js maupun upload gambar) agar database SQLite tetap ringan tanpa BLOB besar.

## Definisi Kolom

| Kolom | Tipe SQLite | Constraint | Default | Keterangan |
|---|---|---|---|---|
| `id` | `TEXT` | `PRIMARY KEY` | — | ID unik aset (`ast_...`). |
| `project_id` | `TEXT` | `NOT NULL, FK -> projects(id) ON DELETE CASCADE` | — | Relasi ke proyek pemilik aset. |
| `kind` | `TEXT` | `NOT NULL, CHECK (kind IN ('threejs_snapshot', 'upload'))` | `'threejs_snapshot'` | Jenis sumber aset grafis. |
| `file_path` | `TEXT` | `NOT NULL` | — | Nama/path relatif file PNG di `./storage/assets/`. |
| `three_config_json` | `TEXT` | `NULL` | `NULL` | Snapshot konfigurasi Three.js (`shape`, `color`, `materialMode`, `rotX`, `rotY`). |
| `created_at` | `TEXT` | `NOT NULL` | `CURRENT_TIMESTAMP` | Timestamp pembuatan aset. |

## DDL Referensi

```sql
CREATE TABLE IF NOT EXISTS assets (
  id TEXT PRIMARY KEY,
  project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  kind TEXT NOT NULL DEFAULT 'threejs_snapshot' CHECK (kind IN ('threejs_snapshot', 'upload')),
  file_path TEXT NOT NULL,
  three_config_json TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_assets_project ON assets(project_id);
```
