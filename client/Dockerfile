# ---- Build ----
FROM oven/bun:1.4.5 AS build
WORKDIR /app
COPY package.json bun.lock ./
RUN bun install --frozen-lockfile
COPY . .
# Same-origin API calls, proxied by nginx, so one image works on any domain.
ARG VITE_API_URL=/
ENV VITE_API_URL=$VITE_API_URL
RUN bun run build

# ---- Runtime ----
FROM nginx:1.30.9-alpine
# The image fills in PORT at startup; the filter leaves nginx variables such as $host alone.
ENV PORT=80 NGINX_ENVSUBST_FILTER=^PORT$
COPY nginx/default.conf.template /etc/nginx/templates/
COPY --from=build /app/dist /usr/share/nginx/html
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s \
  CMD wget -q -O /dev/null http://127.0.0.1:$PORT/healthz || exit 1
