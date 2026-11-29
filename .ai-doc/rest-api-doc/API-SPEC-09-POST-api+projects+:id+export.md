# API-SPEC-09: `POST /api/projects/:id/export`

- **Klasifikasi**: `Entity`
- **Source File (Target)**: `src/routes/api/projects/[id]/export/+server.js`
- **Deskripsi**: Membuat record `export_jobs` pada SQLite melalui antrean 1-job untuk menghasilkan 1 file PDF A4 gabungan (via Playwright + `pdf-lib` jika headless browser tersedia, atau mengembalikan `printUrl: /print/:id` pada mode `client_print`).

## Request Body
```json
{
  "preferServer": false
}
```

## Response (`200 OK`)
```json
{
  "job": {
    "id": "exp_123",
    "status": "done",
    "mode": "client_print",
    "page_count": 2,
    "printUrl": "/print/proj_demo_01?autoprint=1",
    "downloadUrl": null
  }
}
```
