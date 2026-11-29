# API-SPEC-10: `GET /api/assets/:filename`

- **Klasifikasi**: `Entity`
- **Source File (Target)**: `src/routes/api/assets/[filename]/+server.js`
- **Deskripsi**: Menyajikan file gambar PNG aset lokal dari `./storage/assets/` dengan validasi *path traversal* agar dapat dirender di kanvas studio maupun halaman cetak `/print/:id`.

## Response (`200 OK` / `404 Not Found`)
- `Content-Type: image/png` (atau `image/webp` / `application/pdf` bila dari `./storage/exports/` via parameter yang tervalidasi).
