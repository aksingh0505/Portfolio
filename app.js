/* Aayush Kumar Singh — Portfolio interactions (vanilla JavaScript) */
(() => {
  "use strict";
  const EMAIL = "a.ksingh050507@gmail.com";
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];

  function renderIcons() {
    if (window.lucide?.createIcons) window.lucide.createIcons();
  }

  // Accessible mobile menu: toggle, Escape, outside click, and link selection.
  function initMobileNavigation() {
    const button = $("#menuButton");
    const menu = $("#mobileMenu");
    if (!button || !menu) return;
    const setMenu = (open) => {
      menu.classList.toggle("hidden", !open);
      button.setAttribute("aria-expanded", String(open));
      button.setAttribute("aria-label", open ? "Close navigation menu" : "Open navigation menu");
      button.innerHTML = open
        ? '<i data-lucide="x" class="h-5 w-5"></i>'
        : '<i data-lucide="menu" class="h-5 w-5"></i>';
      renderIcons();
    };
    button.addEventListener("click", () => setMenu(button.getAttribute("aria-expanded") !== "true"));
    $$(".mobile-link", menu).forEach(link => link.addEventListener("click", () => setMenu(false)));
    document.addEventListener("keydown", event => {
      if (event.key === "Escape" && button.getAttribute("aria-expanded") === "true") {
        setMenu(false); button.focus();
      }
    });
    document.addEventListener("click", event => {
      if (button.getAttribute("aria-expanded") === "true" && !menu.contains(event.target) && !button.contains(event.target)) setMenu(false);
    });
    window.addEventListener("resize", () => { if (window.innerWidth >= 768) setMenu(false); }, { passive: true });
  }

  // Reveal content as it enters the viewport; reveal immediately if motion is reduced.
  function initScrollReveal() {
    const items = $$(".reveal");
    if (!("IntersectionObserver" in window) || reducedMotion) {
      items.forEach(item => item.classList.add("visible")); return;
    }
    const observer = new IntersectionObserver((entries, currentObserver) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("visible");
        currentObserver.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -35px 0px" });
    items.forEach((item, index) => {
      item.style.transitionDelay = `${(index % 4) * 70}ms`;
      observer.observe(item);
    });
  }

  // Reading progress bar, updated efficiently with requestAnimationFrame.
  function initScrollProgress() {
    const bar = $("#scrollProgress");
    if (!bar) return;
    let scheduled = false;
    const update = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.width = `${max > 0 ? Math.min(100, (window.scrollY / max) * 100) : 0}%`;
      scheduled = false;
    };
    window.addEventListener("scroll", () => {
      if (!scheduled) { requestAnimationFrame(update); scheduled = true; }
    }, { passive: true });
    window.addEventListener("resize", update, { passive: true });
    update();
  }

  // Highlight the desktop nav link for the section in view.
  function initActiveNavigation() {
    const sections = $$("main section[id]");
    const links = $$(".nav-link");
    if (!sections.length || !links.length || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      links.forEach(link => {
        const active = link.getAttribute("href") === `#${entry.target.id}`;
        link.classList.toggle("active", active);
        if (active) link.setAttribute("aria-current", "location");
        else link.removeAttribute("aria-current");
      });
    }), { rootMargin: "-35% 0px -55% 0px" });
    sections.forEach(section => observer.observe(section));
  }

  // Rotate the short hero descriptor without changing the page layout.
  function initRoleText() {
    const target = $("#roleText");
    if (!target || reducedMotion) return;
    const phrases = ["Learning beyond it.", "Exploring AI & data.", "Building with curiosity."];
    let index = 0;
    target.classList.add("transition-all", "duration-300");
    window.setInterval(() => {
      target.classList.add("opacity-0", "translate-y-1");
      window.setTimeout(() => {
        index = (index + 1) % phrases.length;
        target.textContent = phrases[index];
        target.classList.remove("opacity-0", "translate-y-1");
      }, 220);
    }, 2800);
  }

  // Very subtle pointer tilt for project cards on desktop only.
  function initProjectCardMotion() {
    if (reducedMotion || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    $$("#projects article").forEach(card => {
      card.addEventListener("pointermove", event => {
        const rect = card.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width;
        const y = (event.clientY - rect.top) / rect.height;
        card.style.transform = `perspective(900px) rotateX(${(0.5 - y) * 2.5}deg) rotateY(${(x - 0.5) * 2.5}deg) translateY(-3px)`;
      });
      card.addEventListener("pointerleave", () => { card.style.transform = ""; });
    });
  }

  async function copyText(text) {
    if (navigator.clipboard?.writeText && window.isSecureContext) {
      await navigator.clipboard.writeText(text); return true;
    }
    const field = document.createElement("textarea");
    field.value = text; field.setAttribute("readonly", "");
    field.style.position = "fixed"; field.style.opacity = "0";
    document.body.appendChild(field); field.select();
    let copied = false;
    try { copied = document.execCommand("copy"); } finally { field.remove(); }
    return copied;
  }

  // Copy email address and announce the result accessibly.
  function initCopyEmail() {
    const button = $("#copyEmail"), label = $("#emailLabel"), status = $("#copyStatus");
    if (!button || !label || !status) return;
    let reset;
    button.addEventListener("click", async () => {
      clearTimeout(reset);
      try {
        const copied = await copyText(EMAIL);
        label.textContent = copied ? "Email copied" : "Copy unavailable";
        status.textContent = copied ? "Email address copied to clipboard." : `You can reach me at ${EMAIL}`;
      } catch {
        label.textContent = "Copy unavailable";
        status.textContent = `You can reach me at ${EMAIL}`;
      }
      reset = window.setTimeout(() => { label.textContent = "Copy email"; status.textContent = ""; }, 3000);
    });
  }

  function init() {
    renderIcons();
    initMobileNavigation();
    initScrollReveal();
    initScrollProgress();
    initActiveNavigation();
    initRoleText();
    initProjectCardMotion();
    initCopyEmail();
    const year = $("#year");
    if (year) year.textContent = new Date().getFullYear();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init, { once: true });
  else init();
})();
