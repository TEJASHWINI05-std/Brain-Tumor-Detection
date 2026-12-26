# MODULE 09 — CHAPTER 9: MODEL ARCHITECTURE

All details in this chapter are verified directly against the training notebook
(`brain-tumor-final training file.ipynb`, Cell 0 — model-building cell) and
`Project Facts.txt`.

`[INSERT FIGURE: DenseNet201-Based Classification Architecture — see
diagrams/d4_densenet_architecture.svg]`

## 9.1 Input

| Property | Value |
|---|---|
| Input shape | 300 × 300 × 3 (height × width × RGB channels) |
| Input layer name | `mri_image` |

## 9.2 Augmentation Block (train-time only)

A `tf.keras.Sequential` block named `MRI_Augmentation`, applied inside the model graph
immediately after the input layer:

```python
tf.keras.layers.RandomFlip("horizontal")
tf.keras.layers.RandomRotation(0.04)
tf.keras.layers.RandomZoom(height_factor=(-0.08, 0.08), width_factor=(-0.08, 0.08))
tf.keras.layers.RandomContrast(0.10)
```

Because this block is a Keras layer inside the model (not a separate offline
`tf.data` transform), it is active during `model.fit()` and automatically inactive
during `model.predict()`/`model.evaluate()` calls, matching Keras's standard
training/inference behaviour for these layer types.

## 9.3 Preprocessing Layer

```python
tf.keras.layers.Lambda(
    tf.keras.applications.densenet.preprocess_input,
    name="DenseNet201_Preprocess"
)
```

This applies the DenseNet family's standard ImageNet preprocessing (channel-wise
normalization matching what the pretrained backbone expects) **inside** the model
graph, meaning the exact same preprocessing function runs identically whether the
model is being trained, evaluated, or used for single-image inference in the Flask
app — this consistency is important, and is precisely what the model-conversion
experiment in Module 13 investigates the effect of changing.

## 9.4 Backbone

```python
backbone = tf.keras.applications.DenseNet201(
    include_top=False,
    weights="imagenet",
    input_shape=(300, 300, 3),
    pooling=None
)
```

- **Architecture family:** DenseNet201 (201-layer Dense Convolutional Network; see
  Module 02, Section 2.1, for the architectural background).
- **Weights:** initialized from ImageNet-pretrained weights (`weights="imagenet"`).
- **Top layers:** excluded (`include_top=False`) — only the convolutional
  feature-extraction portion is used; the original 1000-class ImageNet classification
  head is discarded and replaced with the custom head described below.
- **Pooling:** `pooling=None` — pooling is handled explicitly afterward (Section 9.5),
  not by the backbone itself.
- **Phase 1 trainable state:** `backbone.trainable = False` (fully frozen).
- **Phase 2 trainable state:** selectively unfrozen — see Module 10, Section 10.2.

## 9.5 Pooling and Concatenation

```python
gap = tf.keras.layers.GlobalAveragePooling2D(name="GlobalAveragePooling")(x)
gmp = tf.keras.layers.GlobalMaxPooling2D(name="GlobalMaxPooling")(x)
x = tf.keras.layers.Concatenate(name="GAP_GMP_Concat")([gap, gmp])
```

Both Global Average Pooling and Global Max Pooling are computed on the backbone's
final feature maps and concatenated, so the classification head receives both an
"average activation" summary and a "strongest activation" summary of each feature
channel, rather than only one pooling statistic.

## 9.6 Classification Head

```python
x = tf.keras.layers.BatchNormalization(name="Head_BatchNorm")(x)
x = tf.keras.layers.Dense(512, activation="swish", name="Dense_512")(x)
x = tf.keras.layers.Dropout(0.35, name="Dropout_512")(x)
x = tf.keras.layers.Dense(256, activation="swish", name="Dense_256")(x)
x = tf.keras.layers.Dropout(0.25, name="Dropout_256")(x)
outputs = tf.keras.layers.Dense(
    4, activation="softmax", dtype="float32", name="Tumor_Classification"
)(x)
```

| Layer | Purpose |
|---|---|
| `Head_BatchNorm` | Normalizes the concatenated pooled features before the dense layers, stabilizing training |
| `Dense(512, swish)` + `Dropout(0.35)` | First fully-connected block; Swish activation and a relatively strong dropout rate to reduce overfitting on a comparatively small (7,200-image) dataset |
| `Dense(256, swish)` + `Dropout(0.25)` | Second fully-connected block, progressively reducing dimensionality |
| `Dense(4, softmax, dtype=float32)` | Final classification layer producing a 4-way probability distribution over {Glioma, Meningioma, No Tumor, Pituitary}; `dtype="float32"` is set explicitly, consistent with safe output precision under mixed-precision training |

## 9.7 Model Totals

| Metric | Value |
|---|---|
| Model name | `BrainTumor_DenseNet201_Clean` |
| Total parameters | **20,436,292** |
| Phase 2 trainable parameters | **4,257,028** (see Module 10, Section 10.2) |

## 9.8 Optimizer and Loss (Phase 1 configuration)

```python
optimizer = tf.keras.optimizers.AdamW(learning_rate=3e-4, weight_decay=5e-5, clipnorm=1.0)
loss = tf.keras.losses.SparseCategoricalCrossentropy()
metrics = [tf.keras.metrics.SparseCategoricalAccuracy(name="accuracy")]
```

`SparseCategoricalCrossentropy` (rather than `CategoricalCrossentropy`) is used because
labels are stored as integer class indices (0–3) rather than one-hot vectors. The
notebook contains an explicit comment noting that `label_smoothing` was **not** passed
to this loss because the Keras 3.13.2 version in use does not accept that argument for
`SparseCategoricalCrossentropy` — this is documented as an implementation
consideration in Module 19 (Challenges).

## 9.9 Engineering Rationale vs. Implementation Fact (explicit distinction)

| Statement | Type |
|---|---|
| The model uses DenseNet201 with `include_top=False` and ImageNet weights | **Implementation fact** (verified in code) |
| Combining GAP and GMP is used because it lets the head see both "average" and "peak" activation signals | **Engineering rationale** (a reasonable inference about design intent, not a statement made explicitly in code comments) |
| Dropout rates of 0.35 and 0.25 were chosen to reduce overfitting | **Engineering rationale** — the dropout values themselves are implementation facts; the stated *reason* is inferred, standard practice |
| `dtype="float32"` on the output layer is set for output precision safety | **Engineering rationale**, standard Keras guidance for the final layer when mixed precision may be in use elsewhere in the pipeline; the project's notebook does not explicitly confirm mixed-precision training was enabled |
