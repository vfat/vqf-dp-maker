# API-SPEC-01: `GET /api/projects`

- **Klasifikasi**: `Entity`
- **Source File (Target)**: `src/routes/api/projects/+server.js`
- **Deskripsi**: Mengambil daftar proyek di SQLite urut `updated_at DESC` beserta jumlah halamannya.

## Request
- **Query Params**: Tidak ada.

## Response (`200 OK`)
```json
{
  "projects": [
    {
      "id": "proj_demo_01",
      "title": "Zine & Planner Riso Edition",
      "product_type": "workbook",
      "page_count": 2,
      "updated_at": "2026-11-29 20:35:00"
    }
  ]
}
```
