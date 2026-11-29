# API-SPEC-06: `GET /api/frames`

- **Klasifikasi**: `Entity`
- **Source File (Target)**: `src/routes/api/frames/+server.js`
- **Deskripsi**: Mengambil katalog CSS Frame Templates (`frame_templates`) yang tersedia di SQLite.

## Response (`200 OK`)
```json
{
  "frames": [
    { "id": "frm_1", "slug": "none", "name": "None", "css_class": "frame-none", "is_builtin": 1 },
    { "id": "frm_2", "slug": "riso-double", "name": "Riso Double", "css_class": "frame-riso-double", "is_builtin": 1 }
  ]
}
```
