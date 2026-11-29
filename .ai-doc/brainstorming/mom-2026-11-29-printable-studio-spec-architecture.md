# Minutes of Meeting — Brainstorming Session

| Field | Value |
|-------|-------|
| **Tanggal** | 2026-11-29 |
| **Waktu** | 19:30 - 20:31 UTC |
| **Topik Utama** | Product Specification & Technical Architecture — Printable Studio (`vqf-dp-maker`) |
| **Area** | Feature / Release |
| **Moderator** | Sherin ✋ (Eksploratif) |
| **Peserta** | User + Melon 🏗️ (`technical-architect`), Sultan ⚙️ (`senior-backend-engineer`), Bernadya ✨ (`creative-visionary`), Nindi 🔬 (`problem-solver`), Lugi 📊 (`data-specialist`) *(tanpa Sato)* |
| **Teknik** | What If Scenarios, Role Playing, First Principles, Mind Mapping, Resource Constraints |

---

## Agenda
- Sub-Topik 1: Product Specification & MVP Scope
- Sub-Topik 2: User Flow & Workspace Experience
- Sub-Topik 3: System Architecture & Tech Stack
- Sub-Topik 4: Database Schema & Data Model (SQLite)
- Sub-Topik 5: Development Roadmap & Milestones

---

## Ringkasan Diskusi

### 1. Product Specification & MVP Scope
**Jumlah ide:** 4 (4 Approved, 0 Rejected)

**Ide utama:**
- `[Ide #1]` Hybrid AI-Brief + Canva-Style Canvas (Bernadya ✨)
- `[Ide #2]` Three.js "3D Snapshot Sticker" di panel aset kiri (Bernadya ✨)
- `[Ide #3]` Batasan MVP A4 Portrait (`210×297mm`) & Landscape (`297×210mm`) multi-halaman ke 1 PDF (Melon 🏗️)
- `[Ide #4]` CSS Frame Preset Library murni CSS agar tajam saat cetak PDF (Nindi 🔬)

**Keputusan:**
- ✅ Target pengguna adalah **Creator** dengan *experience* **Hybrid** (AI + Manual) dan *product scope* **All**, referensi interaksi ala **Canva**.
- ✅ Mode akses awal: **Single-user / auth-agnostic** (tanpa *login wall* di fase awal).
- ✅ Design System UI mengadopsi [the-mend-assembly/design.md](file:///home/vqfat/workspace/private-info/design/the-mend-assembly/design.md) (editorial broadsheet / risograph tactile aesthetic, palet OKLCH, tipografi `Big Shoulders Display` + `Fraunces` + `Spline Sans Mono`).
- ✅ Format output awal dikunci ke **1 file PDF** gabungan dari multi-halaman **A4 Portrait & Landscape**, mendukung **CSS Frame Template** dan **Page Background Color**.

**Next steps:**
- [ ] Jadikan spesifikasi di atas sebagai baseline `project-overview.md` saat user meminta penyusunan dokumen overview.

### 2. User Flow & Workspace Experience
**Jumlah ide:** 5 (5 Approved, 0 Rejected)

**Ide utama:**
- `[Ide #5]` Dual-Entry Onboarding: AI Brief vs Blank A4 Sheet (Bernadya ✨)
- `[Ide #6]` 3D-to-Sticker Inspector di panel kiri dengan Three.js (Bernadya ✨)
- `[Ide #7]` Live CSS Frame & Paper Tone Switcher di panel kanan + Apply to All (Nindi 🔬)
- `[Ide #8]` Multi-Page Strip & Unified 1-PDF Export di bagian bawah (Sultan ⚙️)
- `[Ide #9]` Pembuatan HTML Mockup awal untuk validasi visual sebelum implementasi (Bernadya ✨ / User)

**Keputusan:**
- ✅ Mockup HTML interaktif awal telah disetujui, didokumentasikan di [L-001-Rencana-Mockup-HTML-Printable-Studio.md](file:///home/vqfat/workspace/riset/vqf-dp-maker/.ai-doc/lampiran/L-001-Rencana-Mockup-HTML-Printable-Studio.md), dieksekusi di `mockup/`, dan dijalankan di port `2087` (Opsi B).

**Next steps:**
- [ ] Gunakan tata letak 3-panel dari mockup sebagai acuan implementasi UI SvelteKit.

### 3. System Architecture & Tech Stack
**Jumlah ide:** 3 (3 Approved, 0 Rejected)

**Ide utama:**
- `[Ide #10]` Arsitektur 2-Unit Sederhana: Studio Web App Monolith + External AI Engine `vqfagent` (Melon 🏗️)
- `[Ide #11]` Server-Side Headless Chromium (Playwright) + `pdf-lib` untuk 1 PDF A4 campuran Portrait & Landscape (Sultan ⚙️)
- `[Ide #12]` Hybrid PDF Strategy: Client Quick Preview + Server Deterministic Render, aset Three.js disimpan sebagai PNG lokal sebelum ekspor (Nindi 🔬)

**Keputusan:**
- ✅ Tech Stack Web Monolith: **SvelteKit (`adapter-node`)** (dipilih karena paling *lightweight*, bebas *Virtual DOM overhead*, integrasi Three.js & CSS murni yang natural).
- ✅ PDF Engine: **Hybrid (Client `@media print` untuk preview cepat + Server Playwright & `pdf-lib` dengan antrean 1-job untuk export 1 PDF final)**.
- ✅ AI Brief Engine: **`vqfagent`** (external AI daemon via HTTP, selaras dengan pola `vqf-website-factory-system`).

**Next steps:**
- [ ] Siapkan C4 / SCD saat masuk fase perencanaan komponen teknis.

### 4. Database Schema & Data Model (SQLite)
**Jumlah ide:** 3 (3 Approved, 0 Rejected)

**Ide utama:**
- `[Ide #13]` 5 Tabel Inti SQLite (*Hybrid Relational + JSON*): `projects`, `pages`, `assets`, `frame_templates`, `export_jobs` (Lugi 📊)
- `[Ide #14]` SQLite `WAL` Mode + File-System Asset Storage di `./storage/assets/` dan `./storage/exports/` (Sultan ⚙️)
- `[Ide #15]` `elements_json` per halaman (dilengkapi `schema_version` & transaksi saat *reorder*) untuk menghindari N+1 query (Melon 🏗️ + Nindi 🔬)

**Keputusan:**
- ✅ Database fase awal menggunakan **SQLite** dengan 5 tabel inti, `WAL` mode, dan penyimpanan biner PNG/PDF di filesystem lokal.

**Next steps:**
- [ ] Turunkan skema 5 tabel ke `desain-database-document/` (`DD-*` & `ERD-overview.md`) saat diminta user sebelum migrasi kode.

### 5. Development Roadmap & Milestones
**Jumlah ide:** 4 (4 Approved, 0 Rejected)

**Ide utama:**
- `[Ide #16]` Phase 1 — Foundation & Core Studio: SvelteKit + SQLite + Design System *The Mend Assembly* + Multi-Page A4 + CSS Frame + Bg Color + Grid Layout System (Melon 🏗️)
- `[Ide #17]` Phase 2 — Three.js 3D Asset Studio + Deterministic 1-PDF Engine via Playwright & `pdf-lib` (Sultan ⚙️)
- `[Ide #18]` Phase 3 — Hybrid AI Brief (`vqfagent`) & Product Scope Expansion (Bernadya ✨)
- `[Ide #19]` Sistem Grid Workbook & AI-Friendly Container: Portrait `8 rows` (`1–2 cols/row`), Landscape `6 rows` (`1–3 cols/row`), urutan kiri-atas, border cell (`0`/tipis/tebal) & corner (`square`/`rounded`) (User + Nindi 🔬)

**Keputusan:**
- ✅ Roadmap 3 fase disetujui.
- ✅ Fitur AI (`vqfagent`) di fase awal difokuskan khusus untuk men-generate halaman bertipe **Grid** (`layout_mode: 'grid'`) agar deterministik dan rapi.

**Next steps:**
- [ ] Lanjutkan ke penyusunan `project-overview.md` atau SCD komponen Phase 1 sesuai arahan user berikutnya.

---

## Action Items

| # | Item | Owner | Deadline | Status |
|---|---|---|---|---|
| 1 | Review akhir hasil mockup HTML di port `2087` | User | Selesai / Berjalan | ⬜ |
| 2 | Penyusunan `project-overview.md` (jika diminta eksplisit) | AI Documentor | Berikutnya | ⬜ |
| 3 | Penyusunan `SCD` & `DD-*` untuk Phase 1 (SvelteKit + SQLite + Grid System) | Tim / AI Documentor | Sebelum Implementasi | ⬜ |

## Catatan Tambahan
- Seluruh 19 ide yang muncul selama sesi tercatat dengan status `approved` (0 `rejected`, 0 `modified`).
- Pengaktifan **TDD Add-On** bersifat *discretionary / on-request* dan akan dikonfirmasi ulang ke user saat implementasi kode dimulai.

---
*Generated by AI Documentor — Brainstorming Add-On*
