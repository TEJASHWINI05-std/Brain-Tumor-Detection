# MODULE 04 — CHAPTER 4: SYSTEM ANALYSIS (EXISTING VS. PROPOSED SYSTEM)

## 4.1 Existing / Manual Approach

In conventional clinical practice, brain tumor MRI interpretation follows a manual
workflow:

1. A radiologist or neuro-radiologist visually reviews the MRI series slice by slice.
2. The reviewer identifies whether an abnormal mass is present and estimates its type,
   location, and extent based on visual characteristics and clinical experience.
3. Findings are documented in a written radiology report, often after cross-referencing
   with other imaging sequences or prior scans.

### 4.1.1 Limitations of the Manual Approach

- **Time-intensive** — full review of an MRI series takes meaningful clinician time
  per case.
- **Dependent on expert interpretation** — classification quality is tied to the
  individual reviewer's training and experience.
- **Inter-observer variability** — different reviewers can reach different
  conclusions, particularly for visually similar tumor types (e.g., glioma vs.
  meningioma, which this project's own results in Module 12 show to be a genuine
  source of confusion even for a trained model).
- **Consistency at scale** — manual review does not scale linearly with patient
  volume without proportionally more specialist time.

These limitations motivate automated image-classification tools as a **decision-support
aid**, not as a replacement for expert review (see Module 01, Section 1.11).

## 4.2 Proposed System

The proposed system automates the *classification* step using a trained CNN, and wraps
it in a web application that a user can operate without needing to run any machine
learning code directly. The high-level data path is:

```
MRI image
  -> upload through Flask web interface (detector page)
  -> server-side validation (file presence, extension)
  -> image saved to local disk (uploads/mri_scans/)
  -> image preprocessing (resize to 300x300, DenseNet201 preprocessing)
  -> DenseNet201 model inference
  -> four-class probability vector
  -> predicted class (argmax) + confidence (max probability)
  -> result stored in SQLite (scans table)
  -> (optional) patient details entered -> report generated and stored (reports table)
  -> report retrievable via report history/view pages
```

### 4.2.1 Model Training vs. Model Inference vs. Web Application vs. Database Layer

These four concerns are implemented as **separate stages/components** and should not
be conflated:

| Concern | Where it happens | What it does |
|---|---|---|
| **Model training** | Kaggle notebook (`brain-tumor-final training file.ipynb`), offline, GPU-accelerated | Learns model weights from the labelled training/validation data (Phase 1 + Phase 2, Module 10) |
| **Model inference** | Flask backend, `get_prediction()` in `app.py`, at request time | Loads the already-trained `.keras` file once and computes predictions on new, user-uploaded images; **weights are never updated** |
| **Web application** | Flask routes + Jinja2 templates + static assets | Provides the user interface: upload, results display, model-analysis information, hospital directory, contact, report pages |
| **Database layer** | SQLite via `database.py` | Persists `patients`, `scans`, and `reports` records; supports report creation, retrieval, and history browsing |

**Key clarification (repeated because it is easy to conflate):** the website performs
**inference only**. It loads `BrainTumor_DenseNet201_PHASE2_best.keras` once at
startup (`tf.keras.models.load_model(...)`) and calls `model.predict()` on each
uploaded image; it never calls `model.fit()` and never modifies the trained weights.

## 4.3 Feasibility Considerations

- **Technical feasibility** — implemented using a common, well-documented stack
  (TensorFlow/Keras, Flask, SQLite), all of which run on a single local machine for
  the deployed application (training itself required the more substantial Kaggle GPU
  environment; see Module 05).
- **Data feasibility** — a suitably sized, pre-labelled, and pre-split public dataset
  (Module 03) was available and used as-is, without requiring new data collection.
- **Operational feasibility** — the application is designed to be started with two
  commands (`Activate.ps1` then `python app.py`) and used through a standard web
  browser, requiring no specialized client software (see Module 22, Reproducibility).

`[INSERT FIGURE: Overall Proposed System Architecture — see diagrams/d1_overall_architecture.svg]`
`[INSERT FIGURE: Proposed System Workflow — see diagrams/d2_end_to_end_workflow.svg]`
