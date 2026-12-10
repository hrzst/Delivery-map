(() => {
  'use strict';

  // ===== THEME MANAGEMENT =====
  const themeToggle = document.getElementById('theme-toggle');
  const html = document.documentElement;
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)');

  function getStoredTheme() {
    return localStorage.getItem('theme') || null;
  }

  function getDefaultTheme() {
    return prefersDark.matches ? 'dark' : 'light';
  }

  function getCurrentTheme() {
    return getStoredTheme() || getDefaultTheme();
  }

  function setTheme(theme) {
    html.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
    updateThemeToggleUI(theme);
  }

  function updateThemeToggleUI(theme) {
    if (!themeToggle) return;
    const isDark = theme === 'dark';
    themeToggle.setAttribute('aria-pressed', String(isDark));
    themeToggle.setAttribute('aria-label', isDark ? 'Alternar para tema claro' : 'Alternar para tema escuro');
    const label = themeToggle.querySelector('.theme-toggle-label');
    if (label) label.textContent = isDark ? 'Tema claro' : 'Tema escuro';
  }

  // Initialize theme
  const initialTheme = getCurrentTheme();
  setTheme(initialTheme);

  // Theme toggle listener
  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      setTheme(html.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
    });
  }

  // Listen for system theme changes
  prefersDark.addEventListener('change', (e) => {
    if (!getStoredTheme()) {
      setTheme(e.matches ? 'dark' : 'light');
    }
  });

  // ===== SIDEBAR TOGGLE (MOBILE) =====
  const sidebarToggle = document.querySelector('.sidebar-toggle');
  const sidebar = document.querySelector('.sidebar');

  if (sidebarToggle && sidebar) {
    sidebarToggle.addEventListener('click', () => {
      const isOpen = sidebarToggle.getAttribute('aria-expanded') === 'true';
      const newState = !isOpen;

      sidebarToggle.setAttribute('aria-expanded', String(newState));

      document.body.classList.toggle('sidebar-open', newState);
    });

    // Close sidebar on nav click (mobile)
    sidebar.querySelectorAll('[data-nav]').forEach(link => {
      link.addEventListener('click', () => {
        if (window.matchMedia('(max-width: 768px)').matches) {
          sidebarToggle.setAttribute('aria-expanded', 'false');
          document.body.classList.remove('sidebar-open');
        }
      });
    });
    const closeSidebar = () => {
      sidebarToggle.setAttribute('aria-expanded', 'false');
      document.body.classList.remove('sidebar-open');
    };
    document.querySelector('.sidebar-close').addEventListener('click', closeSidebar);
    document.addEventListener('click', event => {
      if (document.body.classList.contains('sidebar-open') && !sidebar.contains(event.target) && !sidebarToggle.contains(event.target)) closeSidebar();
    });
    document.addEventListener('keydown', event => { if (event.key === 'Escape') closeSidebar(); });
  }

  // ===== ACCESSIBILITY IMPROVEMENTS =====
  // Skip to main content link
  const skipLink = document.createElement('a');
  skipLink.href = '#main';
  skipLink.textContent = 'Pular para conteúdo principal';
  skipLink.className = 'skip-link';
  skipLink.style.cssText = `
    position: absolute;
    top: -40px;
    left: 0;
    background: var(--color-brand);
    color: white;
    padding: 8px;
    border-radius: 0 0 4px 0;
    z-index: 100;
  `;

  skipLink.addEventListener('focus', () => {
    skipLink.style.top = '0';
  });

  skipLink.addEventListener('blur', () => {
    skipLink.style.top = '-40px';
  });

  document.body.prepend(skipLink);

  // Set main element ID for skip link
  const main = document.querySelector('.page-content');
  if (main && !main.id) {
    main.id = 'main';
  }

  // ===== REDUCED MOTION SUPPORT =====
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (prefersReducedMotion.matches) {
    document.documentElement.style.setProperty('--transition-fast', '0ms');
    document.documentElement.style.setProperty('--transition-base', '0ms');
    document.documentElement.style.setProperty('--transition-slow', '0ms');
  }

  // ===== FOCUS VISIBLE POLYFILL =====
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Tab') {
      document.body.classList.remove('no-focus-visible');
    }
  });

  document.addEventListener('mousedown', () => {
    document.body.classList.add('no-focus-visible');
  });

  // ===== HIGH CONTRAST MODE SUPPORT =====
  const prefersHighContrast = window.matchMedia('(prefers-contrast: more)');
  if (prefersHighContrast.matches) {
    html.classList.add('high-contrast');
  }

  prefersHighContrast.addEventListener('change', (e) => {
    if (e.matches) {
      html.classList.add('high-contrast');
    } else {
      html.classList.remove('high-contrast');
    }
  });
})();
