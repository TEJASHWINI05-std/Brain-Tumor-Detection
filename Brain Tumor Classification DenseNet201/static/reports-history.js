document.addEventListener("DOMContentLoaded", function () {
  var loadingState = document.getElementById("loadingState");
  var errorState = document.getElementById("errorState");
  var emptyState = document.getElementById("emptyState");
  var tableWrapper = document.getElementById("tableWrapper");
  var tableBody = document.getElementById("reportsTableBody");
  var searchInput = document.getElementById("searchInput");
  var countLabel = document.getElementById("countLabel");

  var allReports = [];

  function renderRows(reports) {
    tableBody.innerHTML = reports
      .map(function (r) {
        return (
          "<tr>" +
            "<td>#" + r.report_id + "</td>" +
            "<td>" + NeuroScan.escapeHtml(r.name) + '<br><span class="text-muted" style="font-size:0.8rem;">' + NeuroScan.escapeHtml(r.patient_code) + "</span></td>" +
            "<td><code>" + NeuroScan.escapeHtml(r.image_id) + "</code></td>" +
            "<td>" + NeuroScan.badgeHtml(r.prediction) + "</td>" +
            "<td>" + Number(r.confidence).toFixed(2) + "%</td>" +
            "<td>" + NeuroScan.formatDateTime(r.created_at) + "</td>" +
            '<td><a class="btn btn-secondary btn-sm" href="/reports/history/' + r.report_id + '">View Report</a></td>' +
          "</tr>"
        );
      })
      .join("");
  }

  function applyFilter() {
    var q = searchInput.value.trim().toLowerCase();
    var filtered = !q
      ? allReports
      : allReports.filter(function (r) {
          return (
            (r.name || "").toLowerCase().indexOf(q) !== -1 ||
            (r.patient_code || "").toLowerCase().indexOf(q) !== -1 ||
            (r.image_id || "").toLowerCase().indexOf(q) !== -1 ||
            (r.prediction || "").toLowerCase().indexOf(q) !== -1
          );
        });

    countLabel.textContent = filtered.length + (filtered.length === 1 ? " report" : " reports");

    if (filtered.length === 0 && allReports.length > 0) {
      tableWrapper.classList.add("hidden");
      emptyState.classList.remove("hidden");
      emptyState.querySelector("h3").textContent = "No matching reports";
      emptyState.querySelector("p").textContent = "Try a different search term.";
    } else {
      emptyState.classList.add("hidden");
      tableWrapper.classList.remove("hidden");
      renderRows(filtered);
    }
  }

  searchInput.addEventListener("input", applyFilter);

  fetch("/reports")
    .then(function (response) { return response.json(); })
    .then(function (data) {
      loadingState.classList.add("hidden");

      if (!data.success) {
        errorState.textContent = data.error || "Failed to load reports.";
        errorState.classList.remove("hidden");
        return;
      }

      allReports = data.reports || [];

      if (allReports.length === 0) {
        emptyState.classList.remove("hidden");
        countLabel.textContent = "0 reports";
        return;
      }

      tableWrapper.classList.remove("hidden");
      applyFilter();
    })
    .catch(function (err) {
      loadingState.classList.add("hidden");
      errorState.textContent = "A network error occurred while loading reports.";
      errorState.classList.remove("hidden");
      console.error(err);
    });
});
