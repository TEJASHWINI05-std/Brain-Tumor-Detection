document.addEventListener("DOMContentLoaded", function () {
  var loadingState = document.getElementById("loadingState");
  var errorState = document.getElementById("errorState");
  var reportContainer = document.getElementById("reportContainer");

  fetch("/reports/" + window.REPORT_ID)
    .then(function (response) { return response.json(); })
    .then(function (data) {
      loadingState.classList.add("hidden");

      if (!data.success) {
        errorState.textContent = data.error || "Report not found.";
        errorState.classList.remove("hidden");
        return;
      }

      NeuroScan.renderReportCard(reportContainer, data.report);
    })
    .catch(function (err) {
      loadingState.classList.add("hidden");
      errorState.textContent = "A network error occurred while loading the report.";
      errorState.classList.remove("hidden");
      console.error(err);
    });
});
