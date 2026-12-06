MINSEO KIM — Creative Portfolio V16
Live site: https://bymin-kim.github.io/

Project structure
- index.html: portfolio markup and metadata.
- style.css: base styles and ordered feature/responsive overrides. Preserve cascade order.
- script.js: hover previews, lightbox, prototype comparison and episode list.
- i18n.js: Korean and Japanese translations.
- v9.js: language switching, interactive globe and MOCHI demo lifecycle.
- world-land.js: local globe texture (Natural Earth public-domain country geometry).
- assets/: portfolio images, videos, resume and worksheet.
- mochi/index.html: canonical interactive MOCHI build. Update this file when publishing a new prototype.
- assets/mochi.html: compatibility redirect for legacy links; do not upload a second app build here.

Local preview: run python3 -m http.server 8000 from the repository root and open http://localhost:8000. Keep relative paths intact.
Deployment: GitHub Pages from the repository's configured publishing source; verify the live site after changes.
When changing JS or CSS, update its version query in index.html as needed to avoid stale browser caches.

Regression checks before publishing:
- English, Korean and Japanese switching and persistence.
- Mobile navigation, gallery, keyboard-accessible lightbox, comparison slider.
- Globe pointer/keyboard interaction, reduced motion and hidden-tab behavior.
- MOCHI load, reload, end session, and legacy redirect.
- Video hover/playback, resume and worksheet links, social metadata.
- Confirm third-party asset permissions, translations, resume accuracy and career availability.

MOCHI is a prototype, not a medical service. Ending the session unloads the iframe; it does not guarantee deletion of browser storage. IEC application is planned, not an approved work permit.
