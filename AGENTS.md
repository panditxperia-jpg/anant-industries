# Anant Industries static site

The site uses plain HTML, CSS, and browser JavaScript. It does not require Node.js, a package manager, or a build step.

- `index.html` is the homepage. Product pages live in `products/<product>/index.html`.
- `src/index.css` contains the shared and homepage styles; `src/product.css` contains product-page styles.
- `src/static-site.js` handles site interactions. Product data and site assets live in `src/data/` and `src/assets/`.
- `.figma/make/dev` serves a staged copy with Python’s static HTTP server. Make supervises the preview; do not start another server unless necessary.
- `.figma/make/stage-static` copies the files needed by Make preview and deployment. `Dockerfile`, the Caddy configuration, and `.htaccess` support other static hosting options described in `README.md`.

Verify updates with `figma make verify-bootstrap`, `figma make verify-deploy-preview`, and `figma make verify-deploy`.
