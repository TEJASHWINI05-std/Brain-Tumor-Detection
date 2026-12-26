# MODULE 07 — CHAPTER 7: DATA FLOW DIAGRAMS

Each DFD below is also delivered as an independent, standalone SVG file in
`/diagrams/`, using conventional DFD notation:

- **External Entity** — solid dark rectangle (a source or sink of data outside the
  system, e.g., the User).
- **Process** — labelled circle, numbered (e.g., `1.0`, `2.1`), representing a
  transformation of data.
- **Data Store** — open-ended rectangle (two horizontal lines + one vertical line),
  representing a persistent data location (a database table or the filesystem).
- **Data Flow** — labelled arrow, showing what data moves between entities,
  processes, and stores.

## 7.1 DFD 0 — Context Diagram

**File:** `diagrams/d7_dfd0_context.svg`

| Element | Description |
|---|---|
| External Entity: User / Patient / Clinician staff | Uploads MRI images and, optionally, patient/report details; receives predictions and generated reports |
| External Entity: MRI Image File | The raw image data supplied as input |
| Process 0: Brain Tumor MRI Classification System | The system as a single black-box process |
| Data Store: `brain_tumor.db` | Persists patients, scans, and reports |

**Diagram Explanation:** The system, viewed as a single process, receives an MRI
image and patient/report details from the user and returns a predicted class,
confidence score, and generated report, persisting data in SQLite.

**Report placement:** Chapter 7 (DFDs), inserted before DFD Level 1.

## 7.2 DFD 1 — Level 1 Data Flow Diagram

**File:** `diagrams/d8_dfd1_level1.svg`

| Process | Description | Implements |
|---|---|---|
| 1.0 Upload & Validate MRI Image | Checks file presence and extension | Part of `/predict` |
| 2.0 Preprocess & Run Inference | Resizes/preprocesses image, runs `model.predict()` | Part of `/predict` |
| 3.0 Store Scan Result | Inserts a row into `scans` | Part of `/predict` |
| 4.0 Create Patient & Report | Validates patient fields, creates patient, links scan, inserts report | `POST /reports` |
| 5.0 Retrieve Report History | Joins `reports`/`patients`/`scans` for listing/detail views | `GET /reports`, `GET /reports/<id>` |

| Data Store | Table |
|---|---|
| D1 | `scans` |
| D2 | `reports` |
| D3 | `patients` |

**Diagram Explanation:** Processes 1–3 implement the `/predict` route; process 4
implements `POST /reports`; process 5 implements `GET /reports` and
`GET /reports/<id>` used by the history and report-view pages.

**Report placement:** Chapter 7 (DFDs), immediately after DFD Level 0.

## 7.3 DFD 2 — Detailed MRI Classification / Inference Flow

**File:** `diagrams/d9_dfd2_inference.svg`

Decomposes DFD process 2.0 (and 3.0) into sub-processes:

| Sub-process | Description |
|---|---|
| 2.1 Validate file type/extension | `allowed_file()` check against `{jpg, jpeg, png, bmp, webp}` |
| 2.2 Generate image_id (UUID) | `image_id = "MRI-" + uuid.uuid4().hex.upper()` |
| 2.3 Save file to `uploads/mri_scans/` | `file.save(file_path)` |
| 2.4 Resize to 300x300 RGB | `tf.keras.utils.load_img(..., target_size=(300,300))` |
| 2.5 DenseNet201 `preprocess_input` | Applied inside the model graph |
| 2.6 `model.predict()` — softmax probabilities | Produces a 4-value probability vector |
| 2.7 argmax → class + confidence | `np.argmax`, confidence = max probability × 100 |

**Diagram Explanation:** This is the decomposition of DFD process 2.0 (and 3.0),
tracing exactly how `app.py`'s `/predict` route and `get_prediction()` function move
data from a raw upload to a stored, classified scan record.

**Report placement:** Chapter 7 (DFDs) / Chapter 11 (Flask Web Application, `/predict`
subsection).

## 7.4 DFD 3 — Report Generation and Database Flow

**File:** `diagrams/d10_dfd3_report_gen.svg`

Decomposes DFD process 4.0 (`POST /reports`):

| Sub-process | Description |
|---|---|
| 4.1 Validate patient fields | Checks required `image_id`/`name`; validates `age` range 0–150 |
| 4.2 Lookup scan by `image_id` | `SELECT * FROM scans WHERE image_id = ?` |
| 4.3 Check for existing report | `SELECT report_id FROM reports WHERE scan_id = ?` (rejects duplicate reports with HTTP 409) |
| 4.4 Insert new patient record | Generates `patient_code` (`PAT-` + 8-hex UUID fragment), inserts into `patients` |
| 4.5 Link scan to patient_id | `UPDATE scans SET patient_id = ? WHERE scan_id = ?` |
| 4.6 Build `report_text` & insert report | Formats a structured text report (including disclaimer) and inserts into `reports` |

**Diagram Explanation:** Decomposition of DFD process 4.0 (`POST /reports`). A report
can only be created once per scan (UNIQUE constraint on `reports.scan_id`); every
generated `report_text` includes an AI-classification disclaimer.

**Report placement:** Chapter 7 (DFDs) / Chapter 11 (Flask Web Application, report
generation subsection).

## 7.5 DFD 4 — Patient / Scan / Report Data Flow

**File:** `diagrams/d11_dfd4_patient_scan_report.svg`

Focuses purely on how the three data stores relate to one another over the lifetime
of a single scan:

- A **scan** can exist with `patient_id = NULL` (created at `/predict` time, before
  any report exists).
- A **patient** record is only created when a report is first generated for that
  scan (`POST /reports`), at which point the scan's `patient_id` is updated.
- A **report** is uniquely tied to one scan (`scan_id UNIQUE` in `reports`) and
  references the associated patient.

**Diagram Explanation:** A scan can exist without a patient (`patient_id` is NULL
until a report is created). Once a report is generated, the scan is linked to a
patient and a single, uniquely-associated report record is produced.

**Report placement:** Chapter 7 (DFDs) / Chapter 8 (Database Design).

## 7.6 Notation Consistency Note

All five DFDs use the same visual language (dark external-entity rectangles, light-blue
process circles, open-rectangle data stores, labelled arrows) so that they can be
combined into a single figure set or used independently, and are intentionally kept
distinct from the flowchart-style diagrams in Module 06 (which describe architecture
and control flow rather than pure data flow).
