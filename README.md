# 🧠 NeuroScan AI – Brain Tumor Detection Using Deep Learning

## 📌 About the Project

NeuroScan AI is a deep learning-based brain tumor detection system that uses Magnetic Resonance Imaging (MRI) scans to classify brain tumors into different categories. The system uses the DenseNet201 transfer learning architecture to analyze MRI images and predict the presence and type of brain tumor.

A Flask-based web application allows users to upload MRI images, view AI-based predictions with confidence scores, and generate patient reports.

## 🎯 Objectives

- To develop an AI-based brain tumor classification system using MRI images.
- To implement transfer learning using DenseNet201.
- To classify MRI images into four categories.
- To display prediction results with confidence scores.
- To develop a user-friendly web application using Flask.
- To maintain patient, scan, and report information using SQLite.

## 🚀 Key Features

- MRI image upload and classification.
- Four-class brain tumor detection.
- DenseNet201 deep learning model.
- Prediction results with confidence scores.
- Patient information management.
- Automatic report generation.
- Previous report history.
- Model analysis and evaluation.
- SQLite database integration.
- User-friendly web interface.

## 🧠 Tumor Classification

| Class | Description |
|---|---|
| Glioma | Tumors arising from glial cells. |
| Meningioma | Tumors originating from the membranes surrounding the brain and spinal cord. |
| No Tumor | MRI images without a visible tumor. |
| Pituitary | Tumors arising in or near the pituitary gland. |

## 🏗️ Model Architecture

**DenseNet201 – Densely Connected Convolutional Network**

DenseNet201 is a deep convolutional neural network used for image classification. It uses dense connections between layers to improve information flow and feature reuse.

Transfer learning is used to extract important features from MRI images and classify them into four categories.

- Model Architecture: DenseNet201
- Input Image Size: 300 × 300 × 3
- Number of Classes: 4
- Final Model: `BrainTumor_DenseNet201_PHASE2_best.keras`

## 📊 Dataset Information

The project uses a labelled brain MRI dataset containing 7,200 images.

| Dataset | Images |
|---|---:|
| Training | 4,480 |
| Validation | 1,120 |
| Testing | 1,600 |
| **Total** | **7,200** |

## 📈 Model Performance

The final model was evaluated using the held-out test dataset.

| Metric | Result |
|---|---:|
| Test Accuracy | 93.3125% |
| Correct Predictions | 1,493 |
| Total Test Images | 1,600 |

The model achieved approximately **93.31% test accuracy**.

## 🛠️ Technologies Used

- **Programming Language:** Python
- **Deep Learning:** TensorFlow and Keras
- **Model Architecture:** DenseNet201
- **Backend:** Flask
- **Frontend:** HTML, CSS, JavaScript
- **Database:** SQLite
- **Image Processing:** Pillow and NumPy
- **IDE:** Visual Studio Code
- **Version Control:** Git and GitHub

## 📂 Project Structure

```text
Brain-Tumor-Detection/
│
├── app.py
├── database.py
├── brain_tumor.db
├── BrainTumor_DenseNet201_PHASE2_best.keras
│
├── uploads/
│   └── mri_scans/
│
├── templates/
├── static/
├── README.md
└── WEBSITE_GUIDE.md
```

## ⚙️ Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/TEJASHWINI05-std/Brain-Tumor-Detection.git
```

### 2. Open the Project Folder

```bash
cd Brain-Tumor-Detection
```

### 3. Create a Virtual Environment

```bash
python -m venv .venv311
```

### 4. Activate the Virtual Environment

For Windows PowerShell:

```bash
.\.venv311\Scripts\Activate.ps1
```

### 5. Install Required Libraries

```bash
python -m pip install tensorflow==2.20.0 keras==3.13.2 flask pillow numpy werkzeug
```

### 6. Run the Application

```bash
python app.py
```

### 7. Open in Browser

```text
http://127.0.0.1:5000/
```

## 🔄 System Workflow

1. Open the NeuroScan AI website.
2. Navigate to the MRI Detector page.
3. Upload a brain MRI image.
4. The image is processed and passed to the trained DenseNet201 model.
5. The model predicts one of four categories.
6. The predicted class and confidence score are displayed.
7. Enter patient information to generate a report.
8. Patient, scan, and report information are stored in SQLite.
9. View previously generated reports in Reports History.

## 🗄️ Database Management

The project uses SQLite for storing application information.

The database contains three main tables:

- **Patients:** Stores patient information.
- **Scans:** Stores MRI image details and prediction results.
- **Reports:** Stores generated reports, symptoms, and clinical notes.

Database file: `brain_tumor.db`

## 🌐 Website Modules

1. **Home:** Introduction to the NeuroScan AI system.
2. **MRI Detector:** Uploads MRI images and displays predictions.
3. **Reports:** Generates patient reports.
4. **Reports History:** Displays previously generated reports.
5. **Model Analysis:** Displays model evaluation information.
6. **Hospitals:** Provides hospital-related information.
7. **About & Contact:** Displays project and contact information.

## 🌟 Advantages

- Automates MRI image classification.
- Uses deep learning for image feature extraction.
- Provides predictions with confidence scores.
- Maintains patient and report information digitally.
- Provides a simple and user-friendly interface.

## ⚠️ Limitations

- Performance depends on the quality and diversity of the dataset.
- Results may vary with different MRI scanners and image types.
- Requires a compatible Python environment.
- Currently designed as a local Flask application.
- Cannot replace professional medical diagnosis.

## 🔮 Future Enhancements

- Deploy the application on a secure cloud platform.
- Improve the model using larger and more diverse MRI datasets.
- Integrate explainable AI techniques such as Grad-CAM.
- Implement secure user authentication.
- Support additional MRI image formats.
- Introduce additional clinical decision-support features.

## 📝 Conclusion

NeuroScan AI demonstrates the application of deep learning in medical image classification. By combining DenseNet201 transfer learning with a Flask-based web application, the system provides a platform for brain MRI image classification, prediction visualization, and patient report management.

The model achieved approximately 93.31% test accuracy on the held-out test dataset, demonstrating the potential of deep learning for supporting brain tumor screening and medical image analysis.

## ⚕️ Disclaimer

This project is developed for academic and research purposes only. Predictions generated by the AI model are not medical diagnoses and should not replace professional medical advice or clinical evaluation.

## 👩‍💻 Author

**Project Name:** NeuroScan AI – Brain Tumor Detection Using Deep Learning

**GitHub Repository:** https://github.com/TEJASHWINI05-std/Brain-Tumor-Detection