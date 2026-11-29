# DD-04: Tabel `frame_templates`

> **Database**: SQLite (`./storage/printable-studio.db`)  
> **Deskripsi**: Katalog preset bingkai halaman berbasis CSS murni (*CSS-only Frame Templates*).

## Definisi Kolom

| Kolom | Tipe SQLite | Constraint | Default | Keterangan |
|---|---|---|---|---|
| `id` | `TEXT` | `PRIMARY KEY` | — | ID unik frame (`frm_...`). |
| `slug` | `TEXT` | `NOT NULL, UNIQUE` | — | Identifier CSS (`none`, `riso-double`, `crop-marks`, `hairline-editorial`, `poster-slab`, `broadsheet-columns`). |
| `name` | `TEXT` | `NOT NULL` | — | Nama tampilan pada Inspector UI. |
| `css_class` | `TEXT` | `NOT NULL` | — | Nama class CSS yang diterapkan ke `.a4-frame-layer`. |
| `css_code` | `TEXT` | `NOT NULL` | `''` | Cuplikan/referensi deklarasi CSS frame. |
| `is_builtin` | `INTEGER` | `NOT NULL` | `1` | `1` untuk preset bawaan sistem, `0` untuk kustom. |
| `created_at` | `TEXT` | `NOT NULL` | `CURRENT_TIMESTAMP` | Timestamp pembuatan record. |

## DDL Referensi

```sql
CREATE TABLE IF NOT EXISTS frame_templates (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  css_class TEXT NOT NULL,
  css_code TEXT NOT NULL DEFAULT '',
  is_builtin INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
```
