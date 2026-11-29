# API-SPEC-04: `PATCH /api/projects/:id`

- **Klasifikasi**: `Entity`
- **Source File (Target)**: `src/routes/api/projects/[id]/+server.js`
- **Deskripsi**: Memperbarui metadata proyek dan menyinkronkan seluruh daftar `pages` (`sort_order`, `orientation`, `frame_template_id`, `background_color`, `elements_json`) secara atomik dalam 1 transaksi SQLite.

## Request Body
```json
{
  "title": "Judul Baru",
  "product_type": "workbook",
  "pages": [
    {
      "id": "page_1",
      "sort_order": 0,
      "orientation": "portrait",
      "frame_template_id": "poster-slab",
      "background_color": "oklch(94% 0.012 85)",
      "data": { "schema_version": 1, "layout_mode": "grid", "elements": [], "grid": { "rows": [] } }
    }
  ]
}
```

## Response (`200 OK`)
Mengembalikan objek proyek terbaru seperti pada `GET /api/projects/:id`.
