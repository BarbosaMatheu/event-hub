// Applies the saved (or system) theme before first paint to avoid a light/dark flash.
// Lives in its own file (not inline in index.html) so the Content-Security-Policy can
// forbid inline scripts.
(function () {
  try {
    var saved = localStorage.getItem("eventhub.theme");
    var dark = saved ? saved === "dark" : window.matchMedia("(prefers-color-scheme: dark)").matches;
    if (dark) document.documentElement.classList.add("dark");
  } catch (e) {}
})();
