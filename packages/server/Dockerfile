FROM node:22-bookworm-slim AS base
RUN apt-get update && apt-get upgrade -y && rm -rf /var/lib/apt/lists/* \
    && npm install -g pnpm@12.30.1

FROM base AS builder
WORKDIR /app
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml turbo.json tsconfig.json biome.json .npmrc ./
COPY packages/ ./packages/
RUN pnpm install --frozen-lockfile \
    && pnpm --filter @reaatech/llm-cache-server... build

FROM base AS production
WORKDIR /app
ENV NODE_ENV=production
COPY --from=builder /app/package.json /app/pnpm-lock.yaml /app/pnpm-workspace.yaml /app/.npmrc ./
COPY --from=builder /app/packages ./packages
RUN pnpm install --prod --frozen-lockfile \
    && npm uninstall -g pnpm \
    && rm -rf /root/.local/share/pnpm /usr/local/lib/node_modules/npm /usr/local/lib/node_modules/corepack \
    && rm -f /usr/local/bin/npm /usr/local/bin/npx /usr/local/bin/corepack \
    && addgroup --gid 1001 nodejs \
    && adduser --uid 1001 --gid 1001 --disabled-password --gecos "" nodejs \
    && chown -R nodejs:nodejs /app
USER 1001
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD node -e "require('http').get('http://127.0.0.1:3000/health', (r) => process.exit(r.statusCode === 200 ? 0 : 1)).on('error', () => process.exit(1))"
ENTRYPOINT ["node", "packages/server/dist/cli.js"]
