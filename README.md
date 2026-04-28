# Securex Cotizador

Embeddable currency exchange widget for Peru. Live USD/PEN rates and calculator. **No dependencies, vanilla JavaScript.**

[![npm version](https://img.shields.io/npm/v/securex-cotizador.svg)](https://www.npmjs.com/package/securex-cotizador)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](https://opensource.org/licenses/MIT)

## Why

If you run a Peruvian blog, accounting tool, e-commerce store or finance dashboard and you want to show the live exchange rate without building it yourself: drop in 2 lines of HTML, get a clean, auto-updating widget.

- 🇵🇪 Built for Peru — USD/PEN with rates from [Securex](https://securex.pe)
- 🪶 Lightweight — < 10 KB, no React, no jQuery, no build step required
- 🔄 Auto-refresh every 60 seconds
- 🎨 Light/dark themes, rates-only or full calculator
- 🔗 Single `<script>` tag

## Install

### Via CDN (simplest)

```html
<!-- Where you want the widget -->
<div data-securex-cotizador></div>

<!-- Once, before </body> -->
<script src="https://unpkg.com/securex-cotizador/dist/widget.min.js" async></script>
```

### Via npm

```bash
npm install securex-cotizador
```

```js
import "securex-cotizador";
```

## Modes

### Live rates (default)

Shows compra/venta side-by-side. Refreshes every 60s.

```html
<div data-securex-cotizador></div>
```

### Calculator

USD ↔ PEN with input field. Switches direction on click.

```html
<div data-securex-cotizador data-mode="calculator"></div>
```

### Dark theme

```html
<div data-securex-cotizador data-theme="dark"></div>
<div data-securex-cotizador data-mode="calculator" data-theme="dark"></div>
```

### Custom refresh interval

```html
<div data-securex-cotizador data-refresh="120"></div>
```

Minimum effective refresh: 30 seconds (rate-limited).

## Programmatic mounting

If you create elements after the script loads (SPAs, modals):

```js
const el = document.querySelector("[data-securex-cotizador]");
window.SecurexCotizador.mount(el);

// or remount everything
window.SecurexCotizador.init();
```

## Data source

Rates come from `https://securex-home.vercel.app/api/widget/tc`, which proxies the live Securex feed. The endpoint:

- Returns JSON: `{ compra, venta, updated_at, source, attribution }`
- CORS-open: usable from any origin
- Cached 60 seconds at the edge
- Falls back to the last known good rate if the upstream is down (with `fallback: true` flag)

## Privacy & telemetry

Zero tracking. The widget only fetches rates — no analytics, no cookies, no fingerprinting. The "Powered by Securex" link in the footer carries `utm_source=cotizador-embed` so Securex can see attribution traffic, but no user data is collected by the widget itself.

## License

MIT — Edson Campaña Meléndez. Use freely on personal and commercial sites. Attribution link in the widget footer is appreciated and helps keep the API free.

## Contributing

Issues and PRs welcome at [github.com/Edsoncame/securex-cotizador](https://github.com/Edsoncame/securex-cotizador).

## Related

- [tipo-cambio-peru](https://github.com/Edsoncame/tipo-cambio-peru) — programmatic library (Node/TypeScript) for BCRP/SBS/SUNAT rates
- [Securex](https://securex.pe) — first ISO 37301-certified digital currency exchange in Peru
