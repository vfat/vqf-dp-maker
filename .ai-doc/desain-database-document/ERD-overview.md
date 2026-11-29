# ERD Overview — `vqf-dp-maker` (SQLite)

> **Database Engine**: SQLite (`better-sqlite3`)  
> **Lokasi Runtime**: `./storage/printable-studio.db`  
> **Pragma Wajib**: `PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;`  
> **Arsitektur**: Hybrid Relational + JSON (5 Tabel Inti)

---

## Entity Relationship Diagram

```mermaid
erDiagram
    projects ||--o{ pages : "memiliki (ON DELETE CASCADE)"
    projects ||--o{ assets : "memiliki (ON DELETE CASCADE)"
    projects ||--o{ export_jobs : "memiliki (ON DELETE CASCADE)"
    frame_templates ||--o{ pages : "digunakan oleh (slug)"

    projects {
        TEXT id PK
        TEXT title
        TEXT product_type
        TEXT ai_brief_json
        TEXT owner_id
        TEXT created_at
        TEXT updated_at
    }

    pages {
        TEXT id PK
        TEXT project_id FK
        INTEGER sort_order
        TEXT page_size
        TEXT orientation
        TEXT frame_template_id FK
        TEXT background_color
        TEXT elements_json
        TEXT created_at
        TEXT updated_at
    }

    assets {
        TEXT id PK
        TEXT project_id FK
        TEXT kind
        TEXT file_path
        TEXT three_config_json
        TEXT created_at
    }

    frame_templates {
        TEXT id PK
        TEXT slug UK
        TEXT name
        TEXT css_class
        TEXT css_code
        INTEGER is_builtin
        TEXT created_at
    }

    export_jobs {
        TEXT id PK
        TEXT project_id FK
        TEXT status
        TEXT mode
        TEXT output_pdf_path
        INTEGER page_count
        TEXT error_message
        TEXT created_at
        TEXT finished_at
    }
```

---

## Daftar Berkas Kamus Data (1 Tabel = 1 Berkas)

1. [DD-01-projects.md](DD-01-projects.md) — Tabel `projects`
2. [DD-02-pages.md](DD-02-pages.md) — Tabel `pages`
3. [DD-03-assets.md](DD-03-assets.md) — Tabel `assets`
4. [DD-04-frame_templates.md](DD-04-frame_templates.md) — Tabel `frame_templates`
5. [DD-05-export_jobs.md](DD-05-export_jobs.md) — Tabel `export_jobs`
