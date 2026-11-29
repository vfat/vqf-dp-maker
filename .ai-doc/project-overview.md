# Project Overview — `vqf-dp-maker` (Printable Studio)

> **Sistem**: `vqf-dp-maker` — Printable Studio (Webapp Pembuat Produk Digital A4 Multi-Halaman)  
> **Status**: Dokumen Perencanaan Global Sistem (Baseline Hasil Meeting `2026-11-29`)  
> **Dasar Analisis**: [MoM 2026-11-29](brainstorming/mom-2026-11-29-printable-studio-spec-architecture.md), [L-001](lampiran/L-001-Rencana-Mockup-HTML-Printable-Studio.md), dan [the-mend-assembly/design.md](../../../private-info/design/the-mend-assembly/design.md)  
> **Tanggal**: `2026-11-29`

---

## 1. Problem Statement

*Creator* produk digital (pembuat *workbook*, *planner*, *zine*, *worksheet*, dan *poster*) membutuhkan alat yang memadukan **kecepatan otomasi AI** dengan **fleksibilitas editor visual ala Canva** khusus untuk produk siap cetak/unduh PDF:
1. Editor desain umum sering kali terlalu bebas koordinatnya untuk di-generate secara rapi oleh AI (menyebabkan teks tumpang-tindih atau keluar margin).
2. Aset grafis 3D yang unik biasanya memerlukan software eksternal terpisah sebelum bisa ditempel ke dokumen.
3. Bingkai halaman (*frame*) berbasis gambar raster sering pecah saat diekspor ke PDF, sedangkan bingkai berbasis CSS murni lebih ringan dan tajam.

**`vqf-dp-maker` (Printable Studio)** hadir sebagai webapp *hybrid* (AI + manual) yang terinspirasi pola pabrik otomatis `vqf-website-factory-system`, namun ditujukan untuk menghasilkan **produk digital multi-halaman A4 (Portrait & Landscape)** dengan **CSS Frame Template**, **Page Background Color**, **aset grafis 3D Three.js**, **Sistem Grid Workbook AI-Friendly**, dan ekspor gabungan menjadi **1 file PDF**.

---

## 2. Target Users & Stakeholders

- **Creator (Single-User / Auth-Agnostic Fase Awal)**: Pengguna utama yang membuat, menyusun, mengedit, dan mengekspor produk digital multi-halaman A4 ke PDF tanpa hambatan *login wall* di fase awal.
- **End-Consumers / Pembeli Produk Digital** *(Tidak langsung berinteraksi dengan webapp pada MVP)*: Pembaca atau pengguna akhir file PDF A4 hasil ekspor.

---

## 3. Assumptions & Keputusan Arsitektur Terkunci

1. **Stack Monolith Ringan**: **SvelteKit (`@sveltejs/adapter-node`)** melayani UI Studio, REST API (`+server.js`), dan route cetak `/print/[projectId]` dalam satu proses Node.js.
2. **Penyimpanan Lokal Fase Awal**: **SQLite** (`better-sqlite3`, `WAL` mode, `foreign_keys = ON`) dengan arsitektur *Hybrid Relational + JSON* (`5 tabel inti`), disertai penyimpanan file aset PNG & PDF di `./storage/`.
3. **Design System**: Mengadopsi [the-mend-assembly/design.md](../../../private-info/design/the-mend-assembly/design.md) (palet OKLCH *warm bone newsprint*, *oxidised iron ink*, *riso vermilion*, *mineral teal*, tipografi `Big Shoulders Display`, `Fraunces`, dan `Spline Sans Mono`).
4. **Dual-Canvas (Freeform + Grid System)**:
   - Mode **`freeform`**: kanvas bebas ala Canva (*drag*, *resize*, *inline text edit*, tempel stiker 3D).
   - Mode **`grid`** *(fokus utama AI fase awal)*: A4 Portrait **8 rows** (`1–2 cols/row`), A4 Landscape **6 rows** (`1–3 cols/row`), dihitung dari kiri atas ke kanan bawah, tiap cell memiliki kontrol border (`0`, `1px`, `2px`) dan sudut (`square` vs `rounded`).
5. **Hybrid PDF Strategy (Opsi 2B)**: Client `@media print` untuk *quick preview*, serta pipeline server `/print/[projectId]` + antrean 1-job untuk *deterministic export* (menggunakan Playwright + `pdf-lib` bila browser headless tersedia di host, atau *graceful fallback* ke `/print/[projectId]` jika belum terpasang).
6. **External AI Core (`vqfagent`)**: Komunikasi HTTP opsional via `VQFAGENT_URL` dengan fallback generator *Grid-First* lokal agar alur *hybrid* tetap dapat diuji di lingkungan tanpa daemon AI aktif.

---

## 4. C4 Architecture Diagrams

### 4.1 C4 Level 1 — System Context
```mermaid
flowchart LR
    Creator["👤 Creator<br/>(Single-User / Auth-Agnostic)"] -->|"Susun halaman A4, atur Grid/Freeform,<br/>stamp 3D Three.js, jalankan AI Brief, Export 1 PDF"| Studio["🖨️ Printable Studio<br/>(SvelteKit Monolith)"]
    Studio <-->|"Simpan proyek, halaman, aset, job PDF"| DB[("🗄️ SQLite + Local Storage<br/>(WAL Mode + ./storage/)")]
    Studio <-->|"Generate draf Grid JSON via AI Brief"| VQF["🤖 vqfagent<br/>(External AI / Local Fallback)"]
```

### 4.2 C4 Level 2 — Container Diagram
```mermaid
flowchart TB
    Browser["🌐 Browser Studio UI<br/>(SvelteKit Client + Three.js WebGL + Pointer Canvas)"]
    Server["⚙️ SvelteKit Node Server<br/>(API Routes + SSR /print/:id + Export Queue)"]
    SQLite[("🗄️ SQLite DB<br/>(5 Tabel: projects, pages, assets, frame_templates, export_jobs)")]
    FS["📁 Local Filesystem<br/>(./storage/assets/*.png, ./storage/exports/*.pdf)"]
    VQF["🤖 vqfagent / Local Grid Generator"]

    Browser <-->|"REST JSON /api/*"| Server
    Browser -->|"Quick Print /print/:id"| Server
    Server <-->|"better-sqlite3"| SQLite
    Server <-->|"Read/Write PNG & PDF"| FS
    Server <-->|"HTTP JSON (VQFAGENT_URL)"| VQF
```

---

## 5. Development Roadmap (3 Fase)

1. **Phase 1 — Foundation & Core Studio (MVP-1)**: Setup SvelteKit + SQLite (5 tabel), Design System *The Mend Assembly*, Multi-Page A4 Portrait/Landscape, 6 CSS Frame Templates, Page Background Color, Freeform Canvas, dan **Grid Layout System**.
2. **Phase 2 — Three.js 3D Studio & Hybrid 1-PDF Export (MVP-2)**: Integrasi Three.js lokal (`three`), simpan PNG ke `./storage/assets/`, dan pipeline ekspor 1 PDF multi-halaman (`/print/[projectId]` + `pdf-lib`/Playwright).
3. **Phase 3 — Hybrid AI Brief (`vqfagent`) & Product Scope Expansion**: Generator AI *Grid-First* untuk menyusun *workbook/planner/zine* otomatis dari brief creator dan perluasan katalog template.
