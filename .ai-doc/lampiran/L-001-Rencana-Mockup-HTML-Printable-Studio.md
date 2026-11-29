# Lampiran L-001: Rencana Pembuatan Mockup HTML — Printable Studio (`vqf-dp-maker`)

> **Dokumen**: `L-001-Rencana-Mockup-HTML-Printable-Studio.md`  
> **Status**: `Implemented — Running on Port 2087 (Opsi B)`  
> **Target Sistem**: `vqf-dp-maker` (Printable Studio)  
> **Tim Penyusun**: Moderator Sherin ✋ + Persona (`Bernadya ✨`, `Melon 🏗️`, `Nindi 🔬`, `Sultan ⚙️`, `Lugi 📊`)  
> **Referensi Desain**: [`the-mend-assembly/design.md`](../../../private-info/design/the-mend-assembly/design.md)  
> **Referensi Konstitusi**: [`.ai-doc/constitution.md`](../constitution.md)  
> **Tanggal**: `2026-11-29`

---

## 1. Tujuan & Keputusan Terkunci (Baseline dari Meeting)

Dokumen ini merencanakan pembuatan **HTML Mockup Interaktif Awal** (prototipe frontend statis tanpa backend) untuk **Printable Studio (`vqf-dp-maker`)** sebelum berlanjut ke pembahasan arsitektur sistem penuh, skema basis data SQLite, dan roadmap pengembangan.

### Tujuan Mockup
1. Memvalidasi kenyamanan kerja dan hierarki visual perpaduan estetika *editorial broadsheet / risograph* (**The Mend Assembly**) ke dalam antarmuka studio editor produk digital multi-halaman ala **Canva**.
2. Menguji proporsi kanvas **A4 Portrait (`210×297mm`)** dan **A4 Landscape (`297×210mm`)** beserta perilaku *multi-page strip* di layar desktop.
3. Membuktikan konsep *CSS-only Frame Template*, pengaturan *Page Background Color*, *drag & drop* / *stamp* aset grafis 3D berbasis **Three.js**, dan simulasi ekspor gabungan **1 PDF**.

### Keputusan Meeting yang Dikunci sebagai Baseline
- **Target Pengguna & Akses Awal**: *Creator*, mode akses awal **single-user / auth-agnostic** (tanpa *login wall* atau kompleksitas multi-tenant di fase awal).
- **Experience**: *Hybrid* — kombinasi *AI Brief Generator* (simulasi pada tahap mockup) + editor kanvas manual ala **Canva**.
- **Format Output Awal**: **A4 Portrait (`210×297mm`) & Landscape (`297×210mm`)**, multi-halaman yang dapat ditambah/duplikasi/hapus oleh pengguna, dan diekspor menjadi **1 file PDF**.
- **Fitur Visual Inti**:
  - **CSS Frame Template**: Bingkai halaman berbasis CSS murni (ringan dan tajam saat cetak).
  - **Page Background Color**: Pengaturan warna latar per halaman (preset warm paper OKLCH + pemilih warna bebas).
  - **Three.js 3D-to-Graphic**: Generator objek 3D ringan di panel aset yang bisa diputar, disesuaikan warnanya, lalu di-*stamp* atau di-*drag & drop* ke kanvas sebagai gambar grafis.
- **Database Fase Implementasi Nanti**: **SQLite** *(di luar scope mockup statis; mockup hanya menyimpan state sementara di browser)*.

---

## 2. Spesifikasi Visual (Adaptasi `the-mend-assembly/design.md`)

Seluruh token warna, tipografi, dan garis batas (*press rules*) mengacu langsung pada [`the-mend-assembly/design.md`](../../../private-info/design/the-mend-assembly/design.md) dengan ruang warna **OKLCH** (tanpa *pure black* `#000` atau *pure white* `#fff` untuk elemen UI studio):

### 2.1 Palet Warna OKLCH

#### Paper Tones (Latar Studio & Preset Kertas)
| Token | Nilai | Kegunaan |
|---|---|---|
| `--color-paper` | `oklch(94% 0.012 85)` | Latar utama lembar/studio (warm bone newsprint) |
| `--color-paper-2` | `oklch(90% 0.016 80)` | Panel sekunder / *toned band* |
| `--color-paper-3` | `oklch(85% 0.022 78)` | Area stage meja kerja / *tape strip* |
| `--color-paper-4` | `oklch(80% 0.026 76)` | Bayangan lipatan / kontras panel dalam |

#### Ink Tones (Teks & Garis Tekan)
| Token | Nilai | Kegunaan |
|---|---|---|
| `--color-ink` | `oklch(24% 0.018 65)` | Tinta utama (*display ink*, headline, border tebal) |
| `--color-ink-2` | `oklch(34% 0.016 60)` | Teks isi (*body text*) |
| `--color-ink-mute` | `oklch(48% 0.020 60)` | Label, caption, metadata, teks register |
| `--color-rule` | `oklch(40% 0.020 62)` | *Press rules* (garis batas panel/toolbar) |
| `--color-hairline` | `oklch(72% 0.020 78)` | Garis pemisah tipis |

#### Accents (Riso Vermilion & Mineral Teal)
| Token | Nilai | Kegunaan |
|---|---|---|
| `--color-accent` | `oklch(58% 0.205 32)` | Aksen merah riso utama / highlight elemen aktif |
| `--color-accent-deep` | `oklch(52% 0.200 32)` | Label kecil, tautan, *focus ring* |
| `--color-accent-btn` | `oklch(50% 0.205 32)` | Isi tombol CTA solid (contoh: tombol **Export 1 PDF**) |
| `--color-accent-ink` | `oklch(96% 0.012 85)` | Teks di atas tombol aksen merah |
| `--color-teal` | `oklch(56% 0.095 205)` | *Second pass* / *ghost offset* / indikator registrasi |

#### Texture Inks
| Token | Nilai | Kegunaan |
|---|---|---|
| `--dot-ink` | `oklch(24% 0.018 65 / 0.06)` | *Halftone dot grid overlay* tipis pada latar meja kerja |
| `--grain-ink` | `oklch(24% 0.018 65 / 0.045)` | *Diagonal grain hatch overlay* |

### 2.2 Tipografi & Press Rules
- **Display Font**: `Big Shoulders Display` (fallbacks: `Arial Narrow, system-ui, sans-serif`) — judul masthead, heading poster/kanvas.
- **Body Font**: `Fraunces` (fallbacks: `Iowan Old Style, Georgia, serif`) — paragraf editorial, isi teks produk digital.
- **System / UI Mono Font**: `Spline Sans Mono` (fallbacks: `ui-monospace, Courier New, monospace`) — seluruh kontrol UI, tombol, dimensi mm/px, nomor halaman, dan metadata.
- **Press Rules & Geometri**:
  - `--rule-hair`: `1px solid var(--color-hairline)`
  - `--rule-press`: `2px solid var(--color-rule)`
  - `--rule-ink`: `3px solid var(--color-ink)`
  - `--rule-double`: `4px double var(--color-ink)`
  - *Border-radius*: datar / nyaris nol (`1px`–`2px`) mengikuti prinsip *flat printed sheet* (tanpa *drop shadow* mengambang yang berlebihan).
  - Dekorasi cetak khas: *corner crop marks* 4 sudut + *registration target* (bullseye) pada stage kerja.

---

## 3. Rancangan Tata Letak & Fitur Interaktif Mockup

### 3.1 Struktur Workspace 3-Panel Ala Canva × Broadsheet Masthead

```text
┌───────────────────────────────────────────────────────────────────────────────┐
│ MASTHEAD BAR: PRINTABLE STUDIO [ED.01] │ [AI Brief] [Blank A4] │ Zoom │ EXPORT 1 PDF │
├──────────────────┬──────────────────────────────────────────┬─────────────────┤
│ PANEL KIRI       │ AREA TENGAH (A4 CANVAS STAGE)            │ PANEL KANAN     │
│ [AI Brief]       │                                          │ PAGE INSPECTOR  │
│ [Text Blocks]    │   ┌──────────────────────────────────┐   │                 │
│ [3D (Three.js)]  │   │  ┌─ CSS Frame Template ───────┐  │   │ • Orientation:  │
│                  │   │  │                            │  │   │   [Portrait]    │
│ • Viewport 3D    │   │  │   [Elemen Teks / Stiker    │  │   │   [Landscape]   │
│   Orbit + Warna  │   │  │    3D Draggable & Editable]│  │   │                 │
│ • [Stamp/Drag    │   │  │                            │  │   │ • CSS Frame:    │
│    to Canvas]    │   │  └────────────────────────────┘  │   │   5+ Presets    │
│                  │   └──────────────────────────────────┘   │                 │
│                  │         (Rasio A4 210:297 / 297:210)     │ • Page Bg Color │
│                  │                                          │   OKLCH + Custom│
│                  │                                          │   [Apply All]   │
├──────────────────┴──────────────────────────────────────────┴─────────────────┤
│ BOTTOM PAGE STRIP: [P1: Portrait] [P2: Landscape] [+ Add Page] [Dup] [Del]    │
└───────────────────────────────────────────────────────────────────────────────┘
```

### 3.2 Detail Fitur Interaktif yang Akan Dibangun

1. **Top Masthead Bar**:
   - Identitas studio (`PRINTABLE STUDIO` + nomor edisi/dokumen) dan indikator mode *Single-User Local Mockup*.
   - Switcher cepat *Mode Hybrid*: tombol **AI Brief Generator (Mock)** (modal/panel untuk memasukkan topik & jumlah halaman -> men-generate draf multi-halaman otomatis) vs **Blank A4**.
   - Kontrol **Zoom** (`50%`, `75%`, `100%`, `Fit`) pada stage kanvas.
   - Tombol CTA utama **Export 1 PDF** (memicu mode `@media print` multi-halaman sehingga seluruh halaman di *strip* tercetak/tersimpan menjadi 1 dokumen PDF).

2. **Panel Kiri — Assets & Three.js 3D Studio**:
   - **Tab `AI Brief` (Simulasi)**: Input topik (mis. *"Weekly Planner Minimalis"*, *"Zine Workshop"*), jumlah halaman awal, dan tombol *Generate Draft Pages* untuk mendemonstrasikan alur *hybrid*.
   - **Tab `Editorial Text`**: Preset blok teks (*Slab Headline*, *Editorial Body*, *Mono Label/Badge*) untuk ditambahkan ke halaman aktif.
   - **Tab `3D Graphics (Three.js)`**:
     - Canvas WebGL Three.js interaktif (putar objek dengan drag mouse, pilih bentuk geometri dasar seperti *Torus Knot*, *Icosahedron*, *Box/Prism*, *Cylinder/Badge*, pilih material/warna Riso Vermilion / Mineral Teal / Oxidised Ink / Custom).
     - Tombol **"Stamp to Page"** dan dukungan *drag & drop* langsung dari preview 3D ke kanvas A4: mengonversi snapshot WebGL berlatar transparan (`preserveDrawingBuffer: true`) menjadi elemen gambar di atas halaman A4.

3. **Area Tengah — A4 Canvas Stage**:
   - Menampilkan halaman aktif dengan proporsi eksak A4 (`210:297` untuk *Portrait*, `297:210` untuk *Landscape*) di atas meja kerja bertekstur *halftone/grain*.
   - Elemen di kanvas (teks & grafis 3D) mendukung: seleksi klik, *inline text editing* (`contenteditable`), geser posisi (*drag*), ubah ukuran (*resize* proporsional sederhana), dan hapus elemen.

4. **Panel Kanan — Page & CSS Frame Inspector**:
   - **Orientasi Per Halaman**: Toggle `A4 Portrait (210×297mm)` vs `A4 Landscape (297×210mm)` — setiap halaman boleh berbeda orientasi dalam satu proyek.
   - **CSS Frame Template Switcher** (minimal 5 preset murni CSS tanpa gambar eksternal):
     1. `None` (tanpa bingkai)
     2. `Riso Double Rule` (bingkai garis ganda khas cetak riso)
     3. `Corner Crop Marks` (4 sudut crop mark + margin cetak)
     4. `Hairline Editorial` (bingkai garis tipis dengan inset simetris)
     5. `Poster Slab Border` (bingkai tebal `--rule-ink` + aksen offset *off-register*)
   - **Page Background Color**: Swatch warna kertas OKLCH (`--color-paper`, `--color-paper-2`, `--color-paper-3`, aksen pastel hangat, dll.) + `<input type="color">` kustom, serta tombol **"Apply to All Pages"**.

5. **Bottom Strip — Multi-Page Manager**:
   - Menampilkan daftar seluruh halaman proyek secara berurutan (`Page 1`, `Page 2`, dst.) lengkap dengan indikator orientasi (`P`/`L`).
   - Aksi: pindah halaman aktif, `+ Add Page` (pilih Portrait/Landscape), `Duplicate Page`, dan `Delete Page` (minimal 1 halaman tersisa).

### 3.3 Batasan Eksplisit Scope Mockup (`Prototype / Placeholder`)
- **Tanpa Backend / SQLite**: Seluruh data proyek hidup di state memori browser (dengan opsional penyimpanan sementara `localStorage` untuk kenyamanan uji coba).
- **AI Brief Bersifat Simulasi (`Mock`)**: Generator brief memetakan input ke template layout pre-defined di client, bukan pemanggilan LLM API eksternal.
- **Export 1 PDF (`Prototype / Client-Side Print`)**: Menggunakan CSS `@media print` dan aturan `@page` agar seluruh halaman di proyek masuk ke antrean print browser sebagai 1 PDF. Pipeline PDF server-side (mis. Chromium/Playwright atau backend engine) akan dibahas di Sub-Topik 3 (*System Architecture*).

---

## 4. Rencana Struktur Berkas Mockup *(Target Saat Eksekusi)*

> [!NOTE]
> Berkas-berkas berikut **belum dibuat** pada tahap perencanaan ini dan baru akan dieksekusi setelah konfirmasi user.

```text
/home/vqfat/workspace/riset/vqf-dp-maker/mockup/
├── index.html             # Struktur HTML semantik 3-panel workspace + print container
├── styles/
│   ├── tokens.css         # Token warna OKLCH, tipografi, spacing 4px, press rules (The Mend Assembly)
│   ├── frames.css         # Definisi CSS-only Frame Templates & ukuran A4 Portrait/Landscape (@media print)
│   └── studio.css         # Layout 3-panel Canva-style, masthead, page strip, tekstur halftone/grain
└── js/
    ├── app.js             # State multi-page, kanvas interaktif (drag/resize/edit teks), frame & bg color, mock AI brief
    └── three-studio.js    # Inisialisasi Three.js WebGL preview, kontrol rotasi/warna, export PNG ke kanvas
```

---

## 5. Analisis Port `2087` & Opsi Serving (Berbasis Bukti Sistem)

Berdasarkan pemeriksaan lingkungan aktual pada `2026-11-29`:
- **Status Port `2087`**: **TERPAKAI / AKTIF** oleh proses:
  - `PID`: `2720850`
  - `Command`: `python3 -m http.server 2087`
  - `Bind`: `0.0.0.0:2087`
  - `Working Directory (cwd)`: `/home/vqfat/workspace`
- **Runtime Tersedia**: `/usr/bin/python3`, `/home/vqfat/.local/node/bin/node`, `/home/vqfat/.local/node/bin/npx`.

Karena `python3 -m http.server 2087` sudah berjalan dengan root direktori `/home/vqfat/workspace`, tersedia 2 opsi serving saat eksekusi nanti:

| Opsi | Mekanisme | URL Akses | Dampak ke Proses Existing |
|---|---|---|---|
| **Opsi A *(Direkomendasikan)*** | Memanfaatkan server `python3 -m http.server 2087` yang sudah berjalan di `/home/vqfat/workspace` | `http://<host>:2087/riset/vqf-dp-maker/mockup/` | **Non-destruktif** — tidak menghentikan `PID 2720850` yang mungkin sedang melayani workspace lain |
| **Opsi B** | Menghentikan `PID 2720850` dan menjalankan `python3 -m http.server 2087` di dalam folder `mockup/` | `http://<host>:2087/` | **Destruktif terhadap server existing** — memutus akses folder workspace lain di port `2087`; butuh izin eksplisit user |

---

## 6. Matriks Kesiapan (*Readiness Checklist*) & Kriteria DoD Eksekusi

### 6.1 Matriks Kesiapan Sebelum Eksekusi
| Item Kesiapan | Status | Bukti / Catatan |
|---|---|---|
| **Spesifikasi Visual UI** | `Siap` | Mengacu pada [`the-mend-assembly/design.md`](../../../private-info/design/the-mend-assembly/design.md) |
| **Repo & Workspace Dokumentasi** | `Siap` | Repo tersedia di `/home/vqfat/workspace/riset/vqf-dp-maker/` dengan `.ai-doc/` terpasang |
| **Runtime Web Server** | `Siap` | `/usr/bin/python3` dan `node` tersedia |
| **Ketersediaan Port `2087`** | `Perlu Keputusan (Opsi A/B)` | Port `2087` aktif dipakai `PID 2720850` (`cwd: /home/vqfat/workspace`) |
| **Dependensi Eksternal (Three.js & Google Fonts)** | `Asumsi Online / Fallback` | Memuat Three.js via CDN ESM/UMD & Google Fonts dengan fallback sistem font (`Arial Narrow`, `Georgia`, `ui-monospace`) dan pesan *graceful degradation* jika WebGL/CDN gagal |
| **Konfirmasi Eksekusi User** | `Menunggu` | Sesuai protokol *HALT* dan permintaan konfirmasi kesiapan sebelum eksekusi |

### 6.2 Kriteria Definition of Done (DoD) Fase Eksekusi Nanti
1. Seluruh 6 berkas di `mockup/` (`index.html`, `tokens.css`, `frames.css`, `studio.css`, `app.js`, `three-studio.js`) terbuat dan terbaca valid.
2. HTTP `200 OK` terverifikasi pada port `2087` sesuai opsi serving yang dipilih user.
3. Seluruh fitur inti terverifikasi di kode & interaksi: tambah/hapus/duplikasi halaman, toggle A4 Portrait/Landscape, switch 5 CSS Frame Templates, ubah *Page Background Color*, *stamp/drag* grafis Three.js ke kanvas, dan pemicu print multi-page 1 PDF.
4. `.ai-doc/3p.md` diperbarui setelah eksekusi selesai.

---

## 7. Bukti Eksekusi Aktual (Opsi B — Port `2087`)

- **Waktu Eksekusi**: `2026-11-29`
- **Opsi Serving Dipilih User**: **Opsi B** (`PID 2720850` dihentikan, digantikan server dedicated pada port `2087` dengan root `/home/vqfat/workspace/riset/vqf-dp-maker/mockup`).
- **Proses Server Aktif**:
  - `PID`: `843820`
  - `Command`: `python3 -m http.server 2087 --bind 0.0.0.0 --directory /home/vqfat/workspace/riset/vqf-dp-maker/mockup`
- **Verifikasi Sintaks ESM (`node --experimental-default-type=module --check`)**:
  - `mockup/js/app.js`: **PASS (exit 0)**
  - `mockup/js/three-studio.js`: **PASS (exit 0)**
- **Verifikasi HTTP Endpoint (`http://127.0.0.1:2087/`)**:
  - `GET /` → `200`
  - `GET /styles/tokens.css` → `200`
  - `GET /styles/frames.css` → `200`
  - `GET /styles/studio.css` → `200`
  - `GET /js/app.js` → `200`
  - `GET /js/three-studio.js` → `200`
