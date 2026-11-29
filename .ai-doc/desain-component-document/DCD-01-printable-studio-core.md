# DCD-01: Printable Studio Core (`printable-studio-core`)

> **Dokumen**: `DCD-01-printable-studio-core.md`  
> **Level**: Detailed Component Design  
> **Referensi SCD**: [SCD-01-printable-studio-core.md](../plan/component/SCD-01-printable-studio-core.md)  
> **Status**: `Approved — Baseline Implementasi`  
> **Tanggal**: `2026-11-29`

---

## 1. Object Identification (Boundary, Control, Entity)

| Kategori | Nama Objek | Lokasi / Target Modul | Tanggung Jawab |
|---|---|---|---|
| **Boundary** | `StudioWorkspaceView` | `src/routes/+page.svelte` | Antarmuka 3-panel ala Canva dengan tema *The Mend Assembly*, mengelola interaksi kanvas `freeform` & `grid`, multi-page strip, dan inspector. |
| **Boundary** | `ThreeStudioPanel` | `src/lib/components/ThreeStudio.svelte` | Viewport WebGL Three.js interaktif (fallback 2D) untuk memutar/mewarnai objek 3D dan mengambil snapshot PNG. |
| **Boundary** | `PrintDocumentView` | `src/routes/print/[projectId]/+page.svelte` | Halaman SSR bersih khusus render A4 Portrait/Landscape (`@page` rules) untuk cetak/ekspor 1 PDF multi-halaman. |
| **Control** | `DatabaseManager` | `src/lib/server/db.js` | Inisialisasi SQLite (`WAL` mode, `foreign_keys = ON`), migrasi 5 tabel, seeding frame & proyek demo, serta query transaksional. |
| **Control** | `GridLayoutEngine` | `src/lib/server/grid.js` | Pembuatan & validasi struktur Grid (Portrait 8 rows × 1–2 cols, Landscape 6 rows × 1–3 cols, penomoran kiri-atas `order: 1..n`). |
| **Control** | `AIBriefService` | `src/lib/server/ai-brief.js` | Integrasi `vqfagent` via HTTP atau fallback generator Grid lokal (*Grid-First*). |
| **Control** | `PdfExportQueue` | `src/lib/server/pdf-export.js` | Antrean 1-job untuk pencatatan `export_jobs` dan orkestrasi ekspor 1 PDF (*Hybrid Strategy*). |
| **Entity** | `projects`, `pages`, `assets`, `frame_templates`, `export_jobs` | SQLite (`./storage/printable-studio.db`) | Skema data persisten sesuai [ERD-overview.md](../desain-database-document/ERD-overview.md). |
| **Entity** | `GET /api/projects`, `POST /api/projects`, `GET/PATCH/DELETE /api/projects/:id`, `GET /api/frames`, `POST /api/projects/:id/assets`, `POST /api/projects/:id/ai-brief`, `POST /api/projects/:id/export`, `GET /api/assets/:filename` | `src/routes/api/**/+server.js` | 10 kontrak REST API endpoint sesuai [daftar-endpoint.md](../rest-api-doc/daftar-endpoint.md). |

---

## 2. Detail Use Case

### UC-01 & UC-02: Kelola Proyek, Multi-Halaman A4, & Dual-Canvas (`freeform` / `grid`)
- **Pre-condition**: Server SvelteKit berjalan dan SQLite terinisialisasi.
- **Normal Flow**:
  1. Browser memuat daftar proyek (`GET /api/projects`) dan detail proyek aktif (`GET /api/projects/:id`).
  2. Creator dapat menambah halaman A4 (`portrait` atau `landscape`), mengganti `layout_mode` (`freeform` ↔ `grid`), mengubah jumlah kolom tiap baris grid, mengatur `borderWidth` (`0`/`1`/`2`) & `borderRadius` (`square`/`rounded`), atau menggeser/mengedit elemen di mode `freeform`.
  3. Setiap perubahan men-trigger *debounced auto-save* (`PATCH /api/projects/:id`) dalam 1 transaksi SQLite.
- **Exception Flow**: Jika `PATCH` gagal (mis. JSON tidak valid), server membatalkan transaksi (*rollback*) dan mengembalikan HTTP `400`/`500`.

### UC-04: Buat & Tempel Aset Grafis 3D Three.js
- **Normal Flow**:
  1. `ThreeStudioPanel` merender objek 3D dengan `preserveDrawingBuffer: true`.
  2. Saat user klik *Stamp to Page*, dataURL PNG dikirim ke `POST /api/projects/:id/assets`.
  3. Server menyimpan file ke `./storage/assets/<id>.png`, mencatat ke tabel `assets`, dan mengembalikan URL `/api/assets/<id>.png`.
  4. Client menyisipkan URL tersebut ke elemen kanvas `freeform` atau ke dalam `imageSrc` cell `grid` yang sedang dipilih.

### UC-05: Generate Draf Halaman via AI Brief (Grid-First)
- **Normal Flow**:
  1. User mengisi topik, tipe produk, jumlah halaman, dan mode orientasi di tab *AI Brief*.
  2. `POST /api/projects/:id/ai-brief` memanggil `AIBriefService` untuk menghasilkan halaman-halaman bertipe `grid` beserta `frame_template_id` dan `background_color`.
  3. Hasil disimpan ke tabel `pages` dalam transaksi SQLite dan langsung tampil di studio.

### UC-06: Export 1 PDF Multi-Halaman
- **Normal Flow**:
  1. User klik **Export 1 PDF →**.
  2. `POST /api/projects/:id/export` masuk ke `PdfExportQueue` (maksimal 1 job aktif per waktu), mencatat ke `export_jobs`.
  3. Route `/print/[projectId]` merender seluruh halaman sesuai urutan `sort_order`, ukuran A4 Portrait/Landscape (`@page`), CSS frame, dan OKLCH background untuk dicetak menjadi 1 PDF.

---

## 3. Business Rules

1. **Grid Portrait**: Maksimal **8 rows** (`rowIndex: 0..7`); setiap row hanya boleh memiliki `1` atau `2` kolom.
2. **Grid Landscape**: Maksimal **6 rows** (`rowIndex: 0..5`); setiap row boleh memiliki `1`, `2`, atau `3` kolom.
3. **Penomoran Grid**: Nomor urut cell (`order`) dihitung berurutan mulai `1` dari kiri atas (`row 0, col 0`) ke kanan bawah.
4. **Styling Cell Mandiri**: Setiap cell memiliki `borderWidth` (`0`, `1`, `2`) dan `borderRadius` (`'square'` | `'rounded'`) sendiri.
5. **Single-Job PDF Queue**: Tidak boleh ada lebih dari 1 proses ekspor PDF server berjalan bersamaan untuk menjaga stabilitas RAM.

---

## 4. Sequence Diagram (Auto-Save & Export 1 PDF)

```mermaid
sequenceDiagram
    actor Creator
    participant UI as StudioWorkspaceView (Boundary)
    participant API as /api/projects/:id (Entity)
    participant DB as DatabaseManager (Control)
    participant Print as /print/:id (Boundary)

    Creator->>UI: Edit Grid Cell / Tambah Halaman A4
    UI->>API: PATCH /api/projects/:id (JSON pages)
    API->>DB: BEGIN TRANSACTION -> Update project & pages -> COMMIT
    DB-->>API: OK
    API-->>UI: 200 OK (Project synced)

    Creator->>UI: Klik "Export 1 PDF"
    UI->>API: POST /api/projects/:id/export
    API->>DB: INSERT export_jobs (status=done)
    API-->>UI: { printUrl: "/print/:id?autoprint=1" }
    UI->>Print: Buka halaman cetak A4 Portrait/Landscape
```
