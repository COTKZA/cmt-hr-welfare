# ---- build ----
FROM oven/bun:1.4.5 AS build
WORKDIR /app
COPY package.json bun.lock ./
RUN bun install --frozen-lockfile
COPY . .
RUN bun prisma generate && bun run build

# ---- package ที่ใช้ตอนรันเท่านั้น ----
FROM oven/bun:1.4.5 AS deps
WORKDIR /app
COPY package.json bun.lock ./
# ไม่เอา peer ที่ไม่บังคับ (prisma CLI, typescript) ซึ่งใช้ตอน build เท่านั้น
RUN bun install --frozen-lockfile --production --omit=peer

# ---- รันด้วย Bun ----
FROM oven/bun:1.4.5-slim
WORKDIR /app
ENV NODE_ENV=production NO_COLOR=1 PORT=3000 UPLOAD_DIR=/app/uploads
COPY --from=deps /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist
COPY package.json ./
# ลายเซ็นเก็บใน volume เจ้าของต้องเป็น bun เพราะไม่ได้รันด้วย root
RUN mkdir uploads && chown bun:bun uploads
USER bun
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s \
  CMD ["bun", "-e", "const r = await fetch(`http://127.0.0.1:${process.env.PORT}/health`); process.exit(r.ok ? 0 : 1)"]
CMD ["bun", "dist/main.js"]
