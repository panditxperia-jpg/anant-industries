FROM caddy:2-alpine

COPY Caddyfile /etc/caddy/Caddyfile
COPY caddy/sites/*.caddy /etc/caddy/sites/
COPY index.html robots.txt sitemap.xml /srv/anant-industries/
COPY products/ /srv/anant-industries/products/
COPY src/ /srv/anant-industries/src/
