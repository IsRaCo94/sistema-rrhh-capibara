FROM node:20-alpine AS base
WORKDIR /home/node/app

RUN npm set registry https://registry.agcs.agetic.gob.bo/ && \
    npm config set fund false

FROM base AS deps
COPY package*.json ./
RUN npm ci --prefer-offline --progress=false --no-audit

FROM deps AS build
COPY --chown=node:node src/common/params/index.ts.sample src/common/params/index.ts
COPY . .
RUN npm run build

FROM deps AS prod-deps
ENV NODE_ENV=production
RUN npm prune --omit=dev

FROM node:20-alpine AS release
WORKDIR /home/node/app
RUN chown -R node:node /home/node/app

COPY --from=prod-deps --chown=node:node /home/node/app/node_modules ./node_modules
COPY --from=build --chown=node:node /home/node/app/dist ./dist

ARG CI_COMMIT_SHORT_SHA
ARG CI_COMMIT_MESSAGE
ARG CI_COMMIT_REF_NAME
ENV CI_COMMIT_SHORT_SHA=${CI_COMMIT_SHORT_SHA} \
    CI_COMMIT_MESSAGE=${CI_COMMIT_MESSAGE} \
    CI_COMMIT_REF_NAME=${CI_COMMIT_REF_NAME}

FROM release AS app
USER node
CMD ["node", "dist/src/main"]
EXPOSE 3000
