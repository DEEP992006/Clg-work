# syntax=docker/dockerfile:1
FROM node:20-alpine AS base
RUN corepack enable && corepack prepare pnpm@10.34.10 --activate
WORKDIR /app

# Install workspace deps (lockfile-driven, cached)
FROM base AS deps
COPY package.json pnpm-workspace.yaml pnpm-lock.yaml turbo.json ./
COPY apps/express/package.json apps/express/
COPY packages/shared/package.json packages/shared/
RUN pnpm install --frozen-lockfile --filter @placepath/express...

# Build shared + api
FROM deps AS build
COPY tsconfig.base.json ./
COPY packages/shared packages/shared
COPY apps/express apps/express
RUN pnpm --filter @placepath/shared build && pnpm --filter @placepath/express build
RUN pnpm --filter @placepath/express deploy --prod /prod

# Runtime
FROM node:20-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
COPY --from=build /prod/node_modules ./node_modules
COPY --from=build /app/apps/express/dist ./dist
COPY --from=build /app/apps/express/package.json ./package.json
EXPOSE 8080
CMD ["node", "dist/server.js"]
