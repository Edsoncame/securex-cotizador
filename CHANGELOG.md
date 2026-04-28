# Changelog

## 0.1.0 — 2026-04-28

Initial release.

- Vanilla JS embeddable widget (`<10 KB`, no dependencies)
- Two display modes: `rates` (default) and `calculator`
- Light and dark themes
- Auto-refresh every 60s by default, configurable via `data-refresh`
- CORS-open endpoint at `securex-home.vercel.app/api/widget/tc`
- Single-line embed via unpkg / jsdelivr CDN
- Programmatic API: `window.SecurexCotizador.{mount,init}`
