# DD-02: Tabel `pages`

> **Database**: SQLite (`./storage/printable-studio.db`)  
> **Deskripsi**: Menyimpan konfigurasi tiap halaman A4, termasuk orientasi, frame CSS, warna latar, dan payload JSON isi kanvas (`freeform` maupun `grid`).

## Definisi Kolom

| Kolom | Tipe SQLite | Constraint | Default | Keterangan |
|---|---|---|---|---|
| `id` | `TEXT` | `PRIMARY KEY` | — | ID unik halaman. |
| `project_id` | `TEXT` | `NOT NULL, FK -> projects(id) ON DELETE CASCADE` | — | Relasi ke proyek induk. |
| `sort_order` | `INTEGER` | `NOT NULL` | `0` | Urutan halaman (0-based), diperbarui dalam transaksi saat *reorder*. |
| `page_size` | `TEXT` | `NOT NULL` | `'A4'` | Ukuran kertas standar (MVP terkunci `'A4'`). |
| `orientation` | `TEXT` | `NOT NULL, CHECK (orientation IN ('portrait', 'landscape'))` | `'portrait'` | Orientasi halaman A4. |
| `frame_template_id` | `TEXT` | `NOT NULL` | `'none'` | Slug `frame_templates` yang aktif pada halaman. |
| `background_color` | `TEXT` | `NOT NULL` | `'oklch(94% 0.012 85)'` | Warna latar halaman (OKLCH atau Hex). |
| `elements_json` | `TEXT` | `NOT NULL` | `'{}'` | JSON versi `schema_version: 1` untuk mode `freeform` & `grid`. |
| `created_at` | `TEXT` | `NOT NULL` | `CURRENT_TIMESTAMP` | Timestamp pembuatan halaman. |
| `updated_at` | `TEXT` | `NOT NULL` | `CURRENT_TIMESTAMP` | Timestamp pembaruan terakhir. |

## Kontrak Struktur `elements_json` (`schema_version: 1`)

```json
{
  "schema_version": 1,
  "layout_mode": "freeform | grid",
  "elements": [
    {
      "id": "el_1",
      "type": "text | graphic",
      "x": 80,
      "y": 110,
      "width": 520,
      "text": "...",
      "font": "display | body | mono",
      "fontSize": 48,
      "color": "#2b251f",
      "uppercase": true,
      "ghost": false,
      "src": "/api/assets/ast_xxx.png",
      "rotation": 0
    }
  ],
  "grid": {
    "rows": [
      {
        "rowIndex": 0,
        "cols": 2,
        "cells": [
          {
            "id": "cell_0_0",
            "order": 1,
            "title": "Prompt / Judul Cell",
            "content": "Isi catatan atau instruksi workbook...",
            "imageSrc": null,
            "borderWidth": 2,
            "borderRadius": "square"
          }
        ]
      }
    ]
  }
}
```

- **Aturan Grid Portrait**: Maksimal **8 rows**, masing-masing `cols` bernilai `1` atau `2`.
- **Aturan Grid Landscape**: Maksimal **6 rows**, masing-masing `cols` bernilai `1`, `2`, atau `3`.
- **Urutan Cell (`order`)**: Dihitung berurutan mulai `1` dari kiri atas ke kanan bawah.

## DDL Referensi

```sql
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
```
