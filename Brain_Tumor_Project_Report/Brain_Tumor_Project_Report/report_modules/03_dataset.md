# MODULE 03 — CHAPTER 3: DATASET

## 3.1 Dataset Source

The project uses the **Brain Tumor MRI Dataset** published by **Masoud Nickparvar** on
Kaggle:

`https://www.kaggle.com/datasets/masoudnickparvar/brain-tumor-mri-dataset`

This dataset was accessed in the training notebook from the path
`/kaggle/input/datasets/masoudnickparvar/brain-tumor-mri-dataset`, organized into
`Training` and `Testing` subdirectories, each further split into one folder per class.

## 3.2 Classes

The dataset (and this project's classifier) uses four classes:

| Class ID | Class Name (dataset folder) | Displayed Label in Web App |
|---|---|---|
| 0 | glioma | Glioma Tumor |
| 1 | meningioma | Meningioma Tumor |
| 2 | notumor | Healthy Brain |
| 3 | pituitary | Pituitary Tumor |

(The class order and web-application display labels are taken directly from
`CLASS_NAMES` in the training notebook and `app.py` respectively.)

## 3.3 Dataset Size and Split

| Split | Images | Per Class |
|---|---|---|
| Total images used | 7,200 | 1,800 |
| Provided "Training" folder (pre-split) | 5,600 | 1,400 |
| Provided "Testing" folder (untouched test set) | 1,600 | 400 |

The 5,600 images from the dataset's `Training` folder were further divided by the
project using a **stratified 80/20 split** (`sklearn.model_selection.train_test_split`,
`stratify=labels`, `random_state=42`) into:

| Sub-split | Images |
|---|---|
| Training (used to update model weights) | 4,480 |
| Validation (used for early stopping / checkpoint selection) | 1,120 |

The 1,600-image `Testing` folder was **not used at all** during training or
hyperparameter/model selection. It was evaluated only once, at the end, to produce the
final test metrics reported in Module 12. This training/validation/test separation is
the basis for treating the 93.3125% figure as a genuine, held-out test accuracy rather
than a validation score.

## 3.4 Class Balance

Because the dataset provides exactly 1,400 training images and 400 test images per
class, both the training pool and the test set are **perfectly class-balanced** across
the four categories. After the stratified 80/20 split, the class balance is preserved
proportionally in both the 4,480-image training set and the 1,120-image validation
set. **No class-imbalance handling (e.g., class weighting, oversampling) was required
or used**, because the source dataset is already balanced.

## 3.5 Ground Truth Labels

Labels are derived directly from the folder structure of the dataset (one folder per
class, as distributed by the dataset publisher). No additional manual annotation or
relabeling was performed by this project; the ground truth used for training and
evaluation is the label set provided by the dataset author.

## 3.6 Rationale for Dataset Choice

The Nickparvar Brain Tumor MRI Dataset was selected because it is a widely used,
publicly available, pre-organized four-class MRI dataset with a pre-defined
train/test split, which allows: (a) a clean separation between model-development data
and a genuinely unseen test set, and (b) direct comparability with the broader body of
brain-tumor MRI classification research that uses the same or closely related Kaggle
dataset (see Module 02, Literature Survey).

`[DETAIL NOT AVAILABLE IN SUPPLIED MATERIALS: the supplied ZIP does not include a
formal dataset license file or detailed per-source provenance of the underlying MRI
scans (e.g., originating hospital or public archive) beyond what Kaggle documents; if
required for submission, this should be sourced directly from the Kaggle dataset page.]`

## 3.7 Data Preprocessing

Two preprocessing stages are used, applied identically to every image regardless of
split:

1. **Decoding and resizing.** Each image is read (`tf.io.read_file`), decoded to 3
   channels (`tf.image.decode_image(..., channels=3)`), and resized with padding to
   **300 × 300 pixels** (`tf.image.resize_with_pad`, bilinear interpolation) so that
   the original aspect ratio is preserved without distortion.
2. **DenseNet-specific normalization.** The resized image is passed through
   `tf.keras.applications.densenet.preprocess_input`, applied as a `Lambda` layer
   *inside* the model graph (named `DenseNet201_Preprocess`) rather than as a
   separate offline step. This keeps preprocessing consistent between training and
   inference, since the same model graph is used for both (see Module 09).

## 3.8 Data Augmentation

Augmentation is applied **only to the training split**, as a set of Keras layers
executed on-GPU inside the model graph (named `MRI_Augmentation`), so it affects only
what the model sees during the forward pass on training batches and has no effect on
validation or test images:

| Augmentation | Parameter |
|---|---|
| Random horizontal flip | `RandomFlip("horizontal")` |
| Random rotation | `RandomRotation(0.04)` |
| Random zoom | `RandomZoom(height_factor=(-0.08, 0.08), width_factor=(-0.08, 0.08))` |
| Random contrast | `RandomContrast(0.10)` |

These are comparatively mild transformations (small rotation/zoom/contrast ranges),
consistent with the goal of increasing training-data diversity without introducing
anatomically implausible distortions into MRI images (for example, vertical flipping,
which could alter left/right anatomical orientation, is **not** used).

## 3.9 Dataset Organization Summary

```
brain-tumor-mri-dataset/
├── Training/
│   ├── glioma/        (1,400 images -> split into 1,120 train / 280 val*)
│   ├── meningioma/     (1,400 images -> split into 1,120 train / 280 val*)
│   ├── notumor/        (1,400 images -> split into 1,120 train / 280 val*)
│   └── pituitary/      (1,400 images -> split into 1,120 train / 280 val*)
└── Testing/            (untouched until final evaluation)
    ├── glioma/         (400 images)
    ├── meningioma/     (400 images)
    ├── notumor/        (400 images)
    └── pituitary/      (400 images)
```
\* Per-class train/validation counts after the stratified 80/20 split are proportional
(1,120 and 280 respectively per class) given the split is stratified and each class
starts with exactly 1,400 images; the notebook logs only the aggregate 4,480/1,120
totals, not a printed per-class breakdown table, so the per-class figures above are a
direct arithmetic consequence of stratification rather than a value read verbatim from
a log. `[Verify against notebook console output if an exact per-class log is required.]`

## 3.10 Dataset Sample Images

The project ZIP includes a `Dataset Samples/` folder containing representative
training and testing images per class (e.g., `Tr-gl_102.jpg` for a glioma training
sample, `Te-pi_10.jpg` for a pituitary test sample, `Tr-no_1020.jpg` for a no-tumor
training sample, `Tr-aug-me_15.jpg` / `Te-aug-me_11.jpg` for meningioma samples).

`[INSERT FIGURE: Representative MRI Images from the Dataset — suggested source files:
Dataset Samples/Tr-gl_102.jpg (Glioma), Dataset Samples/Tr-aug-me_15.jpg (Meningioma),
Dataset Samples/Tr-no_1020.jpg (No Tumor), Dataset Samples/Tr-pi_1023.jpg (Pituitary)]`

`[INSERT TABLE: Dataset Class Distribution — use the table in Section 3.2/3.3 above]`
