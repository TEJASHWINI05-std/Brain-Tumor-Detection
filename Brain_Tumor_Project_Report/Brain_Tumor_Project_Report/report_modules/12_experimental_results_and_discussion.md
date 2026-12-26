# MODULE 12 — CHAPTER 12: EXPERIMENTAL RESULTS, MODEL SELECTION, AND DISCUSSION

## 12.1 Final Test Evaluation Setup

The final, deployed model (`BrainTumor_DenseNet201_PHASE2_best.keras`) was evaluated
**exactly once** on the 1,600-image test set — the same set held out untouched since
Module 03 — with **no augmentation and no shuffling**, matching the notebook's final
evaluation cell.

## 12.2 Overall Test Accuracy

| Metric | Value |
|---|---|
| **Overall test accuracy** | **93.3125%** |
| Correct predictions | **1,493 / 1,600** |

`[INSERT FIGURE: Final Test Confusion Matrix — source: brain_tumor_plots/confusion_matrix.png]`
`[INSERT FIGURE: Normalized Confusion Matrix — source: brain_tumor_plots/normalized_confusion_matrix.png]`

## 12.3 Confusion Matrix (verified against `Project Facts.txt`)

|  | Predicted: Glioma | Predicted: Meningioma | Predicted: No Tumor | Predicted: Pituitary |
|---|---|---|---|---|
| **Actual: Glioma** | 312 | 60 | 25 | 3 |
| **Actual: Meningioma** | 3 | 382 | 2 | 13 |
| **Actual: No Tumor** | 0 | 0 | 400 | 0 |
| **Actual: Pituitary** | 0 | 1 | 0 | 399 |

## 12.4 Per-Class Metrics

| Class | Precision | Recall | F1-score | Class Accuracy (Recall, %) |
|---|---|---|---|---|
| Glioma | 0.9905 | 0.7800 | 0.8727 | 78.00% |
| Meningioma | 0.8623 | 0.9550 | 0.9063 | 95.50% |
| No Tumor | 0.9368 | 1.0000 | 0.9674 | 100.00% |
| Pituitary | 0.9614 | 0.9975 | 0.9791 | 99.75% |
| **Macro average** | **0.9377** | **0.9331** | **0.9314** | — |

## 12.5 Restricted Non-Glioma Subset Result — Interpretation Warning

A restricted evaluation limited to the Meningioma, No Tumor, and Pituitary classes
only (1,200 of the 1,600 test images) achieves:

```
1,181 / 1,200 = 98.4167%
```

**This figure must not be reported, presented, or interpreted as the model's overall
test accuracy.** It measures performance on a subset that deliberately excludes the
weakest-performing class (Glioma). The single official, overall test accuracy figure
for this project is **93.3125%**, computed on the full 1,600-image test set across
all four classes. This subset figure is retained in this report only to document
that it exists and to explicitly flag the distinction, per the project's own
fact-checking requirement.

## 12.6 Discussion of Confusion Matrix Results

**Glioma recall is the weakest metric (78.00%).** Of 400 true Glioma test images, 312
were correctly classified, but 60 were misclassified as Meningioma and 25 as No Tumor
(3 as Pituitary). This is the single largest source of overall test-set error, and it
dominates the ~6.7-percentage-point gap between the 96.6964% Phase 2 validation
accuracy and the 93.3125% final test accuracy (Module 10, Section 10.3).

**Glioma ↔ Meningioma confusion is the dominant error mode.** The 60 Glioma-images
misclassified as Meningioma represent the single largest off-diagonal cell in the
entire confusion matrix. This is directionally consistent with the wider MRI
classification literature (Module 02), where Glioma and Meningioma are repeatedly
noted as visually overlapping tumor types in certain views, which can make them
difficult to separate even for expert human reviewers, and evidently remains
difficult for this trained model as well. This is reflected in Meningioma's own
precision (0.8623) being noticeably lower than its recall (0.9550) — a symptom of the
model over-predicting "Meningioma" partly by absorbing true Glioma cases.

**No Tumor and Pituitary classes are classified almost perfectly.** No Tumor achieves
100% recall (all 400 correctly identified) with 0.9368 precision (a small number of
Meningioma images are misclassified as No Tumor). Pituitary achieves 99.75% recall
(399/400) and 0.9614 precision. These two classes appear to have the most visually
distinctive characteristics relative to the other classes, from the model's learned
feature space.

**Why overall accuracy should be interpreted alongside per-class metrics.** A single
93.3125% headline number obscures a roughly 22-percentage-point spread between the
best-performing class (No Tumor, 100%) and the worst-performing class (Glioma, 78%).
Because the test set is class-balanced (400 images per class), this spread is not an
artifact of class imbalance; it is a genuine, class-specific limitation in the model's
learned decision boundaries, and is why this report presents the full per-class
precision/recall/F1 table (Section 12.4) and confusion matrix (Section 12.3) alongside
the single accuracy figure rather than in place of it.

**Do not infer clinical suitability from these metrics alone.** A 93.3125% overall
test accuracy, or even a 100% recall on one class, does not by itself establish that
the system is suitable for clinical use; such a conclusion would additionally require
clinical validation, external dataset testing, and regulatory review, none of which
were performed in this project (see Module 13, Limitations).

## 12.7 Model Conversion / Portability Experiment and Model Selection

### 12.7.1 Motivation

The training notebook includes a diagnostic cell (Cell 3) that empirically tests
several candidate normalization formulas against `preprocess_input`'s actual output,
apparently to understand exactly what numerical transformation the original DenseNet
preprocessing performs — likely in service of trying to reconstruct that behaviour
using more explicit, portable Keras layers rather than a `Lambda`-wrapped function
call (which can be more fragile across Keras/TensorFlow versions during model
saving/loading).

### 12.7.2 The Reconstructed Portable Model

A second model was built (Cell 4 of the notebook, "FINAL PORTABLE MODEL"), reusing
the **exact trained weights** from the original model (no retraining), but replacing
the `DenseNet201_Preprocess` `Lambda` layer with an explicit combination of
`Rescaling(1/255)` and `Normalization` layers, intended to reproduce the same
numerical effect using layer types considered more portable/serializable than a
`Lambda`-wrapped function reference.

### 12.7.3 Comparative Test Results

| Model | Test Accuracy | Correct / Total |
|---|---|---|
| Original Phase 2 best (`BrainTumor_DenseNet201_PHASE2_best.keras`) | **93.3125%** | 1,493 / 1,600 |
| Reconstructed portable model | 92.8750% | 1,486 / 1,600 |
| **Difference** | **−0.4375 percentage points** | **7 fewer correct predictions** |

### 12.7.4 Model Selection Outcome

Because the reconstructed portable model scored measurably lower on the untouched
test set (7 fewer correct predictions out of 1,600), **it was not selected for
deployment**. The Flask application (`app.py`) loads and uses only the original
`BrainTumor_DenseNet201_PHASE2_best.keras` file, with its original
`DenseNet201_Preprocess` `Lambda` layer and the matching `custom_objects` mapping at
load time (Module 11, Section 11.2).

### 12.7.5 Why This Experiment Is Documented Despite Not Being Deployed

- **Reproducibility** — it records a design path that was investigated and its
  measured outcome, so the decision is not lost to project history.
- **Engineering evaluation** — it demonstrates that even a seemingly equivalent
  reformulation of a preprocessing step can produce a small but real accuracy
  regression, reinforcing why the original preprocessing `Lambda` was kept in the
  deployed model rather than assumed to be safely replaceable.
- **Model-selection transparency** — it shows the selection between the two
  candidate models was based on a direct, like-for-like comparison on the same
  untouched test set, rather than an unverified assumption that the "cleaner"
  reconstruction would perform equivalently.

## 12.8 Summary Table: The Five Key Percentages (disambiguated)

| Value | What it is | Correct usage |
|---|---|---|
| 96.1607% | Phase 1 best **validation** accuracy | Used only to select the Phase 1 checkpoint |
| 96.6964% | Phase 2 best **validation** accuracy | Used only to select the Phase 2 (deployed) checkpoint — **not** a test result |
| **93.3125%** | **Official final test accuracy** (full 1,600-image test set, deployed model) | **The number to report as this project's real-world performance** |
| 92.8750% | Test accuracy of the **rejected** reconstructed portable model | Documents a rejected engineering alternative, **not deployed** |
| 98.4167% | Test accuracy on a **restricted 1,200-image, 3-class subset** (excludes Glioma) | Documents a subset analysis only — **never the overall accuracy** |
