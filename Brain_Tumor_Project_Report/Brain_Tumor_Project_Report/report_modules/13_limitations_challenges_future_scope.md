# MODULE 13 — LIMITATIONS, CHALLENGES, REPRODUCIBILITY, SECURITY, AND FUTURE SCOPE

## 13.1 Limitations / Drawbacks

| Limitation | Basis |
|---|---|
| **Glioma recall is comparatively weak (78.00%)**, with substantial confusion against Meningioma | Directly evidenced by the confusion matrix (Module 12) |
| **Dataset scope is limited to one public Kaggle dataset**; no external/independent hospital dataset was used to validate generalization | Module 03 — dataset section documents only the Nickparvar dataset as the data source |
| **Test-set performance (93.3125%) is measurably lower than validation performance (96.6964%)**, indicating some degree of optimistic bias from validation-based model/epoch selection | Module 10, Section 10.3 |
| **No explainability method (e.g., Grad-CAM, LIME) is implemented** — the model outputs a class and confidence score only, with no visual indication of which image regions influenced the prediction | Not present in `app.py`, notebook, or templates |
| **No tumor segmentation or localization** — the system performs whole-image classification only; it does not outline or measure the tumor region | Not present in the model architecture (Module 09) or application code |
| **No clinical validation** — the model has not been evaluated against clinician-adjudicated ground truth beyond the dataset's own labels, nor validated in a real clinical workflow | No such evidence in supplied materials |
| **Local-only Flask deployment** (`127.0.0.1:5000`, `debug=True`) — not configured for production, multi-user, or internet-facing use | `app.run(host="127.0.0.1", port=5000, debug=True)` in `app.py` |
| **Dependency on a specific model file and environment** — the application requires the exact `.keras` file and a compatible TensorFlow/Keras version (2.20.0/3.13.2) to load correctly | `app.py` load call, `custom_objects` requirement (Module 11) |
| **No authentication or access control on any route** — every route, including `/patients` and `/reports`, is publicly reachable by anyone able to access the local server, with no login mechanism | Absence of any auth-related code in `app.py` |
| **No explicit rate limiting or input-size limits on uploads** beyond file-extension checking | Not present in `app.py` (`allowed_file()` checks extension only, not file size) — `[DETAIL NOT AVAILABLE IN SUPPLIED MATERIALS: whether Flask's default `MAX_CONTENT_LENGTH` was configured elsewhere; no such configuration appears in the supplied `app.py`]` |
| **Regulatory/medical-device status** — the system has not undergone, and does not claim, any medical-device regulatory approval | Consistent with the project's own "AI Model Classification, not diagnosis" framing (Module 01) |

**Note on class imbalance:** the dataset is **not** imbalanced (Module 03) — 1,400
training and 400 test images per class — so class imbalance is explicitly **not**
listed as a limitation, consistent with the instruction not to claim imbalance where
none exists.

## 13.2 Challenges Faced (Engineering Considerations)

The following are documented either as explicit statements/comments found in the
supplied code and notebook, or are labelled as reasonable implementation
considerations where not explicitly confirmed:

| Challenge | Evidence / Status |
|---|---|
| **Keras version compatibility affecting loss configuration** — `SparseCategoricalCrossentropy` in the Keras version used (3.13.2) does not accept a `label_smoothing` argument in the way an earlier version might, requiring the loss call to be adjusted | Explicit code comment in the notebook: *"FIX FOR KERAS 3.13.2: SparseCategoricalCrossentropy does NOT accept label_smoothing in this Keras version"* — **confirmed** |
| **Model deserialization requiring `custom_objects`** — the `Lambda`-wrapped `preprocess_input` layer must be explicitly re-supplied via `custom_objects` at load time, or the model would fail to load correctly | `app.py` load call includes `custom_objects={"preprocess_input": ...}` — **confirmed** as a real requirement of the implementation |
| **Motivation for a portability/conversion experiment** — the presence of the diagnostic preprocessing-formula cell and the reconstructed-model cell suggests the original team investigated whether the `Lambda`-based preprocessing could be made more portable, and found the more "portable" version measurably reduced test accuracy | **Confirmed by notebook cells 3–4 and the comparative result in Module 12**; the underlying motivation (e.g., a prior deserialization difficulty) is an **implementation consideration**, not explicitly stated as a narrative in the supplied files |
| **Maintaining identical preprocessing between training and inference** — because preprocessing is embedded in the model graph itself (rather than as separate application code), the Flask app automatically uses the same preprocessing as training, avoiding a train/inference mismatch class of bug | **Confirmed** by architecture (Module 09) — this is a design choice that *avoids* a common category of challenge rather than a challenge that was hit |
| **Integrating the trained model with Flask** (loading a large `.keras` file, holding it in memory for the life of the process, exposing it through a single `get_prediction()` helper) | **Confirmed** implementation pattern in `app.py` |
| **Database persistence and relational integrity** — enforcing that a scan can have at most one report, and that a scan can exist before any patient record exists | **Confirmed** via the schema design (`UNIQUE` on `reports.scan_id`, nullable `scans.patient_id`) — Module 08 |
| **Windows path separator handling** in stored file paths | `[DETAIL NOT AVAILABLE IN SUPPLIED MATERIALS: the supplied app.py uses os.path.relpath(file_path, BASE_DIR), which is generally platform-appropriate; no explicit path-separator bug or fix is documented in the supplied files. Listed here only as a plausible implementation consideration for a Windows-based development environment, not a confirmed historical issue.]` |

## 13.3 Reproducibility

### 13.3.1 Training Environment

- Platform: Kaggle Notebooks
- GPU: 2× NVIDIA T4 (via `tf.distribute.MirroredStrategy`)
- Dataset: Nickparvar Brain Tumor MRI Dataset (Module 03)
- Split: stratified 80/20 of the 5,600-image training folder (seed 42) → 4,480
  train / 1,120 validation; 1,600-image test folder untouched
- Model: DenseNet201 backbone + custom head (Module 09)
- Hyperparameters: as documented in Module 10

### 13.3.2 Application Environment

| Requirement | Value |
|---|---|
| Python | 3.11.x |
| TensorFlow | 2.20.0 |
| Keras | 3.13.2 |
| Flask, Pillow, NumPy, Werkzeug | Required (exact pinned versions not present in supplied files) |

### 13.3.3 Startup

```powershell
.\.venv311\Scripts\Activate.ps1
python app.py
```

Website: `http://127.0.0.1:5000/`

### 13.3.4 Storage Locations

| Artifact | Location |
|---|---|
| Trained model | `BrainTumor_DenseNet201_PHASE2_best.keras` (project root, alongside `app.py`) |
| Database | `brain_tumor.db` (project root) |
| MRI uploads | `uploads/mri_scans/` |
| Templates | `templates/` |
| Static assets | `static/` |

## 13.4 Security / Privacy Considerations

The current implementation should be understood as a **local, single-user development
deployment**, not a production system:

- **Uploaded file handling:** files are validated only by extension
  (`allowed_file()`); there is no virus/malware scanning, no content-type
  verification beyond extension, and no explicit maximum file-size limit visible in
  the supplied code.
- **Storage:** uploaded MRI images are stored unencrypted on local disk
  (`uploads/mri_scans/`), and patient information (name, age, gender, phone, email)
  is stored unencrypted in the SQLite database.
- **Access control:** no authentication, authorization, or session management exists
  anywhere in `app.py`; any client able to reach the Flask process can call every
  route, including reading all patients (`/patients`) and all reports (`/reports`).
- **Local deployment:** the app binds to `127.0.0.1` (localhost) by default, which
  limits exposure to the local machine under typical use, but this is not equivalent
  to a security control and would need to be revisited before any network-facing
  deployment.
- **Medical privacy:** given that patient name, age, gender, phone, and email are
  collected and stored, a real deployment handling genuine patient data would need to
  consider applicable healthcare-data-privacy regulations (e.g., HIPAA in the U.S., or
  equivalent regional regulations) — **this project does not implement any such
  compliance controls**, and none should be assumed present.

**Current implementation vs. recommended future improvements:** everything above
describes what the system *currently* does; authentication, encryption, audit
logging, and compliance controls are **future recommendations** (Section 13.6), not
existing features.

## 13.5 Discussion Summary (see also Module 12, Section 12.6)

The overall discussion of *why* validation and test performance differ, class-wise
performance patterns, and the model-selection rationale between the original and
portable models is presented in full in Module 12 (Experimental Results and
Discussion) to keep numerical evidence and its interpretation together; this module
focuses on the system-level and engineering limitations that sit alongside those
results.

## 13.6 Future Scope

| Area | Description |
|---|---|
| External dataset validation | Evaluate the trained model against MRI data from a different source/institution to test generalization beyond the Nickparvar dataset |
| Larger and more diverse datasets | Incorporate additional labelled MRI data, particularly more Glioma examples with varied presentation, to target the weakest class |
| Clinical validation | Formal evaluation against clinician-adjudicated ground truth, ideally in collaboration with radiology professionals |
| Explainable AI | Add Grad-CAM, LIME, or similar visual-explanation techniques so predictions can be visually inspected (see Module 02 for examples from the literature) |
| Tumor localization / segmentation | Extend beyond whole-image classification to bounding-box or pixel-level tumor localization |
| Improved Glioma sensitivity | Targeted techniques (e.g., additional Glioma-focused augmentation, threshold calibration, or ensembling) to reduce Glioma→Meningioma confusion |
| Additional tumor categories | Extend the taxonomy beyond the current four classes if suitably labelled data becomes available |
| Better deployment infrastructure | Move beyond the Flask development server to a production WSGI server, with appropriate scaling |
| Authentication and authorization | Add user accounts/roles before handling real patient data in any shared environment |
| Secure cloud deployment | If deployed beyond a single local machine, add TLS, network security controls, and secrets management |
| Audit logs | Track who accessed or generated which reports, for accountability in a clinical-adjacent setting |
| Encrypted storage | Encrypt the SQLite database and/or stored MRI images at rest |
| Integration with hospital systems | Potential future interoperability with hospital information systems (out of current scope) |
| DICOM support | Add support for the DICOM medical-imaging format, rather than only common web image formats (jpg/png/bmp/webp) |
| Automated report enhancement | Richer, template-configurable report generation (e.g., PDF export, structured clinical fields) |

None of the items in this table are implemented in the current system; they are
explicitly forward-looking recommendations, consistent with the instruction not to
describe future-scope features as though they currently exist.
