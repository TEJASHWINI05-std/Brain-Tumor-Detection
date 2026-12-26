# MODULE 10 — CHAPTER 10: TRAINING METHODOLOGY AND TRAINING RESULTS

## 10.1 Phase 1 — Frozen-Backbone Training

**Goal:** train only the newly added pooling/classification head, with the DenseNet201
backbone entirely frozen, so that the head learns to work with the pretrained
ImageNet features without the risk of destructively large early gradients disturbing
the pretrained weights.

| Setting | Value |
|---|---|
| Backbone state | Fully frozen (`backbone.trainable = False`) |
| Optimizer | AdamW, learning rate 3e-4, weight decay 5e-5, `clipnorm=1.0` |
| Loss | Sparse Categorical Crossentropy |
| Epochs configured | 15 (`clean_model.fit(..., epochs=15, ...)`) |
| Callbacks | `ModelCheckpoint` (save best `val_accuracy`), `ReduceLROnPlateau` (factor 0.5, patience 3, min_lr 1e-6), `EarlyStopping` (patience 5, `restore_best_weights=True`) |
| Checkpoint file | `BrainTumor_DenseNet201_PHASE1_best.keras` |

**Result:**

| Metric | Value |
|---|---|
| Best validation accuracy | **96.1607%** |
| Best epoch | **14** |
| Weights restored | Epoch 14 (via `EarlyStopping(restore_best_weights=True)`) |

> Note on the "20 epochs" figure sometimes referenced in project planning notes: the
> notebook's actual `fit()` call configures **15** epochs for Phase 1, not 20; this
> report uses the verified code value (15) rather than a planning estimate.

`[INSERT FIGURE: Phase 1 Training Accuracy — source: brain_tumor_plots/phase1_accuracy.png]`
`[INSERT FIGURE: Phase 1 Training and Validation Loss — source: brain_tumor_plots/phase1_loss.png]`

**Discussion:** A validation accuracy above 96% after only 14 epochs of head-only
training indicates that the ImageNet-pretrained DenseNet201 features already
transfer well to the MRI classification task, and that the classification head is
able to separate the four classes effectively using those fixed features alone. Early
stopping with `restore_best_weights=True` protects against any subsequent
overfitting in later epochs by keeping the epoch-14 weights rather than the final
epoch's weights.

## 10.2 Phase 2 — Fine-Tuning

**Goal:** selectively unfreeze the deeper backbone layers most relevant to
domain-specific texture and shape features, and fine-tune them jointly with the
classification head at a much lower learning rate, without disturbing the earlier,
more generic convolutional layers or destabilizing Batch Normalization statistics.

**Continuity from Phase 1:** the notebook explicitly does **not** reload the Phase 1
checkpoint file; `clean_model` is kept in memory with the Phase 1
`EarlyStopping`-restored (epoch 14) weights already in place, and Phase 2 continues
training from that in-memory state.

### 10.2.1 Layer Freezing Configuration

```python
backbone.trainable = True
for layer in backbone.layers:
    layer.trainable = False        # start fully frozen again

FINE_TUNE_LAYERS = 60
candidate_layers = backbone.layers[-FINE_TUNE_LAYERS:]   # last 60 backbone layers

for layer in candidate_layers:
    if isinstance(layer, tf.keras.layers.BatchNormalization):
        layer.trainable = False    # BN layers stay frozen
    else:
        layer.trainable = True     # everything else in this window becomes trainable
```

| Metric | Value |
|---|---|
| DenseNet layers considered for fine-tuning | 60 (last 60 layers of the backbone) |
| Trainable non-BatchNorm layers within that window | **43** |
| Frozen BatchNormalization layers within that window | **17** |
| Classification head | Fully trainable (all non-backbone layers set `trainable = True`) |

**Why BatchNormalization layers are kept frozen even within the unfrozen window:**
Fine-tuning BatchNormalization layers at a very small batch size or low learning rate
can cause their running mean/variance statistics to become unstable, particularly
early in fine-tuning, since the layer's normalization behaviour would otherwise begin
adapting to a much smaller, fine-tuning-phase gradient signal. Keeping BN layers
frozen (while training their neighbouring convolutional layers) is a widely used
practical strategy to stabilize fine-tuning of pretrained CNNs. *(This is presented as
engineering rationale supported by the visible code structure — the notebook does not
contain an explicit prose comment further justifying this specific choice beyond the
code itself.)*

### 10.2.2 Parameter Counts

| Metric | Value |
|---|---|
| Trainable parameters (Phase 2) | **4,257,028** |
| Total model parameters | 20,436,292 (unchanged — see Module 09) |

### 10.2.3 Optimizer, Callbacks, and Training Configuration

```python
optimizer_phase2 = tf.keras.optimizers.AdamW(learning_rate=1e-5, weight_decay=5e-5, clipnorm=1.0)
```

| Setting | Value |
|---|---|
| Learning rate | 1e-5 (roughly 30x lower than Phase 1's 3e-4) |
| Epochs configured | 12 (`clean_model.fit(..., epochs=12, ...)`) |
| Callbacks | `ModelCheckpoint` (best `val_accuracy`), `ReduceLROnPlateau` (factor 0.5, patience 2, min_lr 1e-7), `EarlyStopping` (patience 4, `restore_best_weights=True`) |
| Checkpoint file | `BrainTumor_DenseNet201_PHASE2_best.keras` |

**Result:**

| Metric | Value |
|---|---|
| Best validation accuracy | **96.6964%** |
| Best epoch | **4** |
| Weights restored | Epoch 4 |
| Actual epochs run before early stopping | 8 (per Project Facts.txt; consistent with `patience=4` triggering after 4 additional non-improving epochs following the epoch-4 best) |

`[INSERT FIGURE: Phase 2 Training Accuracy — source: brain_tumor_plots/phase2_accuracy.png]`
`[INSERT FIGURE: Phase 2 Training and Validation Loss — source: brain_tumor_plots/phase2_loss.png]`
`[INSERT FIGURE: Overall Training and Validation Accuracy — source: brain_tumor_plots/combined_accuracy.png]`
`[INSERT FIGURE: Overall Training and Validation Loss — source: brain_tumor_plots/combined_loss.png]`

**Discussion:** Fine-tuning improved best validation accuracy modestly, from 96.1607%
(Phase 1) to 96.6964% (Phase 2) — a gain of roughly half a percentage point. This is
consistent with a scenario in which the frozen backbone already provided strong,
transferable features (Section 10.1), leaving comparatively little headroom for
further improvement from partial fine-tuning; the small learning rate (1e-5) and the
narrow fine-tuning window (last 60 layers, BN frozen) were chosen precisely to make
cautious, incremental adjustments rather than large weight changes that could risk
overfitting the smaller fine-tuning gradient signal to noise in the 4,480-image
training set. The relatively fast early stopping (best result at epoch 4 of a
configured 12) further supports that most of the available fine-tuning benefit was
captured quickly.

## 10.3 Distinguishing Training Accuracy, Validation Accuracy, and Final Test Accuracy

These three numbers measure different things and **must not be conflated**:

| Metric | What it measures | Value | Used for |
|---|---|---|---|
| Training accuracy | Fit to the 4,480 images the model is actively learning from | Not separately tabulated as a single headline figure in the supplied materials beyond the plots — `[refer to brain_tumor_plots/phase1_accuracy.png and phase2_accuracy.png for the training-accuracy curves]` | Diagnosing underfitting/overfitting via the gap to validation accuracy |
| Validation accuracy | Fit to the 1,120 held-out-during-training images, checked after every epoch | 96.1607% (Phase 1) / 96.6964% (Phase 2) | Selecting which epoch's weights to keep (`ModelCheckpoint`, `EarlyStopping`), and tuning the learning rate schedule (`ReduceLROnPlateau`) |
| **Final test accuracy** | Fit to the 1,600 images the model has **never seen in any form** during training or model selection | **93.3125%** | The only number that should be reported as this project's real-world generalization performance (Module 12) |

**Critical clarification repeated for emphasis:** 96.6964% is a **validation**
accuracy, used only to choose which epoch's weights to keep during Phase 2 — it is
**not** the model's test accuracy and must never be reported as such. The verified,
official final test accuracy of this project is **93.3125%** (Module 12).

The gap between the best validation accuracy (96.6964%) and the final test accuracy
(93.3125%) is expected and typical: validation accuracy is measured on data that,
while not used to update weights directly, **was** used repeatedly to select
checkpoints and adjust the learning-rate schedule across many training epochs, which
can introduce a mild optimistic bias. The test set, by contrast, was touched exactly
once, after all model-selection decisions were finalized, making it the more reliable
indicator of real-world generalization. This gap is discussed further, per class, in
Module 12 (Final Test Results) and Module 16 (Discussion).
