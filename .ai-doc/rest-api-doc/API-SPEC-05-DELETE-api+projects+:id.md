# API-SPEC-05: `DELETE /api/projects/:id`

- **Klasifikasi**: `Entity`
- **Source File (Target)**: `src/routes/api/projects/[id]/+server.js`
- **Deskripsi**: Menghapus proyek beserta seluruh `pages`, `assets`, dan `export_jobs` terkait via `ON DELETE CASCADE`.

## Response (`200 OK` / `404 Not Found`)
```json
{
  "deleted": true,
  "id": "proj_abc123"
}
```
