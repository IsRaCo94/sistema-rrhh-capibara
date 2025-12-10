FROM node:20-alpine AS base
RUN apk add --no-cache libc6-compat
WORKDIR /home/node/app

RUN mkdir -p node_modules && \
    chown -R node:node /home/node/app

COPY --chown=node:node package*.json ./

USER node
RUN npm set registry https://registry.agcs.agetic.gob.bo/ && \
    npm set strict-ssl false
ENV NEXT_TELEMETRY_DISABLED 1

RUN npm ci --progress=false --no-audit --legacy-peer-deps

FROM base AS build
COPY --chown=node:node . .
RUN npm run build

FROM node:20-alpine AS release
RUN apk add --no-cache libc6-compat
WORKDIR /home/node/app

RUN mkdir -p node_modules && \
    chown -R node:node /home/node/app

COPY --chown=node:node ./public ./public
COPY --chown=node:node ./package.json ./package.json

COPY --chown=node:node ./next.config.js ./next.config.js
COPY --chown=node:node ./next-env.d.ts ./next-env.d.ts

COPY --from=build --chown=node:node /home/node/app/.next/standalone ./
COPY --from=build --chown=node:node /home/node/app/.next/static ./.next/static
RUN npm i sharp@0.33.2 --force --legacy-peer-deps


USER node
ARG CI_COMMIT_SHORT_SHA
ARG CI_COMMIT_MESSAGE
ARG CI_COMMIT_REF_NAME
ENV CI_COMMIT_SHORT_SHA=${CI_COMMIT_SHORT_SHA} \
    CI_COMMIT_MESSAGE=${CI_COMMIT_MESSAGE} \
    CI_COMMIT_REF_NAME=${CI_COMMIT_REF_NAME}

FROM release AS testing-wara
USER node
CMD  ["sh", "-c",  "node server.js"]
EXPOSE 3000

FROM release AS development-wara
USER node
CMD  ["sh", "-c",  "node server.js"]
EXPOSE 3000