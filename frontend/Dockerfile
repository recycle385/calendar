FROM nginx:1.30-alpine

COPY nginx/default.conf.template /etc/nginx/templates/default.conf.template

ENV BACKEND_UPSTREAM=backend:3000 \
    NEXT_UPSTREAM=next:3000 \
    DOMAIN=localhost \
    TRAFFIC_DASHBOARD_PATH=configure-private-path/traffic \
    NGINX_ENVSUBST_FILTER=^(DOMAIN|BACKEND_UPSTREAM|NEXT_UPSTREAM|TRAFFIC_DASHBOARD_PATH)$

EXPOSE 80 443

HEALTHCHECK --interval=30s --timeout=3s --start-period=10s --retries=3 \
  CMD wget -qO- http://127.0.0.1/healthz >/dev/null || exit 1
