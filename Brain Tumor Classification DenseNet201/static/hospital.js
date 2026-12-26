document.addEventListener("DOMContentLoaded", function () {
  var select = document.getElementById("districtSelect");
  var groups = document.querySelectorAll(".district-hospitals");

  function applyFilter() {
    var value = select.value;
    groups.forEach(function (group) {
      var matches = !value || group.getAttribute("data-district") === value;
      group.classList.toggle("hidden", !matches);
    });
  }

  select.addEventListener("change", applyFilter);
});
