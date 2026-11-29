# Konstitusi Dokumentasi & Pengembangan Proyek `vqf-dp-maker`

## Tujuan

Dokumen ini mendefinisikan aturan fundamental, standar arsitektur, hierarki spesifikasi dokumen, kebijakan TDD, pedoman sesi brainstorming, dan pedoman dokumentasi berbasis bukti (*evidence-based*) untuk proyek **`vqf-dp-maker`**.

---

## 1. Kebijakan TDD (Test-Driven Development)

- **TDD Policy**: Menunggu konfirmasi user saat inisiasi implementasi komponen/greenfield flow (`TDD: Discretionary / On-Request`).
- **Control Plane**: `.ai-doc/tdd-overview.md` (hanya dibuat jika TDD diaktifkan).
- **Aturan Operasional TDD (jika aktif)**:
  1. Tidak ada kode produksi untuk *behavior* baru sebelum test yang sesuai ditulis.
  2. Test baru harus dijalankan dan membuktikan kegagalan yang diharapkan (**`RED`**).
  3. Tulis implementasi minimal untuk membuat test lulus (**`GREEN`**).
  4. Lakukan refactoring struktural jika diperlukan tanpa mengubah perilaku yang teruji (**`REFACTOR`**).
  5. Catat setiap transisi dan bukti eksekusi perintah pengujian aktual di `.ai-doc/tdd-overview.md`.

---

## 2. Hierarki & Alur Spesifikasi Komponen (SCD ➔ DCD ➔ TDD / Implementasi)

Untuk menjaga konsistensi perancangan teknis di seluruh repositori, pengembangan komponen mengikuti alur berjenjang:

```text
┌─────────────────────────────────────────────────────────────────────────────┐
│ 1. Level Sistem / Produk: project-overview.md & Dokumentasi-Fitur.md        │
│    * Mengunci problem statement, scope global, roadmap, dan daftar fitur.   │
├─────────────────────────────────────────────────────────────────────────────┤
│ 2. Level Perencanaan Komponen (SCD): .ai-doc/plan/component/SCD-<nama>.md   │
│    * Format: SCD-<nama-komponen>.md                                         │
│    * Berisi: Context, Scope In/Out, Prerequisite, dan Daftar Use Case awal. │
├─────────────────────────────────────────────────────────────────────────────┤
│ 3. Level Desain Detail (DCD): .ai-doc/desain-component-document/DCD-<no>-.. │
│    * Format: DCD-<nomor-urut>-<nama-komponen>.md                            │
│    * Berisi: Object Identification (Boundary, Control, Entity),             │
│              Detail Use Case (Pre/Post, Normal/Alternative/Exception Flow), │
│              Business Rules, dan Sequence Diagrams (Mermaid).               │
├─────────────────────────────────────────────────────────────────────────────┤
│ 4. Level Implementasi (TDD / Codebase): pkg/ atau src/                      │
│    * Implementasi diverifikasi test-first sesuai acceptance criteria DCD.   │
└─────────────────────────────────────────────────────────────────────────────┘
```

### Standar Penulisan & Granularitas Fisik Komponen:
1. **Aturan Only-On-Request**: Artefak turunan (`project-overview.md`, `Dokumentasi-Fitur.md`, `C4-Component-Diagrams.md`, `desain-component-document/`, `desain-database-document/`, `rest-api-doc/`) hanya dibuat bila user meminta eksplisit.
2. **Perencanaan (SCD)**: Dibuat di `.ai-doc/plan/component/SCD-<nama>.md` saat merencanakan komponen baru.
3. **Desain Detail (DCD)**: Dibuat di `.ai-doc/desain-component-document/DCD-<no>-<nama>.md` dengan pemetaan **Object Identification** (`Boundary`, `Control`, `Entity`), **Business Rules**, dan **Sequence Diagram** (Mermaid).
4. **Desain Basis Data (DD & ERD)**:
   - **Aturan 1 Tabel = 1 Berkas**: Setiap penambahan tabel baru wajib memiliki berkas kamus data terpisah: `.ai-doc/desain-database-document/DD-<No>-<nama_tabel>.md`.
   - **Sinkronisasi ERD**: Setiap tabel baru wajib memperbarui `.ai-doc/desain-database-document/ERD-overview.md`.
5. **Katalog & Spesifikasi REST API (API-SPEC)**:
   - **Aturan 1 Endpoint = 1 Berkas (Anti-Bundling)**: Setiap endpoint HTTP wajib memiliki berkas spesifikasi mandiri dengan konvensi: `.ai-doc/rest-api-doc/API-SPEC-<No>-<METHOD>-<path_di-encode_+>.md`.
   - **Sinkronisasi Katalog**: Setiap rute baru wajib didaftarkan pada `.ai-doc/rest-api-doc/daftar-endpoint.md`.

---

## 3. Pelacakan Progres (`3p.md`)

Setiap langkah perancangan, pembuatan dokumen spesifikasi, dan implementasi kode wajib dicatat pada `.ai-doc/3p.md` dengan format baku:
- `## Progress`
- `## Plan`
- `## Pending`

---

## 4. Klasifikasi Objek Arsitektur (DDD & C4)

- **`Boundary`**: HTTP/SSE/WS API Handlers, CLI Commands, UI Views/Forms, External Connectors.
- **`Control`**: Orchestrator, Factory Engine, Builders/Generators, Handlers, Services Coordination.
- **`Entity`**: Database Models, DTOs, Schemas, Templates, Configs, Manifests, **REST API Endpoints**.
- **`Infrastructure` / `Shared Library`**: Database Engines, File Storage, Process Runners, Logging, Utilities.

> [!NOTE]
> Sesuai aturan skill AI Documentor, **API endpoint diklasifikasikan sebagai `Entity`**, bukan `Boundary`, karena endpoint didokumentasikan sebagai kontrak data/layanan.

---

## 5. Roster Persona

Persona AI Documentor dikelola di `.ai-doc/personas/` dan tersedia untuk sesi brainstorming, storytelling, dan add-on lainnya.

| Nama | Blueprint | Archetype |
|---|---|---|
| **Lugi** 📊 | `data-specialist` | The Insight Miner |
| **Sultan** ⚙️ | `senior-backend-engineer` | The Reliability Builder |
| **Nindi** 🔬 | `problem-solver` | The Diagnostician |
| **Bernadya** ✨ | `creative-visionary` | The Innovator |
| **Melon** 🏗️ | `technical-architect` | The System Builder |
| **Sato** ✍️ | `copywriter` | The Word Crafter |

- **Daftar lengkap**: [`.ai-doc/personas/list.md`](personas/list.md)
- **Config persona**: `customize.toml` (source of truth), `persona.md`, `methods.md`
- Setiap persona memiliki `story-method` untuk integrasi dengan add-on storytelling.

---

## 6. Kebijakan Sesi Brainstorming & Integrasi Skill AI Documentor

- **Mandat Wajib**: Setiap kali diminta untuk membuat, menginisiasi, atau memfasilitasi sesi brainstorming (trigger: *"brainstorm"*, *"brainstrom"*, *"diskusi ide"*, *"ideation"*, *"sesi brainstorming"*), asisten/agen **WAJIB membaca dan mematuhi panduan skill AI Documentor** pada [`.github/skills/ai-documentor/SKILL.md`](../.github/skills/ai-documentor/SKILL.md) beserta alur kerja add-on di [`.github/skills/ai-documentor/add-on/brainstorming/workflow.md`](../.github/skills/ai-documentor/add-on/brainstorming/workflow.md).
- **Status Add-On**: `Active` — digunakan untuk eksplorasi arsitektur, fitur baru, pemecahan masalah, maupun keputusan rilis.
- **Prinsip Operasional Sesi**:
  1. **Mode Moderator Konsisten**: Tentukan mode moderator pada awal sesi (`Eksploratif`, `Analitis-Evidence`, atau `Pengambil Keputusan Aplikatif`) dan pertahankan konsistensinya.
  2. **Protokol HALT (Wajib)**: Agen dilarang menjalankan auto-pilot atau membuat kesimpulan/keputusan sepihak. Agen wajib berhenti (*HALT*) dan meminta umpan balik/konfirmasi eksplisit dari user di setiap titik keputusan.
  3. **Pemanfaatan Roster Persona**: Melibatkan persona dari [`.ai-doc/personas/list.md`](personas/list.md) (Lugi 📊, Sultan ⚙️, Nindi 🔬, Bernadya ✨, Melon 🏗️, Sato ✍️).
  4. **Katalog Teknik Terstruktur**: Memilih dan menerapkan teknik relevan dari add-on brainstorming.
  5. **Idea Tracking Disiplin**: Setiap ide yang dimunculkan wajib dilacak dan diklasifikasikan statusnya (`approved`, `rejected`, atau `modified`).
- **Format Output Wajib**:
  - **MoM (Minutes of Meeting)**: Disimpan di `.ai-doc/brainstorming/mom-{YYYY-MM-DD}-{topic-slug}.md`.
  - **Discussion Summary**: Disimpan per topik di `.ai-doc/brainstorming/discussion-{topic-slug}-{YYYY-MM-DD}.md`.

---

## 7. Definition of Done (DoD) Gate & Integritas Pelaporan

1. **Tabel Verifikasi DoD**: Sebelum agen menyatakan suatu fase atau milestone selesai, agen wajib menyajikan bukti artefak fisik yang telah diterbitkan sesuai kesepakatan.
2. **Larangan Klaim Semu (Anti-False Completion)**: Dilarang menyatakan milestone "100% Selesai" atau "Verified" jika masih ada artefak fisik yang belum dibuat atau belum diverifikasi.
3. **Integritas Komunikasi (Anti-Sycophancy)**: Agen dilarang menggunakan sanjungan artifisial. Komunikasi harus lugas, objektif, dan faktual.

---

## 8. Aturan Bukti & Penulisan (Evidence-Based Rules)

- Semua klaim teknis wajib traceable ke kode atau konfigurasi aktual.
- Dilarang menyimpulkan perilaku sistem hanya dari nama file atau folder.
- Hal yang belum terverifikasi atau masih berupa rencana harus ditandai eksplisit sebagai `Draft`, `Partial`, `Placeholder`, `Asumsi`, atau `Perlu Dikonfirmasi`.
- Gunakan bahasa Indonesia yang teknis, lugas, dan praktis.
