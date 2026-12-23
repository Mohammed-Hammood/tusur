# syntax=docker/dockerfile:1

ARG NODE_VERSION=20.19.0

################################################################################
# Use node image for base image for all stages.
FROM node:${NODE_VERSION}-alpine as base

# Set working directory for all build stages.
WORKDIR /usr/src/app
# Some networks have no IPv6 route: without this, downloads hang on the registry's IPv6 address.
ENV NODE_OPTIONS=--dns-result-order=ipv4first

################################################################################
# Create a stage for installing production dependecies.
FROM base as deps

# Download dependencies as a separate step to take advantage of Docker's caching.
COPY package.json yarn.lock ./
# We removed the cache mount here just to be safe, Railway handles layer caching anyway.
RUN yarn install --frozen-lockfile

################################################################################
# Create a stage for building the application.
FROM deps as build

# Download additional development dependencies before building. 
# REMOVED THE INVALID BIND MOUNTS HERE:
COPY package.json yarn.lock ./
RUN yarn install --frozen-lockfile

# Copy the rest of the source files into the image.
COPY . .

ARG NEXT_PUBLIC_BACKEND_API_URL
ENV NEXT_PUBLIC_BACKEND_API_URL=$NEXT_PUBLIC_BACKEND_API_URL
# The site's public address: pages made during the build (robots.txt, sitemaps, the home page) write it into their
# links, so it is needed here as well as when the site runs (otherwise they say http://localhost:3000).
ARG PUBLIC_SITE_URL
ENV PUBLIC_SITE_URL=$PUBLIC_SITE_URL



# Run the build script.
RUN yarn run build

################################################################################
# Create a new stage to run the application with minimal runtime dependencies
FROM base as final

# Use production node environment by default.
ENV NODE_ENV production

# Run the application as a non-root user.
USER node

# Copy package.json so that package manager commands can be used.
COPY package.json .

# Copy the production dependencies from the deps stage and also
# the built application from the build stage into the image.
COPY --from=deps /usr/src/app/node_modules ./node_modules
COPY --from=build /usr/src/app/.next ./.next
# Static files (icons, images, manifest, flags…) and the service worker next-pwa writes into public/files at build time:
# without them `next start` answers every /images, /icons and /files request with an HTML page.
COPY --from=build /usr/src/app/public ./public

# Expose the port that the application listens on.
EXPOSE 3000

# Run the application.
CMD yarn start