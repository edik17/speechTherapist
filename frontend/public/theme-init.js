(function () {
  try {
    var saved = localStorage.getItem('theme');
    var meta = document.querySelector('meta[name="color-scheme"]');
    var scheme = saved === 'dark' || saved === 'light' ? saved : 'light dark';
    if (meta) meta.setAttribute('content', scheme);

    var isDark =
      saved === 'dark' ||
      (saved !== 'light' &&
        typeof window.matchMedia === 'function' &&
        window.matchMedia('(prefers-color-scheme: dark)').matches);

    document.documentElement.classList.toggle('dark-mode', isDark);
    if (document.body) {
      document.body.classList.toggle('dark-mode', isDark);
    }
  } catch (e) {}
})();
