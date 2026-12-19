# Anant Industries

The website uses plain HTML, CSS, and browser JavaScript. The home page is `index.html`; each product page lives at `products/<product>/index.html`. The shared styles and interactions are in `src/index.css`, `src/product.css`, and `src/static-site.js`.

- To view the site locally, open `index.html` in a browser.
- To publish it, upload `index.html`, `robots.txt`, `sitemap.xml`, `products/`, and `src/` to your static host, keeping their folder structure. No package installation, build step, or backend is required.
- The external fonts, embedded map, and quote form need an internet connection. The rest of the site can be viewed offline.

The quote form uses FormSubmit to email submissions to `info@anantindustry.in`. After publishing, submit a test enquiry from the hosted site and confirm the activation link sent to that inbox (check spam if needed). Then submit again to verify delivery. No mail client, API key, or website backend is needed.

The theme preference is saved in the visitor’s browser.

## Deploy with Docker and Caddy

Point both `anantindustry.in` and `www.anantindustry.in` DNS records at the Docker host. Remove any stale IPv6 records if the host does not serve IPv6. Allow inbound TCP ports **80** and **443**, and make sure Apache or another service is not already using them. If a CDN or reverse proxy terminates TLS in front of Caddy, configure that deployment separately rather than running two competing HTTPS configurations.

From the site directory on the Docker host:

```sh
docker build -t anant-industries .
docker run -d --name anant-industries --restart unless-stopped \
  -p 80:80 -p 443:443 -p 443:443/udp \
  -v anant-caddy-data:/data -v anant-caddy-config:/config \
  anant-industries
```

Caddy obtains and renews the certificates automatically. Keep the `/data` volume when replacing the container; it contains TLS certificates and private keys. UDP 443 is optional and enables HTTP/3. The main `Caddyfile` imports `/etc/caddy/sites/*.caddy` in the image. Anant’s site file contains its clean product URLs, canonical host redirects, and security headers. Caddy does not read `.htaccess`; that file remains available for Apache deployments.

The image serves Anant’s site from `/usr/share/caddy`, with images under `/usr/share/caddy/src/assets/`. Don’t mount another directory over `/usr/share/caddy` unless it contains the complete site; the mount hides the files built into the image. After changing the Dockerfile or site files, rebuild the image and recreate the container rather than just restarting it. Reuse your existing certificate volumes and any additional site mounts.

After starting the container, check `docker logs anant-industries` for certificate errors. Verify that the clean URL returns `200`, and that the HTTP and legacy URLs redirect to the HTTPS site and clean route:

```sh
curl -I https://www.anantindustry.in/products/metal-decking-sheet
curl -I https://www.anantindustry.in/src/assets/home.webp
curl -IL 'http://anantindustry.in/products/metal-decking-sheet/index.html?test=1'
```

### Add another site to the same Caddy container

Point the new domain’s DNS at the same host. Add a file such as `caddy/sites/second-site.caddy`, replacing `example.com` with your domain:

```caddyfile
example.com {
	import https_defaults
	root * /srv/second-site
	encode zstd gzip
	file_server
}
```

Rebuild the image and replace the existing Caddy container with the same ports and volumes. Add `-v /path/to/second-site/public:/srv/second-site:ro` to `docker run` before the image name. Mount only the second site’s public files. After the initial setup, you can also bind-mount an individual `.caddy` file at `/etc/caddy/sites/second-site.caddy` and reload Caddy after changing it:

```sh
docker exec anant-industries caddy reload --config /etc/caddy/Caddyfile --adapter caddyfile
```

If the second site runs as an app in another container, replace `root`, `encode`, and `file_server` with `reverse_proxy second-app:8080` using its actual container name and port. Put both containers on the same user-defined Docker network. Only Caddy needs to publish ports 80 and 443; it selects the site by hostname.

## Social links

Set the `profile` fields in `socialProfiles` in `src/static-site.js` to the official account URLs. Until then, the footer icons open the platform homepages and show a “coming soon” note.

## Analytics

The live HTTPS site loads Google Tag Manager container `GTM-W9PKKBNF`. It does not load tracking in Make preview. A `GTM-` ID identifies a container, not a GA4 measurement ID. To collect GA4 data, configure a Google tag with your `G-` measurement ID in that container, set up consent where required, and publish the container. After deployment, use Tag Assistant and GA4 Realtime to verify that page views arrive.

## Search launch checklist

1. The canonical host is `https://www.anantindustry.in`. Configure the clean URL rules below, and set permanent redirects at the host from non-`www` and HTTP to `https://www.anantindustry.in`.
2. After publishing, submit `https://www.anantindustry.in/sitemap.xml` in Google Search Console. The sitemap is already linked from `robots.txt`. Use URL Inspection to check the homepage and key product pages for indexing issues.
3. Verify the Google Business Profile and keep the business name, address and phone number consistent. Add real project photos, specifications and delivery details as they become available.

These steps help search engines discover and understand the pages; they do not guarantee a ranking.

## Clean product URLs

The preferred URL is `/products/metal-decking-sheet` (no trailing slash). The server serves `products/metal-decking-sheet/index.html` internally. The old URL and its trailing-slash variant redirect to the preferred URL.

**Apache 2.4:** Upload the included `.htaccess` next to `index.html` in your website's document root (often `public_html`). It needs `mod_rewrite` and permission to use `FileInfo`, `Indexes`, and `Options` directives in `.htaccess`. If there is already a `.htaccess`, merge the rules above any catch-all; do not overwrite unrelated settings. If your host does not allow these directives, ask it to apply equivalent rules in the virtual host.

**Nginx:** Add the following inside the site's `server` block. Nginx ignores `.htaccess`.

```nginx
location = /index.html {
    return 301 /$is_args$args;
}

location ~ ^/products/(?<legacy_product>[a-z0-9-]+)(?:/index\.html|/)$ {
    if (!-f $document_root/products/$legacy_product/index.html) {
        return 404;
    }
    return 301 /products/$legacy_product$is_args$args;
}

location ~ ^/products/(?<clean_product>[a-z0-9-]+)$ {
    try_files /products/$clean_product/index.html =404;
}
```

After applying the rules, check that `/products/metal-decking-sheet` returns `200`, `/products/metal-decking-sheet/index.html` and `/products/metal-decking-sheet/` redirect with `301`, and an unknown product returns `404`.

## Security on the live host

- **Publish only the site files.** Do not upload `.git`, `.figma`, backups or credentials. The Apache rules also block dotfiles while allowing `.well-known` for certificate validation.
- **Use HTTPS.** Enable a valid certificate and redirect HTTP at the host or CDN. Once HTTPS and the redirects are confirmed, enable `Strict-Transport-Security: max-age=86400` at the HTTPS host or CDN and increase the duration after testing.
- **Apply the headers.** On Apache, the `.htaccess` headers require `mod_headers`. On Nginx, add the following to the existing HTTPS `server` block. If any `location` blocks set their own `add_header` directives, include these headers there as well so they are not lost through Nginx header inheritance.

```nginx
add_header Content-Security-Policy "default-src 'none'; script-src 'self' https://www.googletagmanager.com; style-src 'self'; img-src 'self' https://www.googletagmanager.com https://*.google-analytics.com; connect-src https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com; font-src https://static.figma.com; frame-src https://www.google.com; form-action https://formsubmit.co; base-uri 'none'; object-src 'none'; frame-ancestors 'none'" always;
add_header X-Content-Type-Options nosniff always;
add_header X-Frame-Options DENY always;
add_header Referrer-Policy strict-origin-when-cross-origin always;
add_header Permissions-Policy "camera=(), microphone=(), geolocation=(), payment=(), usb=()" always;
location ~ /\.(?!well-known(?:/|$)) { deny all; }
```

On other static hosts, configure these headers using the host or CDN settings. The policy assumes the site is opened directly, not embedded in another site. If the host already sends a Content Security Policy, merge it with this one instead of serving competing policies.

After publishing, inspect the response headers with `curl -I https://www.anantindustry.in/` and on a product URL. In a browser, check that the map loads and send a test enquiry. The form keeps FormSubmit’s CAPTCHA enabled and adds a honeypot. Field-length limits help prevent accidental oversized entries; actual spam filtering and email delivery are handled by FormSubmit, not by the static site.
