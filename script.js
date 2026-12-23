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

    // Progressive enhancement: live public GitHub activity in #now
    const activityList = document.getElementById("gh-activity-list");
    const feedStatus = document.getElementById("gh-feed-status");
    const GH_CACHE_KEY = "gh_latest_repos_v2";
    const GH_CACHE_TTL_MS = 600000;
    const GH_ENDPOINT = "https://api.github.com/users/dionchristian/repos?sort=pushed&per_page=10";
    const EXCLUDED_REPOS = {
      "ok-means": true,
      "nextjs-geist-font-example": true,
    };

    function formatRelativeTime(isoString, nowMs) {
      const ts = Date.parse(isoString);
      if (Number.isNaN(ts)) return "";
      const diffSec = Math.floor(((nowMs || Date.now()) - ts) / 1000);
      if (diffSec < 60) return "just now";
      if (diffSec < 3600) return Math.floor(diffSec / 60) + "m ago";
      if (diffSec < 86400) return Math.floor(diffSec / 3600) + "h ago";
      if (diffSec < 2592000) return Math.floor(diffSec / 86400) + "d ago";
      return new Date(ts).toLocaleDateString("en-US", { month: "short", year: "numeric" });
    }

    function filterValidRepos(repos) {
      if (!Array.isArray(repos)) return [];
      return repos
        .filter(function (repo) {
          return (
            repo &&
            !repo.fork &&
            typeof repo.name === "string" &&
            repo.name.trim().length > 0 &&
            !EXCLUDED_REPOS[repo.name.trim().toLowerCase()] &&
            typeof repo.html_url === "string" &&
            repo.html_url.indexOf("https://github.com/") === 0
          );
        })
        .slice(0, 3);
    }

    function renderRepos(repos) {
      if (!activityList) return;
      const items = filterValidRepos(repos);
      if (items.length === 0) return;

      const frag = document.createDocumentFragment();
      items.forEach(function (repo) {
        const li = document.createElement("li");
        li.className = "activity-item";

        const top = document.createElement("div");
        top.className = "activity-top";

        const link = document.createElement("a");
        link.className = "activity-repo";
        link.href = repo.html_url;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        link.textContent = repo.name;

        const time = document.createElement("time");
        time.className = "activity-time";
        if (typeof repo.pushed_at === "string") {
          time.setAttribute("datetime", repo.pushed_at);
          time.textContent = formatRelativeTime(repo.pushed_at);
        }

        top.appendChild(link);
        top.appendChild(time);

        const desc = document.createElement("p");
        desc.className = "activity-desc";
        const body =
          typeof repo.description === "string" && repo.description.trim()
            ? repo.description.trim()
            : "Public repository on GitHub.";
        desc.textContent =
          typeof repo.language === "string" && repo.language.trim()
            ? repo.language.trim() + " · " + body
            : body;

        li.appendChild(top);
        li.appendChild(desc);
        frag.appendChild(li);
      });

      if (activityList.replaceChildren) {
        activityList.replaceChildren(frag);
      } else {
        while (activityList.firstChild) activityList.removeChild(activityList.firstChild);
        activityList.appendChild(frag);
      }

      if (feedStatus) {
        feedStatus.textContent = "Live · GitHub";
        feedStatus.classList.add("is-live");
      }
    }

    if (activityList && typeof fetch === "function") {
      let cached = null;
      try {
        const raw = sessionStorage.getItem(GH_CACHE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed && Date.now() - parsed.ts < GH_CACHE_TTL_MS && Array.isArray(parsed.data)) {
            cached = parsed.data;
          }
        }
      } catch (e) {}

      if (cached) {
        renderRepos(cached);
      } else {
        fetch(GH_ENDPOINT, { headers: { Accept: "application/vnd.github+json" } })
          .then(function (res) {
            if (!res.ok) throw new Error("GitHub API " + res.status);
            return res.json();
          })
          .then(function (data) {
            if (!Array.isArray(data)) return;
            try {
              sessionStorage.setItem(GH_CACHE_KEY, JSON.stringify({ ts: Date.now(), data: data }));
            } catch (e) {}
            renderRepos(data);
          })
          .catch(function () {
            // Keep static fallback intact on error or rate limit.
          });
      }
    }
  });
})();
