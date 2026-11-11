FROM hsldevcom/infodevops-docker-base-images:1.1.0-24-node AS builder

ENV WORK=/opt/mapgenerator
# The Cypress binary is only needed for the e2e tests, not for the build.
ENV CYPRESS_INSTALL_BINARY=0

WORKDIR ${WORK}

# Install app dependencies
COPY package.json package-lock.json ${WORK}/
RUN npm ci

# Bundle app source
COPY . ${WORK}

# Build-time defaults. The runtime config (scripts/generateConfig.js) overrides them per environment.
ARG BUILD_ENV=prod
COPY .env.${BUILD_ENV} ${WORK}/.env

RUN npm run build


# The actual image comes here
FROM hsldevcom/infodevops-docker-base-images:1.1.0-24-node AS production

ENV WORK=/opt/mapgenerator

RUN npm install -g serve@^14.2.0 && npm cache clean --force

RUN mkdir -p ${WORK} && chown node:node ${WORK}
WORKDIR ${WORK}
USER node

COPY --chown=node:node --from=builder ${WORK}/dist dist/
COPY --chown=node:node scripts/generateConfig.js scripts/
COPY --chown=node:node .env.dev .env.stage .env.prod env/

EXPOSE 3000

# APP_ENV=dev|stage|prod picks env/.env.<APP_ENV>; the variables listed in
# scripts/generateConfig.js (API_URL, REACT_APP_CLIENT_ID, DIGITRANSIT_APIKEY, ...) override it.
CMD ["tini", "--", "sh", "-c", "node scripts/generateConfig.js && exec serve -l 3000 dist"]
