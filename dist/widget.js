/**
 * Securex Cotizador Embed v0.1.0
 * Embeddable currency exchange widget for blogs and websites in Peru.
 * USD/PEN compra-venta + calculator. No dependencies, vanilla JS.
 *
 * Usage:
 *   <div data-securex-cotizador></div>
 *   <script src="https://unpkg.com/securex-cotizador/dist/widget.min.js" async></script>
 *
 * Optional attributes:
 *   data-mode="calculator"  -> show calculator instead of just rates
 *   data-theme="dark"       -> dark mode
 *   data-refresh="60"       -> seconds between refreshes (default 60)
 *
 * Source: https://github.com/Edsoncame/securex-cotizador
 * Powered by Securex (https://securex.pe)
 * MIT License
 */
(function () {
  "use strict";

  const ENDPOINT = "https://securex-home.vercel.app/api/widget/tc";
  const ATTRIBUTION_URL = "https://securex.pe?utm_source=cotizador-embed&utm_medium=widget";
  const SELECTOR = "[data-securex-cotizador]";

  const CSS = `
    .scx-cot{font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;border-radius:12px;padding:16px;max-width:360px;background:#fff;border:1px solid #e5e7eb;box-shadow:0 1px 3px rgba(0,0,0,.04);box-sizing:border-box}
    .scx-cot--dark{background:#0f172a;border-color:#1e293b;color:#f1f5f9}
    .scx-cot__header{display:flex;align-items:center;justify-content:space-between;margin-bottom:12px}
    .scx-cot__title{font-size:14px;font-weight:600;color:#374151;letter-spacing:-.01em}
    .scx-cot--dark .scx-cot__title{color:#cbd5e1}
    .scx-cot__live{display:inline-flex;align-items:center;gap:6px;font-size:11px;color:#16a34a;font-weight:500}
    .scx-cot__dot{width:6px;height:6px;border-radius:50%;background:#16a34a;animation:scx-pulse 2s infinite}
    @keyframes scx-pulse{0%,100%{opacity:1}50%{opacity:.4}}
    .scx-cot__rates{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:12px}
    .scx-cot__rate{padding:12px;background:#f9fafb;border-radius:8px;text-align:center}
    .scx-cot--dark .scx-cot__rate{background:#1e293b}
    .scx-cot__label{font-size:11px;text-transform:uppercase;letter-spacing:.04em;color:#6b7280;margin-bottom:4px;font-weight:500}
    .scx-cot--dark .scx-cot__label{color:#94a3b8}
    .scx-cot__value{font-size:22px;font-weight:700;color:#111827;font-variant-numeric:tabular-nums;letter-spacing:-.02em}
    .scx-cot--dark .scx-cot__value{color:#f1f5f9}
    .scx-cot__calc{display:grid;grid-template-columns:1fr auto 1fr;gap:8px;align-items:end;margin-bottom:12px}
    .scx-cot__field label{display:block;font-size:11px;color:#6b7280;margin-bottom:4px}
    .scx-cot--dark .scx-cot__field label{color:#94a3b8}
    .scx-cot__field input{width:100%;padding:8px 10px;border:1px solid #e5e7eb;border-radius:6px;font-size:14px;font-variant-numeric:tabular-nums;box-sizing:border-box;background:#fff;color:#111827;outline:none;transition:border-color .15s}
    .scx-cot--dark .scx-cot__field input{background:#0f172a;border-color:#334155;color:#f1f5f9}
    .scx-cot__field input:focus{border-color:#1077fd}
    .scx-cot__swap{padding:8px;background:transparent;border:none;cursor:pointer;color:#9ca3af;font-size:18px;transition:color .15s}
    .scx-cot__swap:hover{color:#1077fd}
    .scx-cot__direction{display:flex;gap:6px;margin-bottom:8px;font-size:12px}
    .scx-cot__dir-btn{flex:1;padding:6px 10px;border:1px solid #e5e7eb;border-radius:6px;background:#fff;color:#6b7280;cursor:pointer;font-size:12px;font-weight:500;transition:all .15s}
    .scx-cot--dark .scx-cot__dir-btn{background:#0f172a;border-color:#334155;color:#94a3b8}
    .scx-cot__dir-btn--active{background:#1077fd;border-color:#1077fd;color:#fff}
    .scx-cot__footer{padding-top:8px;border-top:1px solid #f3f4f6;text-align:center;font-size:11px;color:#9ca3af}
    .scx-cot--dark .scx-cot__footer{border-top-color:#1e293b}
    .scx-cot__footer a{color:#1077fd;text-decoration:none;font-weight:500}
    .scx-cot__footer a:hover{text-decoration:underline}
    .scx-cot__loading{display:inline-block;width:14px;height:14px;border:2px solid #e5e7eb;border-top-color:#1077fd;border-radius:50%;animation:scx-spin .8s linear infinite}
    @keyframes scx-spin{to{transform:rotate(360deg)}}
  `;

  function injectStyles() {
    if (document.getElementById("scx-cot-styles")) return;
    const style = document.createElement("style");
    style.id = "scx-cot-styles";
    style.textContent = CSS;
    document.head.appendChild(style);
  }

  function fmt(n) {
    return Number(n).toFixed(4).replace(/0+$/, "").replace(/\.$/, "");
  }

  function fmtMoney(n) {
    return Number(n).toFixed(2);
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, (c) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
    })[c]);
  }

  async function fetchRates() {
    try {
      const r = await fetch(ENDPOINT, { cache: "no-store" });
      if (!r.ok) throw new Error("HTTP " + r.status);
      return await r.json();
    } catch (e) {
      return null;
    }
  }

  function renderRatesOnly(el, rates, theme) {
    el.innerHTML = `
      <div class="scx-cot ${theme === "dark" ? "scx-cot--dark" : ""}">
        <div class="scx-cot__header">
          <span class="scx-cot__title">Tipo de cambio USD/PEN</span>
          <span class="scx-cot__live"><span class="scx-cot__dot"></span>En vivo</span>
        </div>
        <div class="scx-cot__rates">
          <div class="scx-cot__rate">
            <div class="scx-cot__label">Compra</div>
            <div class="scx-cot__value">S/ ${fmt(rates.compra)}</div>
          </div>
          <div class="scx-cot__rate">
            <div class="scx-cot__label">Venta</div>
            <div class="scx-cot__value">S/ ${fmt(rates.venta)}</div>
          </div>
        </div>
        <div class="scx-cot__footer">
          <a href="${ATTRIBUTION_URL}" target="_blank" rel="noopener">Powered by Securex</a>
        </div>
      </div>
    `;
  }

  function renderCalculator(el, rates, theme) {
    let direction = "usd_to_pen";

    function compute() {
      const input = el.querySelector(".scx-cot__input");
      const output = el.querySelector(".scx-cot__output");
      const amount = parseFloat(input.value) || 0;
      // direction usd→pen → multiplicar por compra (lo que el cliente recibe en S/ por cada USD)
      // direction pen→usd → dividir entre venta (lo que cuesta cada USD)
      const result =
        direction === "usd_to_pen"
          ? amount * rates.compra
          : amount / rates.venta;
      output.value = result ? fmtMoney(result) : "";
    }

    function setDirection(d) {
      direction = d;
      el.querySelectorAll(".scx-cot__dir-btn").forEach((b) => {
        b.classList.toggle(
          "scx-cot__dir-btn--active",
          b.dataset.dir === direction
        );
      });
      const inLabel = el.querySelector(".scx-cot__in-label");
      const outLabel = el.querySelector(".scx-cot__out-label");
      if (direction === "usd_to_pen") {
        inLabel.textContent = "Tienes (USD)";
        outLabel.textContent = "Recibes (PEN)";
      } else {
        inLabel.textContent = "Tienes (PEN)";
        outLabel.textContent = "Recibes (USD)";
      }
      compute();
    }

    el.innerHTML = `
      <div class="scx-cot ${theme === "dark" ? "scx-cot--dark" : ""}">
        <div class="scx-cot__header">
          <span class="scx-cot__title">Calculadora de cambio</span>
          <span class="scx-cot__live"><span class="scx-cot__dot"></span>S/ ${fmt(rates.compra)} / ${fmt(rates.venta)}</span>
        </div>
        <div class="scx-cot__direction">
          <button class="scx-cot__dir-btn scx-cot__dir-btn--active" data-dir="usd_to_pen">USD → PEN</button>
          <button class="scx-cot__dir-btn" data-dir="pen_to_usd">PEN → USD</button>
        </div>
        <div class="scx-cot__calc">
          <div class="scx-cot__field">
            <label class="scx-cot__in-label">Tienes (USD)</label>
            <input type="number" class="scx-cot__input" inputmode="decimal" placeholder="100" min="0" step="0.01">
          </div>
          <div></div>
          <div class="scx-cot__field">
            <label class="scx-cot__out-label">Recibes (PEN)</label>
            <input type="text" class="scx-cot__output" readonly placeholder="—">
          </div>
        </div>
        <div class="scx-cot__footer">
          <a href="${ATTRIBUTION_URL}" target="_blank" rel="noopener">Cambiar en Securex</a>
        </div>
      </div>
    `;

    el.querySelector(".scx-cot__input").addEventListener("input", compute);
    el.querySelectorAll(".scx-cot__dir-btn").forEach((b) => {
      b.addEventListener("click", () => setDirection(b.dataset.dir));
    });
  }

  function renderError(el, theme) {
    el.innerHTML = `
      <div class="scx-cot ${theme === "dark" ? "scx-cot--dark" : ""}">
        <div class="scx-cot__header">
          <span class="scx-cot__title">Tipo de cambio</span>
        </div>
        <div style="padding:12px;text-align:center;color:#9ca3af;font-size:13px">
          No disponible. <a href="${ATTRIBUTION_URL}" target="_blank" rel="noopener" style="color:#1077fd;text-decoration:none">Ver en Securex →</a>
        </div>
      </div>
    `;
  }

  async function mount(el) {
    if (el.dataset.scxMounted) return;
    el.dataset.scxMounted = "1";

    const mode = el.dataset.mode || "rates";
    const theme = el.dataset.theme || "light";
    const refresh = parseInt(el.dataset.refresh || "60", 10) * 1000;

    el.innerHTML = `<div class="scx-cot ${theme === "dark" ? "scx-cot--dark" : ""}"><div style="text-align:center;padding:24px"><span class="scx-cot__loading"></span></div></div>`;

    async function update() {
      const rates = await fetchRates();
      if (!rates) {
        renderError(el, theme);
        return;
      }
      if (mode === "calculator") {
        renderCalculator(el, rates, theme);
      } else {
        renderRatesOnly(el, rates, theme);
      }
    }

    await update();
    if (refresh > 0) setInterval(update, Math.max(refresh, 30000));
  }

  function init() {
    injectStyles();
    document.querySelectorAll(SELECTOR).forEach(mount);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

  // Expose for programmatic mounting
  window.SecurexCotizador = { mount, init };
})();
