# API-SPEC-02: `POST /api/projects`

- **Klasifikasi**: `Entity`
- **Source File (Target)**: `src/routes/api/projects/+server.js`
- **Deskripsi**: Membuat proyek baru beserta minimal 1 halaman awal (`freeform` atau `grid`) di dalam transaksi SQLite.

## Request Body
```json
{
  "title": "Workbook Riset Q1",
  "product_type": "workbook",
  "orientation": "portrait",
  "layout_mode": "grid"
}
```

## Response (`201 Created`)
```json
{
  "project": {
    "id": "proj_abc123",
    "title": "Workbook Riset Q1",
    "product_type": "workbook",
    "pages": [ ... ]
  }
}
```
