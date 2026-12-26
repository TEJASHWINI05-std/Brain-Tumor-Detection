# MODULE 01 — CHAPTER 1: INTRODUCTION

## 1.1 Background

A brain tumor is an abnormal mass of cells growing within or around the brain.
Magnetic Resonance Imaging (MRI) is the standard non-invasive imaging modality used
to visualize soft-tissue structures of the brain, because it offers strong contrast
between healthy and abnormal tissue without ionizing radiation. Radiologists examine
MRI scans slice by slice to identify the presence, type, and extent of a tumor, a
process that requires years of specialized training.

Among the most commonly studied tumor types in MRI-based classification research are:

- **Glioma** — tumors arising from glial cells within the brain or spinal cord.
- **Meningioma** — tumors arising from the meninges, the membranes surrounding the
  brain and spinal cord.
- **Pituitary tumor** — tumors arising in or near the pituitary gland.
- **No Tumor** — MRI scans showing no visible tumor, used as the negative class.

These four categories form the classification target of this project.

## 1.2 Role of MRI in Brain Tumor Analysis

MRI provides multi-planar, high-resolution views of brain tissue and is central to
tumor detection, localization, and treatment planning. However, MRI interpretation is
qualitative and depends on the radiologist's experience; subtle or early-stage tumors,
or tumors with ambiguous imaging characteristics, can be difficult to classify
consistently. This creates an opportunity for computer-aided analysis to act as a
supporting, second-opinion tool.

## 1.3 Challenges of Manual Interpretation

Manual MRI interpretation faces several practical challenges:

- **Time cost** — detailed review of an MRI series is time-intensive, particularly in
  high-patient-volume settings.
- **Inter-observer variability** — different radiologists may classify the same scan
  differently, especially for tumors with overlapping visual characteristics (for
  example, glioma and meningioma can present similarly in certain views).
- **Availability of specialists** — access to experienced neuro-radiologists is not
  uniform across regions and institutions.
- **Fatigue-related error** — as with any manually reviewed diagnostic task, reviewer
  fatigue can affect consistency over long shifts.

## 1.4 Role of Deep Learning in Medical Image Classification

Convolutional Neural Networks (CNNs) have become the dominant approach for automated
image classification because they learn hierarchical visual features directly from
pixel data, without hand-engineered feature extraction. In medical imaging, CNNs
pretrained on large natural-image datasets such as ImageNet are commonly reused
through **transfer learning**: the pretrained convolutional backbone is repurposed as
a general-purpose feature extractor and then adapted — either by training only a new
classification head, or by additionally fine-tuning some backbone layers — to a
domain-specific task such as MRI tumor classification. This project follows exactly
this pattern using the **DenseNet201** architecture (see Module 09 — Model
Architecture).

## 1.5 Motivation for the Project

The motivation for this project is to explore whether a transfer-learned CNN can
achieve strong, measurable classification performance on a public brain tumor MRI
dataset, and whether such a model can be practically packaged into an end-to-end,
usable software system — covering training, evaluation, model selection, and a
functioning web interface — rather than remaining a notebook-only experiment. The
project treats model deployment, data storage, and report generation as first-class
engineering concerns, not as an afterthought to model training.

## 1.6 Problem Statement

Given an MRI brain scan image, automatically classify it into one of four categories —
**Glioma, Meningioma, No Tumor, or Pituitary tumor** — using a trained deep learning
model, and make this classification accessible through a web application that a
non-technical user can operate, while recording the classification result and
enabling the generation of a structured, exportable report.

## 1.7 Aim

To design, train, evaluate, and deploy a DenseNet201-based four-class brain tumor MRI
image classification model, and to integrate it into a Flask web application backed
by an SQLite database, so that MRI images can be classified, results stored, and
reports generated end-to-end.

## 1.8 Objectives

1. Curate a training/validation/test split of the Brain Tumor MRI Dataset (Nickparvar)
   suitable for supervised four-class classification.
2. Build a DenseNet201-based transfer-learning model with a custom pooling and dense
   classification head.
3. Train the model in two phases — a frozen-backbone phase and a selective
   fine-tuning phase — using early stopping and learning-rate reduction.
4. Evaluate the trained model on a completely untouched test set and report accuracy,
   per-class precision/recall/F1-score, and a confusion matrix.
5. Investigate a reconstructed, more portable version of the preprocessing pipeline
   and objectively compare it against the original model before selecting a
   deployment model.
6. Integrate the selected model into a Flask web application with image upload,
   inference, result display, and model-analysis pages.
7. Design and implement an SQLite database (`patients`, `scans`, `reports`) to persist
   scan results and support report generation and history browsing.
8. Present classification results using responsible terminology (**AI Model
   Classification**, **Model Confidence**, **predicted class**) rather than diagnostic
   language.

## 1.9 Scope

The scope of this project **includes**:

- Training and evaluating a single four-class image classification model on a fixed,
  publicly available MRI dataset.
- A locally run Flask web application (single-machine deployment, `127.0.0.1:5000`)
  providing MRI upload, prediction, model-analysis information, hospital-information,
  and report-generation/history pages.
- An SQLite-backed data layer for scans, patients, and reports.

The scope **excludes**:

- Any form of tumor segmentation or localization (the model performs whole-image
  classification only; it does not draw bounding boxes or outline tumor regions).
- Any real-time or production-grade cloud deployment, authentication system, or
  multi-user access control.
- Clinical validation, regulatory certification, or use as an actual diagnostic
  device.
- Retraining or continual learning at inference time — the deployed website performs
  inference using a fixed, pre-trained model only.

## 1.10 Expected Contribution

The project's practical contribution is a working reference implementation that
connects three areas that are frequently treated separately in coursework: (1) a
properly-evaluated transfer-learning image classifier with a train/validation/test
protocol that avoids test-set leakage, (2) a deliberate, evidence-based model-selection
step between two candidate deployment models, and (3) a full-stack web application
(Flask + SQLite + HTML/CSS/JS) that consumes the trained model purely for inference and
persists results in a normalized relational schema.

## 1.11 Project Boundaries and Responsible-Use Statement

The system is a **machine-learning image classification tool for research and
educational purposes**. It produces a **predicted class** and a **model confidence**
percentage, computed purely from the statistical patterns learned during training. It
does **not** constitute a medical diagnosis, and its output should not be used as the
sole basis for any clinical decision. This distinction is maintained consistently
throughout this report and is also reflected in the generated report text produced by
the web application itself, which includes an explicit disclaimer (see Module 11).
