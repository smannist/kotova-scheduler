# Same Bun version as development
ARG BUN_VERSION=1.4.5

# 1. Build the client
FROM oven/bun:${BUN_VERSION} AS build
WORKDIR /app

COPY package.json bun.lock bunfig.toml ./
COPY patches ./patches
COPY client/package.json ./client/
COPY server/package.json ./server/
RUN bun install --frozen-lockfile

COPY client ./client
COPY server ./server
# --bun runs Vite on Bun, since the image has no Node
RUN cd client && bun --bun vite build

# 2. Run the server, which also serves the built client
FROM oven/bun:${BUN_VERSION}-slim
WORKDIR /app

# Copied files keep the host's permissions, so everything the 'bun' user reads is owned by it
COPY --chown=bun:bun package.json bun.lock ./
COPY --chown=bun:bun patches ./patches
COPY --chown=bun:bun client/package.json ./client/
COPY --chown=bun:bun server/package.json ./server/
RUN bun install --frozen-lockfile --production --filter server

COPY --chown=bun:bun server/src ./server/src
COPY --chown=bun:bun server/drizzle ./server/drizzle
COPY --from=build --chown=bun:bun /app/client/dist ./client/dist

# The demo database is created and seeded on start, so every new machine starts fresh
RUN mkdir -p /app/data && chown bun:bun /app/data
ENV NODE_ENV=production \
    PORT=8080 \
    DB_PATH=/app/data/demo.sqlite \
    CLIENT_DIST=/app/client/dist

USER bun
EXPOSE 8080
CMD ["bun", "server/src/index.ts"]
