document.addEventListener("DOMContentLoaded", () => {
  const sections = document.querySelectorAll("section[id]");
  const navLinks = document.querySelectorAll(".nav-link");
  const menuToggle = document.querySelector(".mobile-menu-toggle");
  const sidebar = document.querySelector("#sidebar");
  const backdrop = document.querySelector("#mobile-backdrop");
  const themeToggle = document.querySelector("#theme-toggle");
  const themeToggleText = document.querySelector(".theme-toggle-text");
  const filterButtons = document.querySelectorAll(".filter-btn");
  const publicationCards = document.querySelectorAll(".publication-card");
  const revealItems = document.querySelectorAll(".reveal-on-scroll");

  function setTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    if (themeToggle) {
      const isDark = theme === "dark";
      themeToggle.setAttribute("aria-pressed", String(isDark));
      if (themeToggleText) {
        themeToggleText.textContent = isDark ? "Switch to light mode" : "Switch to dark mode";
      }
    }
  }

  function initializeTheme() {
    const savedTheme = localStorage.getItem("site-theme");
    if (savedTheme === "light" || savedTheme === "dark") {
      setTheme(savedTheme);
      return;
    }

    const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    setTheme(prefersDark ? "dark" : "light");
  }

  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      const currentTheme = document.documentElement.getAttribute("data-theme") || "dark";
      const nextTheme = currentTheme === "dark" ? "light" : "dark";
      setTheme(nextTheme);
      localStorage.setItem("site-theme", nextTheme);
    });
  }

  function isMobileViewport() {
    return window.matchMedia("(max-width: 820px)").matches;
  }

  function openMenu() {
    if (!sidebar || !menuToggle || !backdrop) {
      return;
    }

    sidebar.classList.add("is-open");
    backdrop.classList.add("is-visible");
    document.body.classList.add("menu-open");
    menuToggle.setAttribute("aria-expanded", "true");
  }

  function closeMenu() {
    if (!sidebar || !menuToggle || !backdrop) {
      return;
    }

    sidebar.classList.remove("is-open");
    backdrop.classList.remove("is-visible");
    document.body.classList.remove("menu-open");
    menuToggle.setAttribute("aria-expanded", "false");
  }

  if (menuToggle) {
    menuToggle.addEventListener("click", () => {
      const expanded = menuToggle.getAttribute("aria-expanded") === "true";
      if (expanded) {
        closeMenu();
      } else {
        openMenu();
      }
    });
  }

  if (backdrop) {
    backdrop.addEventListener("click", closeMenu);
  }

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeMenu();
    }
  });

  navLinks.forEach((link) => {
    link.addEventListener("click", () => {
      if (isMobileViewport()) {
        closeMenu();
      }
    });
  });

  function activateNav() {
    const anchorOffset = isMobileViewport() ? 120 : 140;
    const scrollPosition = window.scrollY + anchorOffset;
    let activeSectionId = "";

    sections.forEach((section) => {
      if (scrollPosition >= section.offsetTop) {
        activeSectionId = section.id;
      }
    });

    navLinks.forEach((link) => {
      const sectionHref = link.getAttribute("href") || "";
      if (sectionHref === `#${activeSectionId}`) {
        link.classList.add("active");
      } else {
        link.classList.remove("active");
      }
    });
  }

  const selectedYears = new Set();

  function getAllButton() {
    return Array.from(filterButtons).find((btn) => btn.dataset.year === "all");
  }

  function updateYearFilterUI() {
    const allButton = getAllButton();

    filterButtons.forEach((button) => {
      const year = button.dataset.year || "all";
      const isActive = year === "all" ? selectedYears.size === 0 : selectedYears.has(year);
      button.classList.toggle("active", isActive);
      button.setAttribute("aria-pressed", String(isActive));
    });

    if (allButton && selectedYears.size === 0) {
      allButton.classList.add("active");
      allButton.setAttribute("aria-pressed", "true");
    }
  }

  function applyYearFilter() {
    publicationCards.forEach((card) => {
      const cardYear = card.dataset.year || "";
      const shouldShow = selectedYears.size === 0 || selectedYears.has(cardYear);
      card.classList.toggle("hidden", !shouldShow);
    });
  }

  filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const year = button.dataset.year || "all";

      if (year === "all") {
        selectedYears.clear();
      } else {
        if (selectedYears.has(year)) {
          selectedYears.delete(year);
        } else {
          selectedYears.add(year);
        }
      }

      updateYearFilterUI();
      applyYearFilter();
    });
  });

  updateYearFilterUI();
  applyYearFilter();

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries, instance) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            instance.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15 }
    );

    revealItems.forEach((item) => observer.observe(item));
  } else {
    revealItems.forEach((item) => item.classList.add("is-visible"));
  }

  initializeTheme();
  activateNav();
  window.addEventListener("scroll", activateNav, { passive: true });
  window.addEventListener("resize", () => {
    if (!isMobileViewport()) {
      closeMenu();
    }
    activateNav();
  });
});
