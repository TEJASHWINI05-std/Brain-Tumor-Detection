# MODULE 05 — CHAPTER 5: REQUIREMENTS / TOOLS AND TECHNOLOGIES

## 5.1 Training Environment (Kaggle)

| Item | Detail | Source |
|---|---|---|
| Platform | Kaggle Notebooks | Notebook dataset path `/kaggle/input/...`, model save path `/kaggle/working/...` |
| GPU strategy | `tf.distribute.MirroredStrategy()` across **2 x NVIDIA T4 GPUs** | Project Facts.txt; `strategy = tf.distribute.MirroredStrategy()` in notebook |
| Framework | TensorFlow / Keras (version used for training) | `print("TensorFlow:", tf.__version__)`, `print("Keras:", tf.keras.__version__)` printed in notebook; exact printed version numbers were not captured in the supplied text export — `[DETAIL NOT AVAILABLE IN SUPPLIED MATERIALS: exact TF/Keras version string printed during the Kaggle run]` |
| Other libraries | NumPy, scikit-learn (`train_test_split`, `classification_report`, `confusion_matrix`, `accuracy_score`) | Notebook imports |
| RAM / storage specifics | `[DETAIL NOT AVAILABLE IN SUPPLIED MATERIALS]` | Not present in supplied files |

## 5.2 Deployment / Local Inference Environment

The environment used to **run the Flask website locally** is distinct from the Kaggle
training environment and is documented explicitly in the project's own facts file and
run instructions:

| Software | Version / Detail |
|---|---|
| Python | 3.11.x |
| TensorFlow | 2.20.0 |
| Keras | 3.13.2 |
| Flask | (version not pinned in supplied files — `[DETAIL NOT AVAILABLE IN SUPPLIED MATERIALS: exact Flask version]`) |
| Pillow | Used for image handling (imported indirectly via `tf.keras.utils.load_img`) |
| NumPy | Used for array handling in `get_prediction()` |
| Werkzeug | `secure_filename` import in `app.py` (Flask's underlying WSGI toolkit) |
| SQLite | Built into Python's standard library (`sqlite3` module), used via `database.py` |

**Frontend technologies:**

- HTML (Jinja2 templates: `base.html`, `header.html`, `footer.html`, `index.html`,
  `detector.html`, `analysis.html`, `contact.html`, `hospital.html`,
  `reports_history.html`, `report_view.html`)
- CSS (`static/css/style.css`)
- JavaScript (`static/script.js`, `static/detector.js`, `static/hospital.js`,
  `static/reports-history.js`, `static/report-view.js`)

**Development tooling:** Visual Studio Code (as stated in the project brief supplied
alongside the ZIP; not independently verifiable from file contents, so treated as a
project fact rather than a code-derived fact).

## 5.3 Separation of Environments

| | Training Environment | Deployment Environment |
|---|---|---|
| Purpose | Train and evaluate the model | Serve the trained model for inference via the web app |
| Location | Kaggle (cloud, GPU-accelerated) | Local machine (`127.0.0.1:5000`) |
| Key artifact produced/consumed | Produces `BrainTumor_DenseNet201_PHASE2_best.keras` | Consumes the same `.keras` file, read-only |
| Framework version | TensorFlow/Keras version as run on Kaggle (exact string not captured — see 5.1) | TensorFlow 2.20.0 / Keras 3.13.2 |
| GPU | 2x NVIDIA T4 | `[DETAIL NOT AVAILABLE IN SUPPLIED MATERIALS: whether the local deployment machine uses a GPU or CPU-only inference]` |

## 5.4 Hardware Requirements Table (as supported by evidence)

| Component | Training (Kaggle) | Deployment (local) |
|---|---|---|
| GPU | 2x NVIDIA T4 | Not specified |
| CPU / RAM / Disk | Not specified | Not specified |

`[INSERT TABLE: Software Requirements — compiled from Sections 5.1–5.2 above]`
`[INSERT TABLE: Hardware Requirements — compiled from Section 5.4 above]`
