# MODULE 00 — FRONT MATTER, ABSTRACT, AND USAGE NOTES

> **How to use this module set:** This report is delivered as a set of independently
> editable Markdown modules (files `00_...` to `15_...`), one per major report area,
> plus a separate folder of standalone diagram files (`/diagrams/`). Assemble them
> into your university's required chapter order using Module 15's "Report Assembly
> Map." Every module can be copied into Word/LaTeX and reformatted without breaking
> the others. Placeholders that need your own university-specific information are
> written in the form `[PLACEHOLDER: ...]`. Facts that could not be established from
> the supplied ZIP are marked `[DETAIL NOT AVAILABLE IN SUPPLIED MATERIALS]`.

---

## Title Page (placeholder)

**[PLACEHOLDER: University / Institution Name]**
**[PLACEHOLDER: Department Name]**

# Brain Tumor MRI Classification Using DenseNet201 with a Flask-Based Web Application for AI-Assisted Image Classification

A project report submitted in partial fulfilment of the requirements for
**[PLACEHOLDER: Degree Name, e.g., Bachelor of Engineering in Computer Science]**

Submitted by:
**[PLACEHOLDER: Student Name(s) and Registration/USN Number(s)]**

Under the guidance of:
**[PLACEHOLDER: Guide/Supervisor Name and Designation]**

**[PLACEHOLDER: Month, Year]**

---

## Certificate (placeholder)

This is to certify that the project report entitled **"Brain Tumor MRI Classification
Using DenseNet201 with a Flask-Based Web Application"** is a bona fide record of the
work carried out by **[PLACEHOLDER: Student Name(s)]** in partial fulfilment of the
requirements for **[PLACEHOLDER: Degree Name]** of **[PLACEHOLDER: University Name]**
during the academic year **[PLACEHOLDER: Year]**.

**[PLACEHOLDER: Guide's Name and Signature]**
**[PLACEHOLDER: Head of Department Name and Signature]**
**[PLACEHOLDER: External Examiner Signature]**

---

## Declaration (placeholder)

I/We hereby declare that the project report entitled **"Brain Tumor MRI Classification
Using DenseNet201 with a Flask-Based Web Application"** submitted for the degree of
**[PLACEHOLDER: Degree Name]** is my/our original work and has not been submitted
elsewhere for any other degree.

**[PLACEHOLDER: Student Name(s), Signature, Date]**

---

## Acknowledgement (placeholder)

**[PLACEHOLDER: Personal acknowledgement text — guide, department, family, etc.]**

---

## Abstract

Brain tumors are among the most critical conditions encountered in neuro-radiology,
and Magnetic Resonance Imaging (MRI) remains the primary non-invasive modality used
to visualize them. Manual interpretation of MRI scans is time-consuming and depends
heavily on radiologist expertise, motivating research into deep-learning-based
automated image classification as a decision-support aid.

This project implements and deploys a four-class brain tumor MRI image classification
system built on a **DenseNet201** convolutional neural network, transfer-learned from
ImageNet weights and fine-tuned in two stages, together with a **Flask** web
application that allows a user to upload an MRI image and receive an AI-generated
class prediction, a confidence score, and an optional structured patient report.

The model was trained and evaluated on the **Brain Tumor MRI Dataset** published by
Masoud Nickparvar on Kaggle, comprising 7,200 labelled MRI images distributed equally
across four classes — **Glioma, Meningioma, No Tumor, and Pituitary** tumor. Of the
5,600 training images, a stratified 80/20 split produced 4,480 training and 1,120
validation images, while the 1,600-image test set was kept completely untouched until
final evaluation. Training proceeded in two phases: Phase 1 trained only a custom
classification head on top of a frozen DenseNet201 backbone (best validation accuracy
96.1607% at epoch 14), and Phase 2 fine-tuned the last 60 backbone layers (43
non-BatchNormalization layers unfrozen, 17 BatchNormalization layers kept frozen) at a
reduced learning rate (best validation accuracy 96.6964% at epoch 4). On the final,
previously unseen 1,600-image test set, the deployed model — saved as
`BrainTumor_DenseNet201_PHASE2_best.keras` — achieved an overall test accuracy of
**93.3125% (1,493 / 1,600 correct)**, with strong performance on the No Tumor (100%
recall) and Pituitary (99.75% recall) classes, and comparatively weaker recall on the
Glioma class (78.00%), primarily due to confusion with Meningioma.

A reconstructed, more portable version of the model — using explicit `Rescaling` and
`Normalization` layers instead of the original DenseNet preprocessing `Lambda` layer —
was also built and evaluated as part of the project's engineering history, but scored
a lower test accuracy of 92.8750% (1,486/1,600) and was therefore **not** selected for
deployment.

The trained model is integrated into a Flask backend (`app.py`) with an SQLite
database (`brain_tumor.db`, tables `patients`, `scans`, `reports`) that stores
inference results and supports optional patient-report generation and report history
browsing. The application performs inference only; it does not retrain the model. The
system is explicitly framed as an **AI Model Classification** tool that produces a
**predicted class** with a **model confidence** score, and is not presented as a
substitute for professional medical diagnosis.

This report documents the dataset, model architecture, training methodology, test
results, model-selection experiment, web-application design, database design, and the
engineering limitations and future scope of the system as actually implemented.

**Keywords:** Brain Tumor MRI Classification, DenseNet201, Transfer Learning,
Fine-Tuning, Convolutional Neural Network, Flask Web Application, SQLite,
AI Model Classification, Medical Image Classification, Decision-Support System.

---

## Table of Contents (to be generated after final assembly)

`[PLACEHOLDER: Auto-generate from headings once modules are merged into one document.]`

## List of Figures / List of Tables / List of Abbreviations

See **Module 15 — List of Figures, List of Tables, and Report Assembly Map** for the
complete, numbered lists and figure/table placement instructions.

### Suggested List of Abbreviations

| Abbreviation | Meaning |
|---|---|
| MRI | Magnetic Resonance Imaging |
| CNN | Convolutional Neural Network |
| DL | Deep Learning |
| GAP | Global Average Pooling |
| GMP | Global Max Pooling |
| BN | Batch Normalization |
| DFD | Data Flow Diagram |
| ER (diagram) | Entity–Relationship Diagram |
| API | Application Programming Interface (used generically; the project does not expose a public REST API) |
| SQLite | Self-contained, file-based relational database engine used by the project |
| GPU | Graphics Processing Unit |
| UUID | Universally Unique Identifier |
