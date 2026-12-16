FROM caddy:2-alpine

COPY Caddyfile /etc/caddy/Caddyfile
COPY caddy/sites/*.caddy /etc/caddy/sites/
COPY index.html robots.txt sitemap.xml /usr/share/caddy/
COPY products/ /usr/share/caddy/products/
COPY src/ /usr/share/caddy/src/