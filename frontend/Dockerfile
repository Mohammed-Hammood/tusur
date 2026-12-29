# syntax=docker/dockerfile:1
ARG NODE_VERSION=22.18.0

FROM node:${NODE_VERSION}-alpine AS base
WORKDIR /usr/src/app

# All dependencies (the build needs the dev ones).
FROM base AS deps
COPY package.json yarn.lock ./
RUN yarn install --frozen-lockfile

# Only what `next start` needs.
FROM base AS prod-deps
COPY package.json yarn.lock ./
RUN yarn install --frozen-lockfile --production && yarn cache clean

FROM deps AS build
COPY . .
# Baked into the browser bundle: the API address as the browser sees it.
ARG NEXT_PUBLIC_BACKEND_API_URL
ENV NEXT_PUBLIC_BACKEND_API_URL=$NEXT_PUBLIC_BACKEND_API_URL
RUN yarn run build

FROM base AS final
ENV NODE_ENV=production
USER node
COPY --chown=node package.json next.config.js ./
COPY --from=prod-deps /usr/src/app/node_modules ./node_modules
COPY --from=build --chown=node /usr/src/app/.next ./.next
COPY --from=build /usr/src/app/public ./public
EXPOSE 3000
CMD ["yarn", "start"]
