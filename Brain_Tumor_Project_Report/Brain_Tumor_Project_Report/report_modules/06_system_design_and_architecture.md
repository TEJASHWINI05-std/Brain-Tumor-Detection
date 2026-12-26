# MODULE 06 — CHAPTER 6: SYSTEM DESIGN AND ARCHITECTURE

All diagrams referenced in this chapter are also provided as **standalone, editable
SVG files** in the `/diagrams/` folder accompanying this report, so they can be
inserted, resized, or redrawn independently of this text. Each is summarized below
with a short "Diagram Explanation," matching the explanation embedded in the SVG
itself.

## 6.1 Overall System Architecture

**File:** `diagrams/d1_overall_architecture.svg`

This diagram shows the complete system at the highest level: the Kaggle training
environment and dataset on the left, producing a saved `.keras` model file; the Flask
application in the middle, which loads that file once at startup; and the frontend
templates, SQLite database, and local file storage that the Flask application
coordinates on the right, with the end user interacting through a browser.

**Diagram Explanation:** The DenseNet201 model is trained offline on Kaggle using the
Nickparvar Brain Tumor MRI dataset. The resulting `.keras` file is loaded once by the
Flask application at startup and used only for inference. The web application, upload
storage, and SQLite database together form the deployed system; no retraining occurs
at runtime.

**Report placement:** Chapter 6 (System Design) / Chapter 4 (Proposed System).

## 6.2 End-to-End System Workflow

**File:** `diagrams/d2_end_to_end_workflow.svg`

Traces a single user session step by step: opening the detector page, uploading an
image, server-side handling, preprocessing, inference, result return, and the
optional patient-report branch.

**Diagram Explanation:** This is the linear, end-to-end path a single MRI image
follows from upload through model inference to optional report generation. Steps
mirror the `/predict` and `/reports` routes in `app.py`.

**Report placement:** Chapter 4 (Proposed System) / Chapter 6 (System Design).

## 6.3 Training Pipeline

**File:** `diagrams/d3_training_pipeline.svg`

Shows the dataset-to-model path: dataset loading, stratified split, `tf.data`
pipeline construction, Phase 1 (frozen backbone) training, Phase 2 (fine-tuning)
training, and final evaluation on the untouched test set — including the key
numerical results at each stage.

**Diagram Explanation:** Phase 1 trains only the pooling/classification head on top of
a frozen ImageNet-initialised DenseNet201 backbone; Phase 2 unfreezes a limited set of
backbone layers at a low learning rate for fine-tuning.

**Report placement:** Chapter 10 (Training Methodology).

## 6.4 DenseNet201-Based Classification Architecture

**File:** `diagrams/d4_densenet_architecture.svg`

A layer-by-layer view of the model graph, from the 300×300×3 input, through
augmentation, DenseNet preprocessing, the DenseNet201 backbone, the dual
GAP+GMP pooling and concatenation, and the dense classification head down to the
four-way softmax output.

**Diagram Explanation:** Total parameters = 20,436,292. In Phase 1 the DenseNet201
backbone is fully frozen; in Phase 2 the last 60 backbone layers are selectively
unfrozen (43 non-BatchNorm layers trainable, 17 BatchNorm layers kept frozen).

**Report placement:** Chapter 9 (Model Architecture).

## 6.5 Flask Application Architecture

**File:** `diagrams/d5_flask_architecture.svg`

Shows how `app.py` sits between the browser and (a) the route table, (b) the Jinja2
templates and static assets, (c) the model-inference layer, and (d) `database.py` /
`brain_tumor.db`, with the trained model held in memory.

**Diagram Explanation:** `app.py` centralises route handling, calls the
model-inference helper `get_prediction()`, renders Jinja2 templates for pages, and
reads/writes patient, scan and report data through `database.py`.

**Report placement:** Chapter 11 (Flask Web Application).

## 6.6 Database ER Diagram

**File:** `diagrams/d6_er_diagram.svg`

See Module 08 for the full schema discussion; the diagram shows `patients`, `scans`,
and `reports` with their key attributes and relationship cardinalities.

**Diagram Explanation:** A patient can have multiple scans (`patient_id` in `scans` is
nullable until a report is created). Each scan has at most one report (`scan_id` is
UNIQUE in `reports`); each report also references its owning patient.

**Report placement:** Chapter 8 (Database Design).

## 6.7 DFDs (Levels 0–4)

See Module 07 for the full DFD explanations; diagram files:
`d7_dfd0_context.svg`, `d8_dfd1_level1.svg`, `d9_dfd2_inference.svg`,
`d10_dfd3_report_gen.svg`, `d11_dfd4_patient_scan_report.svg`.

## 6.8 Model-to-Web Integration Workflow

**File:** `diagrams/d12_model_web_integration.svg`

Shows the path a trained model file takes from the Kaggle notebook to being loaded
into the running Flask process and used by `get_prediction()`.

**Diagram Explanation:** The trained `.keras` file produced on Kaggle is copied into
the Flask project directory and loaded once at application startup; the website
performs inference only and never retrains or updates the model.

**Report placement:** Chapter 4 (Proposed System) / Chapter 11 (Flask Web
Application).

## 6.9 Diagrams Intentionally Not Included

Consistent with the actual implementation, no diagram in this report depicts
components that are not present in the project, such as cloud APIs, authentication
services, REST microservices beyond Flask's own routes, Redis, PostgreSQL, React,
Docker, or Kubernetes. The system is a single-process Flask application backed by a
single SQLite file and local disk storage.
