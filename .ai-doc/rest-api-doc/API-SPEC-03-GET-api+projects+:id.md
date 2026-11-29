# API-SPEC-03: `GET /api/projects/:id`

- **Klasifikasi**: `Entity`
- **Source File (Target)**: `src/routes/api/projects/[id]/+server.js`
- **Deskripsi**: Mengambil satu proyek lengkap dengan daftar `pages` (urut `sort_order ASC`) dan `assets`.

## Response (`200 OK` / `404 Not Found`)
```json
{
  "project": {
    "id": "proj_demo_01",
    "title": "Zine & Planner Riso Edition",
    "product_type": "workbook",
    "pages": [ ... ],
    "assets": [ ... ]
  }
}
```
