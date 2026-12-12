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
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== "local") return;
    const keys = Object.keys(changes);
    if (keys.length === 1 && keys[0] === "savedSkins") return;
    load();
  });
  // Keep our style last in <head> so it wins over styles chess.com adds later.
  document.addEventListener("DOMContentLoaded", () => {
    const el = document.getElementById(ID);
    if (el && document.head) document.head.appendChild(el);
  });
})();
