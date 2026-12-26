FROM node:26-slim AS base

RUN npm install -g pnpm@12.30.1

# Build the frontend in client folder
FROM base AS client

WORKDIR /app/client

COPY client/package.json client/pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile

COPY client/ ./
RUN pnpm build

# Server dependencies, without development packages
FROM base AS deps

WORKDIR /app/server

COPY server/package.json server/pnpm-lock.yaml ./
RUN pnpm install --prod --frozen-lockfile

# Final image
FROM node:26-slim

ENV NODE_ENV=production

WORKDIR /app/server

COPY --from=deps /app/server/node_modules ./node_modules
COPY server/package.json server/index.ts server/app.ts server/env.ts ./
COPY server/lib ./lib
COPY server/middleware ./middleware
COPY server/models ./models
COPY server/routes ./routes
COPY --from=client /app/client/dist /app/client/dist

USER node

EXPOSE 3000

CMD ["node", "index.ts"]
