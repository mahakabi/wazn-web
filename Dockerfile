# Wazn website (Next.js). Talks to the API over the private docker network.
FROM node:24-bookworm-slim AS build
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1

COPY package.json package-lock.json ./
RUN npm ci

COPY . .
# Baked into the build: the media rewrite target and the demo code shown on the sign-in page.
ARG API_URL=http://api:3000
ARG NEXT_PUBLIC_DEMO_OTP_CODE=
ENV API_URL=$API_URL \
  NEXT_PUBLIC_DEMO_OTP_CODE=$NEXT_PUBLIC_DEMO_OTP_CODE
RUN npm run build && npm prune --omit=dev

FROM node:24-bookworm-slim
WORKDIR /app
ENV NODE_ENV=production \
  NEXT_TELEMETRY_DISABLED=1
COPY --from=build /app/package.json ./
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/.next ./.next
COPY --from=build /app/public ./public
COPY --from=build /app/next.config.ts ./
EXPOSE 4000
CMD ["node_modules/.bin/next", "start", "--port", "4000", "--hostname", "0.0.0.0"]
