# DD-05: Tabel `export_jobs`

> **Database**: SQLite (`./storage/printable-studio.db`)  
> **Deskripsi**: Mencatat antrean dan riwayat ekspor gabungan 1 PDF multi-halaman A4.

## Definisi Kolom

| Kolom | Tipe SQLite | Constraint | Default | Keterangan |
|---|---|---|---|---|
| `id` | `TEXT` | `PRIMARY KEY` | — | ID unik job ekspor (`exp_...`). |
| `project_id` | `TEXT` | `NOT NULL, FK -> projects(id) ON DELETE CASCADE` | — | Relasi ke proyek yang diekspor. |
| `status` | `TEXT` | `NOT NULL, CHECK (status IN ('queued', 'processing', 'done', 'failed'))` | `'queued'` | Status proses ekspor PDF. |
| `mode` | `TEXT` | `NOT NULL` | `'client_print'` | Metode ekspor (`server_playwright` atau `client_print`). |
| `output_pdf_path` | `TEXT` | `NULL` | `NULL` | Path file PDF hasil di `./storage/exports/` (jika `server_playwright`). |
| `page_count` | `INTEGER` | `NOT NULL` | `0` | Jumlah halaman A4 yang digabungkan. |
| `error_message` | `TEXT` | `NULL` | `NULL` | Pesan error jika status `'failed'`. |
| `created_at` | `TEXT` | `NOT NULL` | `CURRENT_TIMESTAMP` | Waktu job dibuat. |
| `finished_at` | `TEXT` | `NULL` | `NULL` | Waktu job selesai. |

## DDL Referensi

```sql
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
```
