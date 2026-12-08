FROM node:24.22.3-bookworm-slim@sha256:873f586f3794f52281bd039bf02c048a0be08fde619338f9941bad1eb6b34530 AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --include=dev --ignore-scripts
COPY src ./src
COPY public ./public
COPY shared ./shared
COPY server ./server
COPY tests ./tests
COPY index.html tsconfig.json tsconfig.server.json vite.config.ts capacitor.config.ts ./
ARG PUBLIC_API_URL
ENV VITE_API_BASE_URL=$PUBLIC_API_URL
ENV VITE_RELEASE_CHANNEL=public
RUN npm run build
FROM caddy:2-alpine@sha256:003a97808e781aa9f7e75cc2f43d34d461099031faf5e20faefb9f61126836f0
COPY --from=build /app/dist /srv
COPY infra/hosting/Caddyfile /etc/caddy/Caddyfile
