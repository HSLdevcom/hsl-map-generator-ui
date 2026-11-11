# HSL Map Generator UI

## Install

Clone the repo via git

```bash
git clone https://github.com/HSLdevcom/hsl-map-generator-ui
```

Install dependencies (requires Node.js 24)

```bash
cd hsl-map-generator-ui && npm install
```

## Run

### Pre-step: Create Digitransit apikey

Create .env file and place your Digitransit apikey there. If you still don't have your own, generate one on <https://portal-dev.digitransit.fi> or <https://portal.digitransit.fi> (dev / prod). Without apikey the map won't work and generation will fail.

### Start in development mode

```bash
npm start
```

Runs at <http://localhost:3000/>

### Build and run in production mode without Docker

```bash
npm run build
npm run serve
```

Runs at <http://localhost:3000/>

### Lint, test and build (what CI runs)

```bash
npm run check-and-build
```

### Build and run in Docker container

```bash
docker build --target production -t hsl-map-generator-ui .
docker run -d -p 3000:3000 -e APP_ENV=dev -e DIGITRANSIT_APIKEY=<key> hsl-map-generator-ui
```

The same image runs in every environment. At start-up `scripts/generateConfig.js` writes
`dist/config.js` (`window.MapGeneratorConfig`), which the app reads before the values baked in at
build time (`.env.prod`):

- `APP_ENV` (`dev`, `stage` or `prod`) loads the committed `.env.<APP_ENV>` file.
- These variables override it: `API_URL`, `GENERATE_API_URL`, `DIGITRANSIT_URL`, `DIGITRANSIT_APIKEY`,
  `REACT_APP_LOGIN_PROVIDER_URI`, `REACT_APP_CLIENT_ID`, `REACT_APP_REDIRECT_URI` and `NAMESPACE`.

Uses REST APIs from [hsl-map-generator-server](https://github.com/HSLdevcom/hsl-map-generator-server) (kartat.hsl.fi).

### Run cypress tests

npm skips the Cypress install script unless `allowScripts` in `package.json` allows it, so
download the binary once with `npx cypress install` if it is missing. Then run

```bash
npx cypress run
```

If you want to use the cypress ui for running tests use

```bash
npx cypress open
```

## Releases

```bash
npm version <x.y.z>
git push --follow-tags
```

The shared CI/CD workflow publishes `hsldevcom/hsl-map-generator-ui:edge` from `main` and
`X.Y.Z`, `X.Y` and `X` from `v*` tags.

## License

AGPL-3.0-only © [HSL](https://github.com/HSLdevcom)
