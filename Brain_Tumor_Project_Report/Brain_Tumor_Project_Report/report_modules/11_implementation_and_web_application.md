# MODULE 11 — CHAPTER 11: IMPLEMENTATION DETAILS AND FLASK WEB APPLICATION

## 11.1 Project Folder Structure (as supplied)

```
For Claude/
├── app.py                                  # Flask backend, routes, inference
├── database.py                             # SQLite schema + connection helpers
├── brain_tumor.db                          # SQLite database file
├── BrainTumor_DenseNet201_PHASE2_best.keras  # Deployed trained model
├── brain-tumor-final training file.ipynb   # Training notebook (Kaggle)
├── Project Facts.txt                       # Project fact sheet
├── Website Run Instructions.txt            # Startup instructions
├── templates/                              # Jinja2 HTML templates
│   ├── base.html, header.html, footer.html
│   ├── index.html, detector.html, analysis.html
│   ├── contact.html, hospital.html
│   └── reports_history.html, report_view.html
├── static/
│   ├── css/style.css
│   ├── script.js, detector.js, hospital.js
│   ├── reports-history.js, report-view.js
│   └── images/  (hospital logos, plot images, seal)
├── uploads/
│   ├── mri_scans/     # scans uploaded via the live app
│   └── (sample MRI images used during development/testing)
├── Dataset Samples/                        # Representative dataset images
├── brain_tumor_plots/                      # Training/evaluation plots
└── Website Screenshots/                    # UI screenshots
```

## 11.2 Model Loading at Startup

```python
model = tf.keras.models.load_model(
    MODEL_PATH,
    custom_objects={
        "preprocess_input": tf.keras.applications.densenet.preprocess_input
    },
    compile=False,
)
```

- `MODEL_PATH` resolves to `BrainTumor_DenseNet201_PHASE2_best.keras` in the same
  directory as `app.py`.
- `custom_objects` is required because the model graph contains a `Lambda` layer
  wrapping `preprocess_input` (Module 09, Section 9.3); Keras needs this mapping to
  correctly deserialize that layer.
- `compile=False` is used because the loaded model is only used for inference
  (`model.predict()`), so an optimizer/loss configuration is unnecessary.
- `init_db()` is called once at startup, before the model is loaded, ensuring the
  three tables exist (`CREATE TABLE IF NOT EXISTS ...`) before any request is served.

## 11.3 Image Preprocessing and Inference (`get_prediction()`)

```python
img = tf.keras.utils.load_img(image_path, target_size=(300, 300), color_mode="rgb")
arr = tf.keras.utils.img_to_array(img)
probabilities = model.predict(np.expand_dims(arr, axis=0), verbose=0)[0]
index = int(np.argmax(probabilities))
prediction = CLASS_NAMES[index]
confidence = float(probabilities[index] * 100)
scores = {name: round(float(p * 100), 2) for name, p in zip(CLASS_NAMES, probabilities)}
```

`CLASS_NAMES = ["Glioma Tumor", "Meningioma Tumor", "Healthy Brain", "Pituitary Tumor"]`
— note the DenseNet-preprocessing `Lambda` layer inside the model graph means this
function does **not** need to separately call `preprocess_input`; resizing to
300×300 is the only preprocessing performed in application code, and normalization
happens automatically as part of the forward pass.

## 11.4 Frontend Pages / Modules

| Page | Template | Purpose |
|---|---|---|
| Home | `index.html` | Landing page |
| MRI Detector | `detector.html` | Upload interface, calls `/predict` |
| Model Analysis | `analysis.html` | Displays model/training information and plots |
| Hospitals | `hospital.html` | Static hospital directory/information |
| About & Contact | `contact.html` | Contact information |
| Reports History | `reports_history.html` | Lists previously generated reports |
| Report View | `report_view.html` | Displays a single report's detail |

## 11.5 Flask Routes (verified against `app.py`)

| Route | Method(s) | Purpose |
|---|---|---|
| `/` | GET | Renders `index.html` |
| `/detector` | GET | Renders `detector.html` |
| `/analysis` | GET | Renders `analysis.html` |
| `/contact` | GET | Renders `contact.html` |
| `/hospital` | GET | Renders `hospital.html` |
| `/predict` | POST | Accepts an uploaded image, runs inference, stores a `scans` record, returns JSON |
| `/reports` | POST | Creates a patient + report for an existing scan (by `image_id`) |
| `/reports` | GET | Lists all reports (joined with patient and scan data) |
| `/reports/<int:report_id>` | GET | Returns full detail for a single report (JSON) |
| `/patients` | GET | Lists all patients |
| `/uploads/mri_scans/<path:filename>` | GET | Serves a stored MRI image file (frontend support route) |
| `/reports/history` | GET | Renders `reports_history.html` (presentational; data fetched client-side via `/reports`) |
| `/reports/history/<int:report_id>` | GET | Renders `report_view.html` for a given report (presentational; data fetched client-side via `/reports/<id>`) |

The last three routes are explicitly documented in `app.py`'s own code comments as
"additive-only frontend-support routes" that do not alter any existing route's
response format or business logic — they exist purely to serve stored MRI images back
to the browser and to render the newer history/detail pages, both of which then
fetch their actual data through the pre-existing JSON endpoints via JavaScript.

## 11.6 `/predict` Workflow (implementation-level detail)

1. Verify a file was included in the request (`"file" not in request.files` → 400).
2. Verify a filename was actually selected (empty filename → 400).
3. Verify the extension is one of `{jpg, jpeg, png, bmp, webp}` (`allowed_file()`) →
   400 if not.
4. Generate a unique `image_id` (`"MRI-" + uuid4().hex.upper()`).
5. Build the destination filename from `image_id` + original extension and save the
   uploaded file to `uploads/mri_scans/`.
6. Call `get_prediction(file_path)` (Section 11.3). If prediction fails, delete the
   saved file and return HTTP 500 with the error.
7. On success, open a database connection and `INSERT` a new row into `scans` with
   `patient_id = NULL`, the prediction, confidence, and all four class probabilities.
8. Return a JSON response containing the prediction, confidence, per-class scores,
   the generated `image_id`, and the new `scan_id`.

## 11.7 Report Generation Workflow (implementation-level detail)

1. Client sends a JSON body to `POST /reports` containing `image_id`, `name`, and
   optional `age`, `gender`, `phone`, `email`, `symptoms`, `clinical_notes`,
   `doctor_name`.
2. Server validates that `image_id` and `name` are present, and that `age` (if
   given) is a valid integer between 0 and 150.
3. The corresponding `scans` row is looked up by `image_id`; if not found, HTTP 404
   is returned.
4. The server checks whether a report already exists for that `scan_id`; if so, HTTP
   409 is returned along with the existing `report_id` (a report can only be created
   once per scan).
5. A new `patients` row is inserted, with a generated `patient_code`
   (`"PAT-" + uuid4().hex[:8].upper()`).
6. The `scans` row is updated to link `patient_id` to the newly created patient.
7. A formatted `report_text` string is constructed (Section 11.4 below) and inserted
   into `reports`, linked to both the `scan_id` and the new `patient_id`.
8. The response returns the new `report_id`, `patient_id`, `patient_code`,
   `image_id`, and the full `report_text`.

### 11.7.1 Generated Report Text (verbatim structure from `app.py`)

The server-side generated report includes, in order: a title line, patient name,
patient code, age, gender, MRI image ID, original filename, model prediction, model
confidence, a class-probability breakdown for all four classes, symptoms, clinical
notes, doctor name, and — critically — the fixed closing line:

> "DISCLAIMER: This is an AI model classification result, not a medical diagnosis."

This disclaimer is generated automatically for **every** report and is not optional
or user-editable, reinforcing the responsible-terminology requirement from Module 01.

## 11.8 Reports History and Retrieval

- `GET /reports` performs a `JOIN` across `reports`, `patients`, and `scans`, ordered
  by `reports.created_at DESC`, returning a summary list (patient code, name, image
  ID, prediction, confidence, created date) for the history page.
- `GET /reports/<id>` performs a wider `JOIN` returning full patient, scan, and
  report detail for a single report, for the report-view page.

## 11.9 Static Files and JavaScript Behaviour

Frontend interactivity is handled by page-specific JavaScript files:
`detector.js` (upload/predict UI logic), `hospital.js`, `reports-history.js`
(fetches and renders `GET /reports`), `report-view.js` (fetches and renders
`GET /reports/<id>`), and a shared `script.js`. Styling is centralized in
`static/css/style.css`. `[DETAIL NOT AVAILABLE IN SUPPLIED MATERIALS: line-by-line
JavaScript logic is present in the supplied files but is not reproduced verbatim here;
refer to the actual `.js` files in the ZIP for exact client-side implementation.]`

## 11.10 Starting the Application Locally

```powershell
.\.venv311\Scripts\Activate.ps1
python app.py
```

Then open a browser at:

```
http://127.0.0.1:5000/
```

The Flask development server is started with `debug=True` in `app.run(...)`, which is
appropriate for local development but is explicitly **not** a production deployment
configuration (see Module 13, Limitations, Section on deployment/security).

`[INSERT FIGURE: Website Home Page — Website Screenshots/Screenshot 2026-09-14 195617.png]`
`[INSERT FIGURE: MRI Detector Interface — Website Screenshots/Screenshot 2026-09-14 195721.png]`
`[INSERT FIGURE: Prediction Result Interface — Website Screenshots/Screenshot 2026-09-14 195740.png]`
`[INSERT FIGURE: Model Analysis Interface — Website Screenshots/Screenshot 2026-09-14 195917.png or 195959.png]`
`[INSERT FIGURE: Reports History Interface — Website Screenshots/Screenshot 2026-09-14 200021.png or 200031.png]`
`[INSERT FIGURE: Individual Report View — Website Screenshots/Screenshot 2026-09-14 200745.png or 200825.png]`

*(Exact screenshot-to-page mapping should be confirmed visually before final
insertion, since filenames are timestamp-based rather than descriptive.)*

## 11.11 Algorithms and Pseudocode

### Algorithm 1 — MRI Image Classification (single image)

```
INPUT: image_path
1. image ← load_img(image_path, target_size=(300,300), color_mode="rgb")
2. array ← img_to_array(image)
3. batch ← expand_dims(array, axis=0)
4. probabilities ← model.predict(batch)[0]      # DenseNet preprocessing happens
                                                  # inside the model graph
5. index ← argmax(probabilities)
6. prediction ← CLASS_NAMES[index]
7. confidence ← probabilities[index] * 100
8. RETURN prediction, confidence, probabilities
```

### Algorithm 2 — Training / Fine-Tuning Procedure

```
# Phase 1
1. Build clean_model: input -> augmentation -> preprocess -> DenseNet201(frozen)
                        -> GAP+GMP -> BN -> Dense512 -> Dropout -> Dense256
                        -> Dropout -> Dense4(softmax)
2. Compile with AdamW(lr=3e-4), SparseCategoricalCrossentropy
3. Fit for up to 15 epochs with ModelCheckpoint, ReduceLROnPlateau, EarlyStopping
4. Best weights (val_accuracy) restored automatically -> Phase 1 result: 96.1607% (epoch 14)

# Phase 2 (continues from in-memory Phase-1-restored weights; no reload from disk)
5. Unfreeze last 60 backbone layers (keep BatchNorm layers frozen) -> 43 trainable / 17 frozen
6. Recompile with AdamW(lr=1e-5)
7. Fit for up to 12 epochs with the same three callback types
8. Best weights restored -> Phase 2 result: 96.6964% (epoch 4) -> saved as
   BrainTumor_DenseNet201_PHASE2_best.keras
```

### Algorithm 3 — Flask `/predict` Inference Pipeline

```
ON POST /predict:
1. IF no file in request -> return 400
2. IF filename empty -> return 400
3. IF extension not in {jpg,jpeg,png,bmp,webp} -> return 400
4. image_id ← "MRI-" + uuid4().hex.upper()
5. save uploaded file to uploads/mri_scans/{image_id}.{ext}
6. result ← get_prediction(file_path)     # Algorithm 1
7. IF result failed -> delete file, return 500
8. INSERT INTO scans (...) VALUES (...)   # patient_id = NULL
9. RETURN JSON {prediction, confidence, class_scores, image_id, scan_id}
```

### Algorithm 4 — Report Generation and Database Insertion

```
ON POST /reports:
1. Parse JSON body -> image_id, name, age, gender, phone, email, symptoms,
                       clinical_notes, doctor_name
2. IF image_id or name missing -> return 400
3. IF age provided and invalid/out-of-range -> return 400
4. scan ← SELECT * FROM scans WHERE image_id = ?
5. IF scan is NULL -> return 404
6. existing ← SELECT report_id FROM reports WHERE scan_id = scan.scan_id
7. IF existing -> return 409 with existing report_id
8. patient_code ← "PAT-" + uuid4().hex[:8].upper()
9. INSERT INTO patients (...) -> patient_id
10. UPDATE scans SET patient_id = ? WHERE scan_id = ?
11. report_text ← format report (incl. disclaimer)
12. INSERT INTO reports (...) -> report_id
13. RETURN JSON {report_id, patient_id, patient_code, image_id, report_text}
```

### Algorithm 5 — Retrieving Report History

```
ON GET /reports:
1. rows ← SELECT reports.*, patients.*, scans.*
           FROM reports JOIN patients ON ... JOIN scans ON ...
           ORDER BY reports.created_at DESC
2. RETURN JSON {reports: [row for row in rows]}

ON GET /reports/<report_id>:
1. row ← SELECT (full joined detail) WHERE reports.report_id = ?
2. IF row is NULL -> return 404
3. RETURN JSON {report: row}
```
