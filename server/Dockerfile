# ---- Build ----
FROM oven/bun:1.4.5 AS build
WORKDIR /app
COPY package.json bun.lock ./
RUN bun install --frozen-lockfile
COPY . .
RUN bun prisma generate && bun run build

# ---- Production dependencies ----
FROM oven/bun:1.4.5 AS deps
WORKDIR /app
COPY package.json bun.lock ./
# Skip optional peers (Prisma CLI, TypeScript), which only the build needs.
RUN bun install --frozen-lockfile --production --omit=peer

# ---- Runtime ----
FROM oven/bun:1.4.5-slim
WORKDIR /app
ENV NODE_ENV=production NO_COLOR=1 PORT=3000 UPLOAD_DIR=/app/uploads
COPY --from=deps /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist
COPY package.json ./
# The uploads volume inherits this ownership; the app does not run as root.
RUN mkdir uploads && chown bun:bun uploads
USER bun
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s \
  CMD ["bun", "-e", "const r = await fetch(`http://127.0.0.1:${process.env.PORT}/health`); process.exit(r.ok ? 0 : 1)"]
CMD ["bun", "dist/main.js"]
