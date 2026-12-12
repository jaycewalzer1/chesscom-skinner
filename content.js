(() => {
  const ID = "chesscom-skinner-style";
  function apply(settings) {
    let el = document.getElementById(ID);
    if (!el) {
      el = document.createElement("style");
      el.id = ID;
      (document.head || document.documentElement).appendChild(el);
    }
    el.textContent = buildSkinCss(settings);
  }
  function load() {
    chrome.storage.local.get(SKIN_DEFAULTS, apply);
  }
  load();
  chrome.storage.onChanged.addListener((_, area) => { if (area === "local") load(); });
  // chess.com re-renders <head> on some navigations; keep our style last so it wins.
  document.addEventListener("DOMContentLoaded", () => {
    const el = document.getElementById(ID);
    if (el && document.head) document.head.appendChild(el);
  });
})();
