(function () {
  const STORAGE_KEY = 'cq_theme';
  const root = document.documentElement;

  function getSavedTheme() {
    try {
      return localStorage.getItem(STORAGE_KEY);
    } catch {
      return null;
    }
  }

  function getInitialTheme() {
    const saved = getSavedTheme();
    if (saved === 'light' || saved === 'dark') return saved;
    return window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
  }

  function applyTheme(theme) {
    root.dataset.theme = theme;
    root.style.colorScheme = theme;
    updateToggle();
  }

  function updateToggle() {
    const button = document.querySelector('[data-theme-toggle]');
    if (!button) return;

    const isDark = root.dataset.theme === 'dark';
    const icon = button.querySelector('.theme-toggle-icon');
    button.setAttribute('aria-label', isDark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro');
    button.setAttribute('aria-pressed', isDark ? 'true' : 'false');
    button.title = isDark ? 'Activar modo claro' : 'Activar modo oscuro';
    if (icon) icon.textContent = isDark ? '☀️' : '🌙';
  }

  function saveTheme(theme) {
    try {
      localStorage.setItem(STORAGE_KEY, theme);
    } catch {
      // Theme still applies for this page when storage is unavailable.
    }
  }

  function toggleTheme() {
    const nextTheme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    const update = () => {
      applyTheme(nextTheme);
      saveTheme(nextTheme);
    };

    if (!document.startViewTransition || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      update();
      return;
    }

    const button = document.querySelector('[data-theme-toggle]');
    const rect = button?.getBoundingClientRect();
    root.style.setProperty('--theme-x', rect ? `${rect.left + rect.width / 2}px` : 'calc(100vw - 28px)');
    root.style.setProperty('--theme-y', rect ? `${rect.top + rect.height / 2}px` : '28px');
    document.startViewTransition(update);
  }

  applyTheme(getInitialTheme());

  document.addEventListener('DOMContentLoaded', () => {
    updateToggle();
    const button = document.querySelector('[data-theme-toggle]');
    if (button) button.addEventListener('click', toggleTheme);
  });
})();
