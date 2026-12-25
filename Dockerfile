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

WORKDIR /app

COPY package.json pnpm-lock.yaml ./
RUN pnpm install --prod --frozen-lockfile

# Final image
FROM node:26-slim

ENV NODE_ENV=production

WORKDIR /app

COPY --from=deps /app/node_modules ./node_modules
COPY package.json index.ts app.ts env.ts ./
COPY lib ./lib
COPY middleware ./middleware
COPY models ./models
COPY routes ./routes
COPY --from=client /app/client/dist ./client/dist

USER node

EXPOSE 3000

CMD ["node", "index.ts"]
