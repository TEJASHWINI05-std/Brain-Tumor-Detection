# MODULE 08 — CHAPTER 8: ER DIAGRAM AND DATABASE DESIGN

## 8.1 Database Overview

The application uses a single **SQLite** database file, `brain_tumor.db`, created and
initialized by `database.py`. SQLite was chosen (implicitly, by virtue of being used)
because it is a zero-configuration, file-based relational database well suited to a
single-machine, locally run application — no separate database server process is
required. Foreign key enforcement is explicitly turned on for every connection
(`conn.execute("PRAGMA foreign_keys = ON")`).

`[INSERT FIGURE: Database ER Diagram — see diagrams/d6_er_diagram.svg]`

## 8.2 Tables and Schema (verified against `database.py`)

### 8.2.1 `patients`

| Column | Type | Constraints |
|---|---|---|
| `patient_id` | INTEGER | PRIMARY KEY, AUTOINCREMENT |
| `patient_code` | TEXT | NOT NULL, UNIQUE (format `PAT-XXXXXXXX`, generated in `app.py`) |
| `name` | TEXT | NOT NULL |
| `age` | INTEGER | nullable; validated in `app.py` to be within 0–150 when provided |
| `gender` | TEXT | nullable |
| `phone` | TEXT | nullable |
| `email` | TEXT | nullable |
| `created_at` | TEXT | NOT NULL (ISO-8601 UTC timestamp, from `now()`) |

### 8.2.2 `scans`

| Column | Type | Constraints |
|---|---|---|
| `scan_id` | INTEGER | PRIMARY KEY, AUTOINCREMENT |
| `image_id` | TEXT | NOT NULL, UNIQUE (format `MRI-<32-hex-uuid>`) |
| `patient_id` | INTEGER | nullable; FOREIGN KEY → `patients(patient_id)`, `ON DELETE SET NULL` |
| `original_filename` | TEXT | NOT NULL |
| `image_path` | TEXT | NOT NULL (path relative to `BASE_DIR`) |
| `prediction` | TEXT | NOT NULL (one of the four display class names) |
| `confidence` | REAL | NOT NULL (percentage, 0–100) |
| `glioma_probability` | REAL | NOT NULL (percentage) |
| `meningioma_probability` | REAL | NOT NULL (percentage) |
| `healthy_probability` | REAL | NOT NULL (percentage) |
| `pituitary_probability` | REAL | NOT NULL (percentage) |
| `created_at` | TEXT | NOT NULL |

### 8.2.3 `reports`

| Column | Type | Constraints |
|---|---|---|
| `report_id` | INTEGER | PRIMARY KEY, AUTOINCREMENT |
| `scan_id` | INTEGER | NOT NULL, **UNIQUE**; FOREIGN KEY → `scans(scan_id)`, `ON DELETE CASCADE` |
| `patient_id` | INTEGER | NOT NULL; FOREIGN KEY → `patients(patient_id)`, `ON DELETE CASCADE` |
| `clinical_notes` | TEXT | nullable |
| `symptoms` | TEXT | nullable |
| `doctor_name` | TEXT | nullable |
| `report_text` | TEXT | Full formatted report (see Module 11, Section 11.4) |
| `created_at` | TEXT | NOT NULL |

## 8.3 Relationships

| Relationship | Cardinality | Delete Behaviour |
|---|---|---|
| `patients` → `scans` | One patient to many scans (a patient may accumulate multiple scan records over time; note a scan can also exist with no patient yet) | `ON DELETE SET NULL` — deleting a patient does not delete their scans, it nulls the link |
| `scans` → `reports` | One scan to **at most one** report (`scan_id` is `UNIQUE` in `reports`) | `ON DELETE CASCADE` — deleting a scan deletes its report |
| `patients` → `reports` | One patient to many reports | `ON DELETE CASCADE` — deleting a patient deletes their reports |

## 8.4 Design Rationale

- **`scans.patient_id` is nullable** because a scan is created at prediction time
  (`/predict`), *before* any patient information has necessarily been supplied; a
  patient record and the scan-to-patient link are only created when a report is
  generated (`POST /reports`).
- **`reports.scan_id` is `UNIQUE`** to enforce, at the schema level, the business rule
  implemented in `app.py` that only one report may exist per scan (a duplicate
  attempt returns HTTP 409 with the existing `report_id`).
- **`image_id` and `patient_code` are both `UNIQUE`, human-readable-prefixed
  identifiers** (`MRI-...`, `PAT-...`) generated with `uuid.uuid4()`, giving
  collision-resistant identifiers that are also used directly in the file system
  (`image_id` forms the saved filename) and in API responses/URLs.
- **Timestamps are stored as ISO-8601 UTC strings** (`now()` in `database.py`) rather
  than native SQLite datetime types, which keeps values directly sortable as text and
  avoids timezone ambiguity.

## 8.5 Database Workflow Diagram

The overall data movement between the Flask application and these three tables is
shown in DFD 1 (Module 07, Section 7.2) and DFD 4 (Module 07, Section 7.5); this
module documents the schema itself, while Module 07 documents the flow of data through
it.

`[INSERT TABLE: Database Tables — use Sections 8.2.1–8.2.3 above]`
