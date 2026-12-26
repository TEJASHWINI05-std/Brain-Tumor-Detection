# MODULE 14 — CONCLUSION, REFERENCES, AND APPENDICES

## 14.1 Conclusion

This project implemented a complete, end-to-end brain tumor MRI classification
system, spanning dataset preparation, model training, model evaluation, a documented
model-selection experiment, and a deployed web application backed by a relational
database.

The **dataset** used was the Nickparvar Brain Tumor MRI Dataset (7,200 images, four
balanced classes: Glioma, Meningioma, No Tumor, Pituitary), split into a 4,480-image
training set, a 1,120-image validation set (via stratified 80/20 split), and a
1,600-image test set that was kept untouched until final evaluation.

The **model** is a DenseNet201 backbone, ImageNet-pretrained and used through transfer
learning, with a custom Global-Average/Global-Max pooling and dense classification
head (20,436,292 total parameters). Training proceeded in two phases: a frozen-backbone
Phase 1 (best validation accuracy 96.1607% at epoch 14) and a selective
fine-tuning Phase 2 unfreezing the last 60 backbone layers (43 non-BatchNorm layers
trainable, 17 BatchNorm layers frozen; best validation accuracy 96.6964% at epoch 4).

On the untouched 1,600-image test set, the deployed model
(`BrainTumor_DenseNet201_PHASE2_best.keras`) achieved a **final test accuracy of
93.3125% (1,493/1,600 correct)**. Per-class results showed excellent performance on
No Tumor (100% recall) and Pituitary (99.75% recall), solid performance on Meningioma
(95.50% recall), and comparatively weaker performance on Glioma (78.00% recall),
driven mainly by Glioma–Meningioma confusion. A separately built, more "portable"
reconstructed model — using explicit `Rescaling`/`Normalization` layers in place of
the original DenseNet preprocessing `Lambda` — scored lower on the same test set
(92.8750%, 1,486/1,600) and was therefore rejected in favour of the original model.

The **Flask web application** (`app.py`, `database.py`) integrates this trained model
for inference only, providing pages for MRI upload and classification, model-analysis
information, a hospital directory, and patient-report generation, history, and detail
viewing, backed by an SQLite database with a `patients`/`scans`/`reports` schema that
enforces at-most-one-report-per-scan and supports a scan existing before any patient
record does.

**Practical achievement:** the project delivers a working, evaluable system rather
than a notebook-only experiment — one where the deployment model was chosen based on
a direct, evidence-based comparison against an alternative, and where every generated
report explicitly discloses that its output is an AI classification result, not a
medical diagnosis.

**Limitations** (Module 13) include the absence of explainability, segmentation,
external-dataset validation, clinical validation, and production-grade security/
authentication, together with a real, class-specific weakness in Glioma recall. These
are presented not as afterthoughts but as concrete, well-scoped directions for future
work (Module 13, Section 13.6).

## 14.2 References

**Dataset**

1. Nickparvar, M. *Brain Tumor MRI Dataset.* Kaggle.
   `https://www.kaggle.com/datasets/masoudnickparvar/brain-tumor-mri-dataset`

**Core architecture**

2. Huang, G., Liu, Z., van der Maaten, L., & Weinberger, K. Q. (2017). *Densely
   Connected Convolutional Networks.* In *Proceedings of the IEEE Conference on
   Computer Vision and Pattern Recognition (CVPR)*, 2017.
   `https://ar5iv.arxiv.org/html/1608.06993`

**Software / framework documentation** (consult directly for authoritative,
version-specific details, since this project uses TensorFlow 2.20.0 / Keras 3.13.2
at deployment time)

3. TensorFlow. *`tf.keras.applications.DenseNet201`* and
   *`tf.keras.applications.densenet.preprocess_input`* API documentation.
   `https://www.tensorflow.org/api_docs/python/tf/keras/applications`
4. Keras. *Keras 3 API documentation.* `https://keras.io/api/`
5. Flask. *Flask documentation.* `https://flask.palletsprojects.com/`
6. Python Software Foundation. *`sqlite3` — DB-API 2.0 interface for SQLite
   databases.* `https://docs.python.org/3/library/sqlite3.html`
7. SQLite. *SQLite documentation.* `https://www.sqlite.org/docs.html`

**Related brain-tumor MRI classification literature** (see Module 02 for full
discussion of each)

8. *Transparent brain tumor detection using DenseNet169 and LIME.*
   `https://www.ncbi.nlm.nih.gov/pmc/articles/PMC12316994/`
9. *Explainable Deep Learning in Medical Imaging: Brain Tumor and Pneumonia
   Detection.* `https://arxiv.org/pdf/2510.21823`
10. *Quantized Machine Learning Models for Medical Imaging in Low-Resource
    Healthcare Settings.* `https://arxiv.org/pdf/2605.19207`
11. *Optimized Weighted Voting System for Brain Tumor Classification Using MRI
    Images.* `https://arxiv.org/pdf/2603.28357`
12. *Dilated SE-DenseNet for brain tumor MRI classification.*
    `https://pmc.ncbi.nlm.nih.gov/articles/PMC11775108/`
13. *Fusion-Based Brain Tumor Classification Using Deep Learning and Explainable
    AI, and Rule-Based Reasoning.* `https://arxiv.org/pdf/2508.06891`
14. *Improved brain tumor classification through DenseNet121 based transfer
    learning.* PubMed. `https://pubmed.ncbi.nlm.nih.gov/40866773/`
15. *A Tumor Aware DenseNet Swin Hybrid Learning with Boosted and Hierarchical
    Feature Spaces for Large-Scale Brain MRI Classification.*
    `https://arxiv.org/pdf/2601.18330`

> **Verification note:** all reference URLs above were located via live web search
> at the time this report was written and reflect externally published material;
> bibliographic details beyond title/venue/URL (e.g., exact page numbers, volume
> numbers) were not fabricated — where such details were not visible in the source
> excerpt, they have been omitted rather than invented. `[Verify final citation
> formatting against your university's required citation style, e.g., IEEE, APA.]`

## 14.3 Appendices

### Appendix A — Important Project Code Excerpts

See Module 11 (Sections 11.2, 11.3, 11.6, 11.7) for the key `app.py` code excerpts
(model loading, `get_prediction()`, `/predict` and `/reports` route logic), and
Module 09/10 for the model-definition and training-configuration excerpts from the
notebook. Full source files (`app.py`, `database.py`, the training notebook) are
included alongside this report and are not reproduced in full here, per the
instruction not to dump entire source code into the main report body.

### Appendix B — Model Architecture Summary

See Module 09 in full; summary table:

| Property | Value |
|---|---|
| Backbone | DenseNet201 (ImageNet-pretrained, `include_top=False`) |
| Input | 300×300×3 |
| Pooling | GlobalAveragePooling2D + GlobalMaxPooling2D (concatenated) |
| Head | BatchNorm → Dense(512, swish) → Dropout(0.35) → Dense(256, swish) → Dropout(0.25) → Dense(4, softmax) |
| Total parameters | 20,436,292 |
| Phase 2 trainable parameters | 4,257,028 |

### Appendix C — Training Configuration

See Module 10 in full; summary table:

| | Phase 1 | Phase 2 |
|---|---|---|
| Backbone state | Frozen | Last 60 layers partially unfrozen (43 trainable / 17 BN frozen) |
| Optimizer | AdamW, lr=3e-4 | AdamW, lr=1e-5 |
| Epochs configured | 15 | 12 |
| Best val. accuracy | 96.1607% (epoch 14) | 96.6964% (epoch 4) |

### Appendix D — Database Schema

See Module 08 in full (tables `patients`, `scans`, `reports`, with all columns,
constraints, and relationships).

### Appendix E — Flask Route Summary

See Module 11, Section 11.5, for the complete verified route table.

### Appendix F — Installation and Execution Instructions

See Module 13, Section 13.3 (Reproducibility) for environment requirements and exact
startup commands.

### Appendix G — Additional Screenshots

The supplied `Website Screenshots/` folder contains nine PNG screenshots
(`Screenshot 2026-09-14 195617.png` through `Screenshot 2026-09-14 200825.png`)
covering the home, detector, prediction-result, model-analysis, reports-history, and
report-view pages. See Module 15 (List of Figures) and Module 11, Section 11.10, for
suggested figure placement.

### Appendix H — Additional Experimental Results

See Module 12, Section 12.5, for the restricted non-Glioma subset result
(98.4167%, 1,181/1,200) and its explicit interpretation warning.
