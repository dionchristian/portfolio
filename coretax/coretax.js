(function () {
  var root = document.documentElement;
  var btn = document.getElementById("theme-toggle");
  if (!btn) return;

  function sync() {
    var isDark = root.getAttribute("data-theme") === "dark";
    btn.textContent = isDark ? btn.dataset.labelLight : btn.dataset.labelDark;
    btn.setAttribute(
      "aria-label",
      isDark ? btn.dataset.ariaLight : btn.dataset.ariaDark
    );
  }

  sync();

  btn.addEventListener("click", function () {
    var next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
    root.setAttribute("data-theme", next);
    try {
      localStorage.setItem("theme", next);
    } catch (e) {
      /* storage unavailable — theme still switches for this page */
    }
    sync();
  });
})();
