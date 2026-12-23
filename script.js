(function () {
  document.addEventListener("DOMContentLoaded", function () {
    const root = document.documentElement;
    const header = document.getElementById("main-nav-header");
    const themeToggleBtn = document.getElementById("theme-toggle-btn");
    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");

    function resolveTheme() {
      const saved = localStorage.getItem("theme");
      if (saved === "light" || saved === "dark") return saved;
      return mediaQuery.matches ? "dark" : "light";
    }

    function applyTheme(theme) {
      root.setAttribute("data-theme", theme);
    }

    applyTheme(resolveTheme());

    if (themeToggleBtn) {
      themeToggleBtn.addEventListener("click", function () {
        const nextTheme = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
        localStorage.setItem("theme", nextTheme);
        applyTheme(nextTheme);
      });
    }

    if (mediaQuery && mediaQuery.addEventListener) {
      mediaQuery.addEventListener("change", function (e) {
        if (!localStorage.getItem("theme")) {
          applyTheme(e.matches ? "dark" : "light");
        }
      });
    }

    // Mobile navigation drawer
    const mobileToggle = document.getElementById("mobile-nav-toggle");
    const mobileDrawer = document.getElementById("mobile-nav-drawer");

    function setDrawerOpen(isOpen) {
      if (!mobileToggle || !mobileDrawer) return;
      mobileDrawer.classList.toggle("open", isOpen);
      mobileToggle.setAttribute("aria-expanded", isOpen ? "true" : "false");
    }

    if (mobileToggle && mobileDrawer) {
      mobileToggle.addEventListener("click", function () {
        setDrawerOpen(!mobileDrawer.classList.contains("open"));
      });

      mobileDrawer.querySelectorAll("a").forEach(function (link) {
        link.addEventListener("click", function () {
          setDrawerOpen(false);
        });
      });

      document.addEventListener("keydown", function (e) {
        if (e.key === "Escape") setDrawerOpen(false);
      });

      document.addEventListener("click", function (e) {
        if (header && !header.contains(e.target)) {
          setDrawerOpen(false);
        }
      });
    }

    // Portrait fallback (CSP-safe)
    const portraitImg = document.querySelector(".portrait-frame img");
    if (portraitImg) {
      function showPortraitFallback() {
        portraitImg.style.display = "none";
        if (portraitImg.nextElementSibling) {
          portraitImg.nextElementSibling.style.display = "flex";
        }
      }

      portraitImg.addEventListener("error", showPortraitFallback);
      if (portraitImg.complete && portraitImg.naturalWidth === 0) {
        showPortraitFallback();
      }
    }

    // Project category filter tabs
    const filterButtons = document.querySelectorAll(".filter-btn");
    const projectCards = document.querySelectorAll(".project-card[data-category]");
    const featuredGrid = document.getElementById("featured-projects-grid");

    function applyFilter(filter, revealVisible) {
      filterButtons.forEach(function (btn) {
        btn.setAttribute("aria-pressed", btn.getAttribute("data-filter") === filter ? "true" : "false");
      });

      projectCards.forEach(function (card) {
        const cat = card.getAttribute("data-category");
        const visible = filter === "all" || cat === filter;
        card.hidden = !visible;
        if (visible && revealVisible) card.classList.add("visible");
      });

      if (featuredGrid) {
        featuredGrid.hidden = !featuredGrid.querySelector(".project-card:not([hidden])");
      }
    }

    const defaultBtn = document.querySelector('.filter-btn[aria-pressed="true"]');
    applyFilter(defaultBtn ? defaultBtn.getAttribute("data-filter") : "fintech", false);

    filterButtons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        applyFilter(btn.getAttribute("data-filter"), true);
      });
    });

    // Copy email action
    const copyBtn = document.getElementById("copy-email-btn");
    const emailLink = document.getElementById("contact-email-btn");
    if (copyBtn && emailLink) {
      copyBtn.addEventListener("click", function () {
        const email = emailLink.textContent.trim();
        function markCopied() {
          copyBtn.textContent = "Copied";
          copyBtn.classList.add("copied");
          setTimeout(function () {
            copyBtn.textContent = "Copy";
            copyBtn.classList.remove("copied");
          }, 2000);
        }

        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(email).then(markCopied).catch(fallbackCopy);
        } else {
          fallbackCopy();
        }

        function fallbackCopy() {
          const ta = document.createElement("textarea");
          ta.value = email;
          ta.setAttribute("readonly", "");
          ta.style.position = "absolute";
          ta.style.left = "-9999px";
          document.body.appendChild(ta);
          ta.select();
          document.execCommand("copy");
          document.body.removeChild(ta);
          markCopied();
        }
      });
    }

    // Reveal content once as it enters the viewport.
    if ("IntersectionObserver" in window) {
      const observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            observer.unobserve(entry.target);
          }
        });
      });

      document.querySelectorAll(".animate-on-scroll").forEach(function (element) {
        observer.observe(element);
      });
      root.classList.add("reveal-ready");
    }
  });
})();
