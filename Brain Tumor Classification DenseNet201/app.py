import os
import uuid

import numpy as np
import tensorflow as tf
from flask import Flask, request, jsonify, render_template, send_from_directory
from werkzeug.utils import secure_filename

from database import DATABASE_PATH, db, now, init_db


BASE_DIR = os.path.dirname(os.path.abspath(__file__))
MODEL_PATH = os.path.join(BASE_DIR, "BrainTumor_DenseNet201_PHASE2_best.keras")
UPLOAD_FOLDER = os.path.join(BASE_DIR, "uploads/mri_scans/")
ALLOWED_EXTENSIONS = {"jpg", "jpeg", "png", "bmp", "webp"}
CLASS_NAMES = ["Glioma Tumor", "Meningioma Tumor", "Healthy Brain", "Pituitary Tumor"]


app = Flask(__name__)
app.config["UPLOAD_FOLDER"] = UPLOAD_FOLDER
os.makedirs(UPLOAD_FOLDER, exist_ok=True)


def allowed_file(filename):
    return "." in filename and filename.rsplit(".", 1)[1].lower() in ALLOWED_EXTENSIONS


def get_prediction(image_path):
    try:
        img = tf.keras.utils.load_img(
            image_path,
            target_size=(300, 300),
            color_mode="rgb"
        )

        arr = tf.keras.utils.img_to_array(img)

        probabilities = model.predict(
            np.expand_dims(arr, axis=0),
            verbose=0
        )[0]

        index = int(np.argmax(probabilities))
        prediction = CLASS_NAMES[index]
        confidence = float(probabilities[index] * 100)

        scores = {
            name: round(float(p * 100), 2)
            for name, p in zip(CLASS_NAMES, probabilities)
        }

        print("\n" + "=" * 65)
        print("                 MRI MODEL PREDICTION")
        print("=" * 65)
        print(f"Image       : {os.path.basename(image_path)}")
        print(f"Prediction  : {prediction}")
        print(f"Confidence  : {confidence:.2f}%\n")
        print("Class Probabilities:")
        print("-" * 65)

        for name, p in zip(CLASS_NAMES, probabilities):
            print(f"{name:<25} : {p * 100:>8.2f}%")

        print("=" * 65 + "\n")

        return {
            "success": True,
            "prediction": prediction,
            "confidence": round(confidence, 2),
            "class_scores": scores
        }

    except Exception as e:
        print(f"Prediction error: {e}")
        return {
            "success": False,
            "error": str(e)
        }


init_db()

print("=" * 65)
print("Loading Brain Tumor DenseNet201 Phase-2 model...")
print("=" * 65)

model = tf.keras.models.load_model(
    MODEL_PATH,
    custom_objects={
        "preprocess_input":
            tf.keras.applications.densenet.preprocess_input
    },
    compile=False,
)

print("✓ Model loaded successfully")
print("✓ Input shape :", model.input_shape)
print("✓ Output shape:", model.output_shape)
print("✓ Parameters  :", model.count_params())
print("✓ SQLite database:", DATABASE_PATH)
print("Visit http://127.0.0.1:5000/")
print("=" * 65)


@app.route("/")
def index():
    return render_template("index.html")


@app.route("/detector")
def detector():
    return render_template("detector.html")


@app.route("/analysis")
def analysis():
    return render_template("analysis.html")


@app.route("/contact")
def contact():
    return render_template("contact.html")


@app.route("/hospital")
def hospital():
    return render_template("hospital.html")


@app.route("/predict", methods=["POST"])
def predict():
    if "file" not in request.files:
        return jsonify(
            success=False,
            error="No image file was uploaded."
        ), 400

    file = request.files["file"]

    if not file.filename:
        return jsonify(
            success=False,
            error="No image was selected."
        ), 400

    if not allowed_file(file.filename):
        return jsonify(
            success=False,
            error="Unsupported image format. Please upload JPG, JPEG, PNG, BMP, or WEBP."
        ), 400

    image_id = "MRI-" + uuid.uuid4().hex.upper()

    extension = file.filename.rsplit(".", 1)[1].lower()
    filename = f"{image_id}.{extension}"

    file_path = os.path.join(UPLOAD_FOLDER, filename)

    file.save(file_path)

    result = get_prediction(file_path)

    if not result["success"]:
        try:
            os.remove(file_path)
        except OSError:
            pass

        return jsonify(result), 500

    scores = result["class_scores"]

    conn = db()
    cur = conn.cursor()

    cur.execute("""
        INSERT INTO scans (
            image_id,
            patient_id,
            original_filename,
            image_path,
            prediction,
            confidence,
            glioma_probability,
            meningioma_probability,
            healthy_probability,
            pituitary_probability,
            created_at
        )
        VALUES (?, NULL, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    """, (
        image_id,
        file.filename,
        os.path.relpath(file_path, BASE_DIR),
        result["prediction"],
        result["confidence"],
        scores["Glioma Tumor"],
        scores["Meningioma Tumor"],
        scores["Healthy Brain"],
        scores["Pituitary Tumor"],
        now()
    ))

    conn.commit()

    scan_id = cur.lastrowid

    conn.close()

    result.update(
        image_id=image_id,
        scan_id=scan_id
    )

    return jsonify(result)


@app.route("/reports", methods=["POST"])
def create_report():
    data = request.get_json(silent=True) or {}

    image_id = str(data.get("image_id", "")).strip()
    name = str(data.get("name", "")).strip()

    if not image_id or not name:
        return jsonify(
            success=False,
            error="image_id and patient name are required."
        ), 400

    age = data.get("age")

    if age not in (None, ""):
        try:
            age = int(age)
        except (ValueError, TypeError):
            return jsonify(
                success=False,
                error="Age must be a valid number."
            ), 400

        if not 0 <= age <= 150:
            return jsonify(
                success=False,
                error="Age must be between 0 and 150."
            ), 400

    else:
        age = None

    gender = str(data.get("gender", "")).strip()
    phone = str(data.get("phone", "")).strip()
    email = str(data.get("email", "")).strip()
    symptoms = str(data.get("symptoms", "")).strip()
    clinical_notes = str(data.get("clinical_notes", "")).strip()
    doctor_name = str(data.get("doctor_name", "")).strip()

    conn = db()

    try:
        scan = conn.execute(
            "SELECT * FROM scans WHERE image_id = ?",
            (image_id,)
        ).fetchone()

        if scan is None:
            return jsonify(
                success=False,
                error="MRI scan was not found."
            ), 404

        existing = conn.execute(
            "SELECT report_id FROM reports WHERE scan_id = ?",
            (scan["scan_id"],)
        ).fetchone()

        if existing:
            return jsonify(
                success=False,
                error="A report already exists for this MRI scan.",
                report_id=existing["report_id"]
            ), 409

        patient_code = "PAT-" + uuid.uuid4().hex[:8].upper()

        cur = conn.execute("""
            INSERT INTO patients (
                patient_code,
                name,
                age,
                gender,
                phone,
                email,
                created_at
            )
            VALUES (?, ?, ?, ?, ?, ?, ?)
        """, (
            patient_code,
            name,
            age,
            gender,
            phone,
            email,
            now()
        ))

        patient_id = cur.lastrowid

        conn.execute(
            "UPDATE scans SET patient_id = ? WHERE scan_id = ?",
            (patient_id, scan["scan_id"])
        )

        report_text = (
            "Brain Tumor MRI Classification Report\n\n"
            f"Patient: {name}\n"
            f"Patient ID: {patient_code}\n"
            f"Age: {age if age is not None else 'Not provided'}\n"
            f"Gender: {gender or 'Not provided'}\n\n"
            f"MRI Image ID: {image_id}\n"
            f"Original Filename: {scan['original_filename']}\n\n"
            f"Model Prediction: {scan['prediction']}\n"
            f"Model Confidence: {scan['confidence']:.2f}%\n\n"
            "Class Probabilities:\n"
            f"- Glioma Tumor: {scan['glioma_probability']:.2f}%\n"
            f"- Meningioma Tumor: {scan['meningioma_probability']:.2f}%\n"
            f"- Healthy Brain: {scan['healthy_probability']:.2f}%\n"
            f"- Pituitary Tumor: {scan['pituitary_probability']:.2f}%\n\n"
            f"Symptoms: {symptoms or 'Not provided'}\n\n"
            f"Clinical Notes: {clinical_notes or 'Not provided'}\n\n"
            f"Doctor: {doctor_name or 'Not provided'}\n\n"
            "DISCLAIMER: This is an AI model classification result, not a medical diagnosis."
        )

        cur = conn.execute("""
            INSERT INTO reports (
                scan_id,
                patient_id,
                clinical_notes,
                symptoms,
                doctor_name,
                report_text,
                created_at
            )
            VALUES (?, ?, ?, ?, ?, ?, ?)
        """, (
            scan["scan_id"],
            patient_id,
            clinical_notes,
            symptoms,
            doctor_name,
            report_text,
            now()
        ))

        report_id = cur.lastrowid

        conn.commit()

        return jsonify(
            success=True,
            report_id=report_id,
            patient_id=patient_id,
            patient_code=patient_code,
            image_id=image_id,
            report_text=report_text
        ), 201

    except Exception as e:
        conn.rollback()

        return jsonify(
            success=False,
            error=str(e)
        ), 500

    finally:
        conn.close()


@app.route("/reports", methods=["GET"])
def list_reports():
    conn = db()

    rows = conn.execute("""
        SELECT
            reports.report_id,
            reports.created_at,
            patients.patient_code,
            patients.name,
            scans.image_id,
            scans.prediction,
            scans.confidence
        FROM reports
        JOIN patients
            ON reports.patient_id = patients.patient_id
        JOIN scans
            ON reports.scan_id = scans.scan_id
        ORDER BY reports.created_at DESC
    """).fetchall()

    conn.close()

    return jsonify(
        success=True,
        reports=[dict(row) for row in rows]
    )


@app.route("/reports/<int:report_id>", methods=["GET"])
def get_report(report_id):
    conn = db()

    row = conn.execute("""
        SELECT
            reports.*,
            patients.patient_code,
            patients.name,
            patients.age,
            patients.gender,
            patients.phone,
            patients.email,
            scans.image_id,
            scans.original_filename,
            scans.image_path,
            scans.prediction,
            scans.confidence,
            scans.glioma_probability,
            scans.meningioma_probability,
            scans.healthy_probability,
            scans.pituitary_probability
        FROM reports
        JOIN patients
            ON reports.patient_id = patients.patient_id
        JOIN scans
            ON reports.scan_id = scans.scan_id
        WHERE reports.report_id = ?
    """, (report_id,)).fetchone()

    conn.close()

    if row is None:
        return jsonify(
            success=False,
            error="Report not found."
        ), 404

    return jsonify(
        success=True,
        report=dict(row)
    )


@app.route("/patients", methods=["GET"])
def list_patients():
    conn = db()

    rows = conn.execute(
        "SELECT * FROM patients ORDER BY created_at DESC"
    ).fetchall()

    conn.close()

    return jsonify(
        success=True,
        patients=[dict(row) for row in rows]
    )


# --------------------------------------------------------------------------
# The following three routes are additive-only frontend-support routes.
# They do not modify any existing route, response format, or business logic.
#
# 1. /uploads/mri_scans/<filename> — serves the MRI image files that /predict
#    already saves to disk, so the frontend can display scan previews inside
#    generated reports and the reports history/detail pages. Without this,
#    the UI has no way to load an image from image_path.
# 2. /reports/history and /reports/history/<id> — render the new Reports
#    history/detail HTML pages required by the redesign. They are purely
#    presentational: both pages fetch their data from the existing JSON
#    endpoints (GET /reports and GET /reports/<id>) via JavaScript.
# --------------------------------------------------------------------------

@app.route("/uploads/mri_scans/<path:filename>")
def uploaded_mri_scan(filename):
    return send_from_directory(UPLOAD_FOLDER, filename)


@app.route("/reports/history")
def reports_history_page():
    return render_template("reports_history.html")


@app.route("/reports/history/<int:report_id>")
def report_view_page(report_id):
    return render_template("report_view.html", report_id=report_id)


if __name__ == "__main__":
    app.run(
        host="127.0.0.1",
        port=5000,
        debug=True
    )