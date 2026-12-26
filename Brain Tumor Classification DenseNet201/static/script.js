/* ==========================================================================
   Site-wide behavior: mobile navigation + shared report-rendering helpers.
   Page-specific logic lives in detector.js / reports-history.js / report-view.js
   ========================================================================== */

document.addEventListener("DOMContentLoaded", function () {
  var navToggle = document.getElementById("navToggle");
  var navLinks = document.getElementById("navLinks");

  if (navToggle && navLinks) {
    navToggle.addEventListener("click", function () {
      var isOpen = navLinks.classList.toggle("is-open");
      navToggle.setAttribute("aria-expanded", isOpen ? "true" : "false");
    });
  }
});

window.NeuroScan = (function () {
  var CLASS_KEY_MAP = {
    "Glioma Tumor": "glioma",
    "Meningioma Tumor": "meningioma",
    "Healthy Brain": "healthy",
    "Pituitary Tumor": "pituitary"
  };

  function escapeHtml(value) {
    if (value === null || value === undefined) return "";
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function classKey(predictionName) {
    return CLASS_KEY_MAP[predictionName] || "healthy";
  }

  function badgeHtml(predictionName) {
    var key = classKey(predictionName);
    return '<span class="badge badge-' + key + '">' + escapeHtml(predictionName) + "</span>";
  }

  function formatDateTime(isoString) {
    if (!isoString) return "—";
    var d = new Date(isoString);
    if (isNaN(d.getTime())) return isoString;
    return d.toLocaleString(undefined, {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });
  }

  function orDash(value) {
    if (value === null || value === undefined || value === "") return "Not provided";
    return value;
  }

  /**
   * Renders the four class-probability bars.
   * scores: { "Glioma Tumor": 12.3, "Meningioma Tumor": 4.1, ... }
   */
  function renderProbList(container, scores, topPrediction) {
    var order = ["Glioma Tumor", "Meningioma Tumor", "Healthy Brain", "Pituitary Tumor"];
    var html = order
      .map(function (name) {
        var value = scores[name] !== undefined ? scores[name] : 0;
        var isTop = name === topPrediction;
        return (
          '<div class="prob-row' + (isTop ? " is-top" : "") + '">' +
            '<div class="prob-row__head"><span>' + escapeHtml(name) + '</span><span>' + value.toFixed(2) + '%</span></div>' +
            '<div class="prob-track"><div class="prob-fill" style="width:' + Math.max(value, 0) + '%"></div></div>' +
          "</div>"
        );
      })
      .join("");
    container.innerHTML = html;
  }

  /**
   * Renders a full printable report card from a GET /reports/<id> payload
   * (report.report joined with patient + scan fields).
   */
  function renderReportCard(container, report) {
    var scores = {
      "Glioma Tumor": report.glioma_probability,
      "Meningioma Tumor": report.meningioma_probability,
      "Healthy Brain": report.healthy_probability,
      "Pituitary Tumor": report.pituitary_probability
    };

    var imageHtml = "";

    if (report.image_path) {
      var imageFilename = report.image_path.split(/[\\/]/).pop();

      imageHtml =
        '<div class="report-image">' +
          '<img src="/uploads/mri_scans/' +
          encodeURIComponent(imageFilename) +
          '" alt="MRI scan for ' +
          escapeHtml(report.patient_code) +
          '">' +
        '</div>';
    }
    
    container.innerHTML =
      '<div class="report-card" id="printableReport">' +
        '<div class="report-card__masthead">' +
          "<h2>Brain Tumor MRI Classification Report</h2>" +
          '<div class="sub">Report ID #' + escapeHtml(report.report_id) + " &middot; Generated " + formatDateTime(report.created_at) + "</div>" +
        "</div>" +

        '<div class="report-section">' +
          "<h3>Patient Information</h3>" +
          '<div class="report-grid">' +
            '<div class="report-field"><span class="k">Patient Name</span><span class="v">' + escapeHtml(report.name) + "</span></div>" +
            '<div class="report-field"><span class="k">Patient ID</span><span class="v">' + escapeHtml(report.patient_code) + "</span></div>" +
            '<div class="report-field"><span class="k">Age</span><span class="v">' + escapeHtml(orDash(report.age)) + "</span></div>" +
            '<div class="report-field"><span class="k">Gender</span><span class="v">' + escapeHtml(orDash(report.gender)) + "</span></div>" +
            '<div class="report-field"><span class="k">Phone</span><span class="v">' + escapeHtml(orDash(report.phone)) + "</span></div>" +
            '<div class="report-field"><span class="k">Email</span><span class="v">' + escapeHtml(orDash(report.email)) + "</span></div>" +
          "</div>" +
        "</div>" +

        '<div class="report-section">' +
          "<h3>MRI Information</h3>" +
          '<div class="report-grid">' +
            '<div class="report-field"><span class="k">MRI Image ID</span><span class="v">' + escapeHtml(report.image_id) + "</span></div>" +
            '<div class="report-field"><span class="k">Original Filename</span><span class="v">' + escapeHtml(report.original_filename) + "</span></div>" +
          "</div>" +
          imageHtml +
        "</div>" +

        '<div class="report-section">' +
          "<h3>AI Model Classification</h3>" +
          '<div class="report-grid" style="margin-bottom: 14px;">' +
            '<div class="report-field"><span class="k">Prediction</span><span class="v">' + escapeHtml(report.prediction) + "</span></div>" +
            '<div class="report-field"><span class="k">Model Confidence</span><span class="v">' + Number(report.confidence).toFixed(2) + "%</span></div>" +
          "</div>" +
          '<div class="prob-list" id="reportProbList"></div>' +
        "</div>" +

        '<div class="report-section">' +
          "<h3>Additional Information</h3>" +
          '<div class="report-grid">' +
            '<div class="report-field"><span class="k">Symptoms</span><span class="v">' + escapeHtml(orDash(report.symptoms)) + "</span></div>" +
            '<div class="report-field"><span class="k">Clinical Notes</span><span class="v">' + escapeHtml(orDash(report.clinical_notes)) + "</span></div>" +
            '<div class="report-field"><span class="k">Doctor</span><span class="v">' + escapeHtml(orDash(report.doctor_name)) + "</span></div>" +
          "</div>" +
        "</div>" +

        '<div class="disclaimer" style="margin-bottom: 20px;">' +
          "<strong>Disclaimer:</strong> This is an AI model classification result, not a medical diagnosis." +
        "</div>" +

        '<div class="report-card__footer no-print">' +
          '<a href="/detector" class="btn btn-secondary">Back to Detector</a>' +
          '<div class="flex-row">' +
            '<a href="/reports/history" class="btn btn-secondary">View Reports</a>' +
            '<button type="button" class="btn btn-primary" onclick="window.print()">Print Report</button>' +
          "</div>" +
        "</div>" +
      "</div>";

    renderProbList(container.querySelector("#reportProbList"), scores, report.prediction);
  }

  return {
    escapeHtml: escapeHtml,
    classKey: classKey,
    badgeHtml: badgeHtml,
    formatDateTime: formatDateTime,
    orDash: orDash,
    renderProbList: renderProbList,
    renderReportCard: renderReportCard
  };
})();
