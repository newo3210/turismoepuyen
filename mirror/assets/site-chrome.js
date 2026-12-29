// Site chrome - add the public provider invitation to the mirrored header.
(function () {
  function siteBase() {
    const path = location.pathname || "/";
    if (path === "/turismoepuyen" || path.indexOf("/turismoepuyen/") === 0) return "/turismoepuyen";
    return "";
  }

  // Register URL - Pages rewrite may already prefix /portal/, so do not add the base twice.
  function registerHref() {
    const href = "/portal/";
    const base = siteBase();
    if (!base || href.indexOf(base + "/") === 0) return href;
    return base + href;
  }

  // Header host - keep the invitation beside the menu so the nav row does not wrap.
  function addLink(menu) {
    if (!menu) return;
    const host = menu.closest(".ast-main-header-bar-alignment") || menu.parentElement;
    if (!host || host.querySelector("[data-v2-register]")) return;
    const link = document.createElement("a");
    link.className = "v2-register-link";
    link.href = registerHref();
    link.setAttribute("data-v2-register", "1");
    link.textContent = "Registrá tu alojamiento";
    host.appendChild(link);
  }

  // Header contact - keep the Contacto menu item and drop the unused Contactenos button.
  function dropContactButton() {
    document.querySelectorAll(".ast-header-button-1").forEach((node) => node.remove());
  }

  dropContactButton();
  addLink(document.getElementById("ast-hf-menu-1"));
  addLink(document.getElementById("ast-hf-menu-1-mobile"));
})();
