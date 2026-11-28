# syntax=docker/dockerfile:1
ARG NODE_VERSION=20
# --- Base : fichiers de dependances (cache Docker optimal) --
FROM node:${NODE_VERSION}-alpine AS base
WORKDIR /app
COPY package.json package-lock.json ./
COPY backend/package.json backend/package.json
COPY frontend/package.json frontend/package.json
# --- Test : lint + tests Jest (le build echoue si un test echoue) --
FROM base AS test
RUN npm ci --workspace backend --no-audit --no-fund
COPY backend backend
RUN npm run lint --workspace backend && npm run test --workspace backend
# --- Dependances de production uniquement --
FROM base AS prod-deps
RUN npm ci --omit=dev --workspace backend --no-audit --no-fund
# --- Image finale, legere, sans root --
FROM node:${NODE_VERSION}-alpine AS runtime
ENV NODE_ENV=production PORT=5000
WORKDIR /app
COPY --from=prod-deps /app/node_modules ./node_modules
COPY backend/package.json backend/package.json
COPY backend/src backend/src
RUN mkdir -p /app/data && chown -R node:node /app/data
USER node
EXPOSE 5000
HEALTHCHECK --interval=10s --timeout=3s --start-period=10s --retries=5 \
  CMD node -e "fetch('http://127.0.0.1:5000/api/health').then(r=>process.exit(r.ok?0:1))\
  .catch(()=>process.exit(1))"
CMD ["node", "backend/src/server.js"]