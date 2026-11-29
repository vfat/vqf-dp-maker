# SCD-01: Printable Studio Core (`printable-studio-core`)

> **Dokumen**: `SCD-01-printable-studio-core.md`  
> **Level**: System Component Design (Perencanaan Komponen)  
> **Status**: `Approved — Siap DCD & Implementasi`  
> **Tanggal**: `2026-11-29`

---

## 1. Context

Komponen `printable-studio-core` merupakan inti aplikasi monolith **SvelteKit (`adapter-node`)** pada `vqf-dp-maker`. Komponen ini bertanggung jawab penuh atas siklus hidup pembuatan produk digital A4: manajemen proyek & halaman di SQLite, kanvas editor *Dual-Mode* (`freeform` & `grid`), studio grafis 3D berbasis Three.js, pemilihan *CSS Frame Template* & *Page Background Color*, generator *AI Brief* (*Grid-First*), serta orkestrasi ekspor multi-halaman menjadi **1 PDF**.

---

## 2. Scope In & Scope Out

### Scope In
- Manajemen proyek tunggal & multi-proyek (tanpa *login wall* / *auth-agnostic*).
- Pengelolaan multi-halaman A4 dengan campuran orientasi **Portrait (`210×297mm`)** dan **Landscape (`297×210mm`)**.
- **6 CSS Frame Templates** murni CSS (`none`, `riso-double`, `crop-marks`, `hairline-editorial`, `poster-slab`, `broadsheet-columns`) dan pengaturan **Page Background Color** (preset OKLCH + custom hex + *Apply to All Pages*).
- **Dual-Canvas Mode** per halaman:
  - `freeform`: drag, resize, inline edit teks, stamp/drop grafis 3D.
  - `grid`: Portrait **8 rows** (`1` atau `2` kolom per baris), Landscape **6 rows** (`1`, `2`, atau `3` kolom per baris), penomoran urut dari kiri atas (`G1..Gn`), pengaturan border cell (`0` / `1px` / `2px`) dan corner (`square` / `rounded`).
- Studio 3D berbasis `three` lokal dengan fallback Canvas 2D dan persistensi snapshot PNG ke `./storage/assets/`.
- Generator *AI Brief* (*Grid-First*) via `vqfagent` HTTP atau generator deterministik lokal.
- Ekspor 1 PDF multi-halaman melalui antrean 1-job `/api/projects/:id/export` dan route SSR `/print/[projectId]`.

### Scope Out
- Autentikasi user, manajemen langganan, dan pembayaran multi-tenant.
- Format kertas selain A4 (US Letter, A5, B5) dan format ekspor selain PDF (EPUB, SVG bundle).
- Sinkronisasi kolaborasi *real-time* multi-user.

---

## 3. Prerequisite

1. Runtime Node.js `v20+` terpasang.
2. Folder `./storage/` dapat ditulis untuk file SQLite (`printable-studio.db`), aset PNG, dan PDF ekspor.
3. Spesifikasi desain [the-mend-assembly/design.md](../../../../private-info/design/the-mend-assembly/design.md) dan konstitusi [constitution.md](../../constitution.md) telah dikunci.

---

## 4. Daftar Use Case Awal

| Kode | Nama Use Case | Aktor | Deskripsi Singkat |
|---|---|---|---|
| **UC-01** | Kelola Proyek & Multi-Halaman A4 | Creator | Membuat/memuat proyek, menambah halaman Portrait/Landscape, duplikasi, menggeser urutan, dan auto-save ke SQLite. |
| **UC-02** | Edit Kanvas Freeform & Grid Workbook | Creator | Berpindah antara mode `freeform` dan `grid` (8×1-2 Portrait / 6×1-3 Landscape), mengatur border & radius cell, serta menyunting konten. |
| **UC-03** | Atur CSS Frame & Page Background Color | Creator | Memilih salah satu dari 6 CSS frame template dan warna latar OKLCH/hex per halaman atau ke seluruh halaman. |
| **UC-04** | Buat & Tempel Aset Grafis 3D Three.js | Creator | Memutar & mewarnai objek 3D Three.js lalu menyimpan snapshot PNG ke server dan menempelkannya ke kanvas/cell. |
| **UC-05** | Generate Draf Halaman via AI Brief (Grid-First) | Creator | Memasukkan topik & jumlah halaman agar AI/generator menyusun halaman bertipe `grid` secara otomatis. |
| **UC-06** | Export 1 PDF Multi-Halaman | Creator | Memicu job ekspor dan mencetak/mengunduh seluruh halaman A4 Portrait & Landscape menjadi 1 dokumen PDF. |
