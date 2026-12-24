# ---- build ด้วย Bun ----
FROM oven/bun:1.4.5 AS build
WORKDIR /app
COPY package.json bun.lock ./
RUN bun install --frozen-lockfile
COPY . .
# "/" = เรียก API ที่อยู่เดียวกับเว็บ แล้ว nginx ส่งต่อ /api ให้ server
# image เดียวจึงใช้ได้ทุกเครื่อง ไม่ต้อง build ใหม่เมื่อเปลี่ยนชื่อเว็บ
ARG VITE_API_URL=/
ENV VITE_API_URL=$VITE_API_URL
RUN bun run build

# ---- ส่งหน้าเว็บด้วย nginx ----
FROM nginx:1.30.9-alpine
COPY nginx/app.conf /etc/nginx/app.conf
COPY nginx/default.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80 443
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s \
  CMD wget -q -O /dev/null http://127.0.0.1/healthz || exit 1
