# API-SPEC-08: `POST /api/projects/:id/ai-brief`

- **Klasifikasi**: `Entity`
- **Source File (Target)**: `src/routes/api/projects/[id]/ai-brief/+server.js`
- **Deskripsi**: Men-generate draf multi-halaman bertipe **`grid`** (`layout_mode: 'grid'`) menggunakan `vqfagent` (jika `VQFAGENT_URL` diset) atau generator Grid deterministik lokal, lalu menyimpan ke SQLite.

## Request Body
```json
{
  "topic": "Workbook Riset Konten Creator",
  "productType": "workbook",
  "pageCount": 3,
  "orientationMode": "mixed"
}
```

## Response (`200 OK`)
```json
{
  "source": "local_grid_engine",
  "project": { "id": "proj_...", "pages": [ ... ] }
}
```
