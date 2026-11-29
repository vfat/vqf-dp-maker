# DD-01: Tabel `projects`

> **Database**: SQLite (`./storage/printable-studio.db`)  
> **Deskripsi**: Menyimpan metadata proyek produk digital milik *creator*.

## Definisi Kolom

| Kolom | Tipe SQLite | Constraint | Default | Keterangan |
|---|---|---|---|---|
| `id` | `TEXT` | `PRIMARY KEY` | — | ID unik proyek (mis. `proj_<nanoid/uuid>`). |
| `title` | `TEXT` | `NOT NULL` | `'Untitled Printable'` | Judul produk digital. |
| `product_type` | `TEXT` | `NOT NULL` | `'zine'` | Kategori produk (`planner`, `zine`, `workbook`, `poster`, `custom`). |
| `ai_brief_json` | `TEXT` | `NULL` | `NULL` | Payload JSON brief terakhir yang digunakan untuk generate halaman AI. |
| `owner_id` | `TEXT` | `NOT NULL` | `'local'` | Penanda pemilik (*single-user / auth-agnostic* di fase awal). |
| `created_at` | `TEXT` | `NOT NULL` | `CURRENT_TIMESTAMP` | Timestamp ISO-8601 pembuatan proyek. |
| `updated_at` | `TEXT` | `NOT NULL` | `CURRENT_TIMESTAMP` | Timestamp ISO-8601 pembaruan terakhir. |

## DDL Referensi

```sql
CREATE TABLE IF NOT EXISTS projects (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL DEFAULT 'Untitled Printable',
  product_type TEXT NOT NULL DEFAULT 'zine',
  ai_brief_json TEXT,
  owner_id TEXT NOT NULL DEFAULT 'local',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
```
