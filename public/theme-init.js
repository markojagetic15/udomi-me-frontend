// Runs before first paint (external file: the CSP forbids inline scripts) so
// dark mode doesn't flash light. Kept in sync with _shared/lib/theme.ts.
(function () {
  try {
    var t = localStorage.getItem('theme');
    var dark =
      t === 'dark' ||
      (t !== 'light' && window.matchMedia('(prefers-color-scheme: dark)').matches);
    if (dark) document.documentElement.classList.add('dark');
  } catch (e) {}
})();
