document.addEventListener("DOMContentLoaded", function () {
  var uploadStep = document.getElementById("uploadStep");
  var previewStep = document.getElementById("previewStep");
  var resultStep = document.getElementById("resultStep");
  var reportFormStep = document.getElementById("reportFormStep");
  var reportStep = document.getElementById("reportStep");

  var dropZone = document.getElementById("dropZone");
  var fileInput = document.getElementById("fileInput");
  var previewImage = document.getElementById("previewImage");
  var fileNameLabel = document.getElementById("fileNameLabel");
  var fileSizeLabel = document.getElementById("fileSizeLabel");

  var analyzeBtn = document.getElementById("analyzeBtn");
  var changeImageBtn = document.getElementById("changeImageBtn");
  var loadingRow = document.getElementById("loadingRow");

  var predictionLabel = document.getElementById("predictionLabel");
  var confidenceValue = document.getElementById("confidenceValue");
  var probList = document.getElementById("probList");
  var imageIdValue = document.getElementById("imageIdValue");
  var scanIdValue = document.getElementById("scanIdValue");

  var generateReportBtn = document.getElementById("generateReportBtn");
  var analyzeAnotherBtn = document.getElementById("analyzeAnotherBtn");
  var reportForm = document.getElementById("reportForm");
  var cancelReportBtn = document.getElementById("cancelReportBtn");
  var submitReportBtn = document.getElementById("submitReportBtn");

  var alertBox = document.getElementById("alertBox");

  var currentImageId = null;
  var isSubmitting = false;

  function showAlert(message) {
    alertBox.textContent = message;
    alertBox.classList.remove("hidden");
  }
  function hideAlert() {
    alertBox.classList.add("hidden");
  }

  function formatFileSize(bytes) {
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
    return (bytes / (1024 * 1024)).toFixed(2) + " MB";
  }

  function resetToUpload() {
    fileInput.value = "";
    currentImageId = null;
    uploadStep.classList.remove("hidden");
    previewStep.classList.add("hidden");
    resultStep.classList.add("hidden");
    reportFormStep.classList.add("hidden");
    reportStep.classList.add("hidden");
    reportStep.innerHTML = "";
    hideAlert();
    window.scrollTo({ top: uploadStep.offsetTop - 90, behavior: "smooth" });
  }

  function handleFile(file) {
    if (!file) return;
    hideAlert();

    var reader = new FileReader();
    reader.onload = function (e) {
      previewImage.src = e.target.result;
    };
    reader.readAsDataURL(file);

    fileNameLabel.textContent = file.name;
    fileSizeLabel.textContent = formatFileSize(file.size);

    uploadStep.classList.add("hidden");
    previewStep.classList.remove("hidden");
    resultStep.classList.add("hidden");
    reportFormStep.classList.add("hidden");
    reportStep.classList.add("hidden");
  }

  fileInput.addEventListener("change", function (e) {
    handleFile(e.target.files[0]);
  });

  ["dragover", "dragenter"].forEach(function (evt) {
    dropZone.addEventListener(evt, function (e) {
      e.preventDefault();
      dropZone.classList.add("is-dragover");
    });
  });
  ["dragleave", "dragend", "drop"].forEach(function (evt) {
    dropZone.addEventListener(evt, function (e) {
      dropZone.classList.remove("is-dragover");
    });
  });
  dropZone.addEventListener("drop", function (e) {
    e.preventDefault();
    var files = e.dataTransfer.files;
    if (files && files.length) {
      fileInput.files = files;
      handleFile(files[0]);
    }
  });
  dropZone.addEventListener("keydown", function (e) {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      fileInput.click();
    }
  });

  changeImageBtn.addEventListener("click", resetToUpload);
  analyzeAnotherBtn.addEventListener("click", resetToUpload);

  analyzeBtn.addEventListener("click", function () {
    var file = fileInput.files[0];
    if (!file) {
      showAlert("Please select an MRI image first.");
      return;
    }

    hideAlert();
    analyzeBtn.disabled = true;
    changeImageBtn.disabled = true;
    loadingRow.classList.remove("hidden");

    var formData = new FormData();
    formData.append("file", file);

    fetch("/predict", { method: "POST", body: formData })
      .then(function (response) {
        return response.json().then(function (data) {
          return { ok: response.ok, data: data };
        });
      })
      .then(function (result) {
        loadingRow.classList.add("hidden");
        analyzeBtn.disabled = false;
        changeImageBtn.disabled = false;

        if (!result.ok || !result.data.success) {
          showAlert(result.data.error || "An error occurred while analyzing the image.");
          return;
        }

        var data = result.data;
        currentImageId = data.image_id;

        predictionLabel.textContent = data.prediction;
        confidenceValue.textContent = data.confidence.toFixed(2) + "%";
        imageIdValue.textContent = data.image_id;
        scanIdValue.textContent = data.scan_id;

        NeuroScan.renderProbList(probList, data.class_scores, data.prediction);

        resultStep.classList.remove("hidden");
        window.scrollTo({ top: resultStep.offsetTop - 90, behavior: "smooth" });
      })
      .catch(function (err) {
        loadingRow.classList.add("hidden");
        analyzeBtn.disabled = false;
        changeImageBtn.disabled = false;
        showAlert("A network error occurred while analyzing the image. Please try again.");
        console.error(err);
      });
  });

  generateReportBtn.addEventListener("click", function () {
    reportFormStep.classList.remove("hidden");
    window.scrollTo({ top: reportFormStep.offsetTop - 90, behavior: "smooth" });
  });

  cancelReportBtn.addEventListener("click", function () {
    reportFormStep.classList.add("hidden");
  });

  reportForm.addEventListener("submit", function (e) {
    e.preventDefault();
    if (isSubmitting) return;

    var name = document.getElementById("patientName").value.trim();
    if (!name) {
      showAlert("Patient name is required to generate a report.");
      document.getElementById("patientName").focus();
      return;
    }
    if (!currentImageId) {
      showAlert("Please analyze an MRI scan before generating a report.");
      return;
    }

    hideAlert();
    isSubmitting = true;
    submitReportBtn.disabled = true;
    submitReportBtn.textContent = "Generating…";

    var payload = {
      image_id: currentImageId,
      name: name,
      age: document.getElementById("patientAge").value,
      gender: document.getElementById("patientGender").value,
      phone: document.getElementById("patientPhone").value,
      email: document.getElementById("patientEmail").value,
      symptoms: document.getElementById("patientSymptoms").value,
      clinical_notes: document.getElementById("clinicalNotes").value,
      doctor_name: document.getElementById("doctorName").value
    };

    fetch("/reports", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    })
      .then(function (response) {
        return response.json().then(function (data) {
          return { ok: response.ok, data: data };
        });
      })
      .then(function (result) {
        if (!result.ok || !result.data.success) {
          throw new Error(result.data.error || "Failed to create the patient report.");
        }
        return fetch("/reports/" + result.data.report_id);
      })
      .then(function (response) { return response.json(); })
      .then(function (data) {
        if (!data.success) {
          throw new Error(data.error || "Failed to load the generated report.");
        }

        reportFormStep.classList.add("hidden");
        resultStep.classList.add("hidden");
        previewStep.classList.add("hidden");

        NeuroScan.renderReportCard(reportStep, data.report);
        reportStep.classList.remove("hidden");
        window.scrollTo({ top: reportStep.offsetTop - 90, behavior: "smooth" });
      })
      .catch(function (err) {
        showAlert(err.message || "An error occurred while generating the report.");
        console.error(err);
      })
      .finally(function () {
        isSubmitting = false;
        submitReportBtn.disabled = false;
        submitReportBtn.textContent = "Generate Report";
      });
  });
});
