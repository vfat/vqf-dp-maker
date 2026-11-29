# Katalog Endpoint REST API — `vqf-dp-maker`

> **Aturan Konstitusi**:
> - **1 Endpoint = 1 Berkas** (Anti-Bundling): `API-SPEC-<No>-<METHOD>-<path_di-encode_+>.md`
> - **Klasifikasi DDD**: Seluruh REST API Endpoint diklasifikasikan sebagai **`Entity`**, bukan `Boundary`.

| No | Method | Path | Ringkasan | File Spesifikasi |
|---|---|---|---|---|
| 01 | `GET` | `/api/projects` | Ambil daftar proyek produk digital | [API-SPEC-01-GET-api+projects.md](API-SPEC-01-GET-api+projects.md) |
| 02 | `POST` | `/api/projects` | Buat proyek baru beserta halaman awal | [API-SPEC-02-POST-api+projects.md](API-SPEC-02-POST-api+projects.md) |
| 03 | `GET` | `/api/projects/:id` | Ambil detail proyek, semua halaman, dan aset | [API-SPEC-03-GET-api+projects+:id.md](API-SPEC-03-GET-api+projects+:id.md) |
| 04 | `PATCH` | `/api/projects/:id` | Simpan judul proyek & sinkronisasi seluruh halaman (transaksi SQLite) | [API-SPEC-04-PATCH-api+projects+:id.md](API-SPEC-04-PATCH-api+projects+:id.md) |
| 05 | `DELETE` | `/api/projects/:id` | Hapus proyek beserta halaman & aset terkait | [API-SPEC-05-DELETE-api+projects+:id.md](API-SPEC-05-DELETE-api+projects+:id.md) |
| 06 | `GET` | `/api/frames` | Ambil daftar CSS Frame Templates dari SQLite | [API-SPEC-06-GET-api+frames.md](API-SPEC-06-GET-api+frames.md) |
| 07 | `POST` | `/api/projects/:id/assets` | Simpan snapshot PNG Three.js ke `./storage/assets/` & tabel `assets` | [API-SPEC-07-POST-api+projects+:id+assets.md](API-SPEC-07-POST-api+projects+:id+assets.md) |
| 08 | `POST` | `/api/projects/:id/ai-brief` | Generate halaman bertipe `grid` via `vqfagent` / fallback lokal | [API-SPEC-08-POST-api+projects+:id+ai-brief.md](API-SPEC-08-POST-api+projects+:id+ai-brief.md) |
| 09 | `POST` | `/api/projects/:id/export` | Buat job ekspor 1 PDF multi-halaman (antrean 1-job) | [API-SPEC-09-POST-api+projects+:id+export.md](API-SPEC-09-POST-api+projects+:id+export.md) |
| 10 | `GET` | `/api/assets/:filename` | Sajikan file gambar PNG aset lokal dari `./storage/assets/` | [API-SPEC-10-GET-api+assets+:filename.md](API-SPEC-10-GET-api+assets+:filename.md) |
