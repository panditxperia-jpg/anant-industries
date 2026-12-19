# Anant Industries static site

The site uses plain HTML, CSS, and browser JavaScript. No Node.js installation, package manager, or build step is required.

- `index.html` is the homepage; product pages are in `products/`.
- `src/index.css` contains shared and homepage styles, `src/product.css` styles product pages, and `src/static-site.js` provides browser interactions.
- Make preview uses the Python static server in `.figma/make/dev`. Make supervises this server.
- `.figma/make/stage-static` collects the publishable files. For other hosting options, see `README.md`.

Run `figma make verify-bootstrap`, `figma make verify-deploy-preview`, and `figma make verify-deploy` to verify changes.
