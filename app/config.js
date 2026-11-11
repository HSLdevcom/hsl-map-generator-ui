// Runtime configuration.
//
// Values come from window.MapGeneratorConfig (config.js, regenerated at container start by
// scripts/generateConfig.js) and fall back to the values baked in from .env at build time.
// One image can then serve dev, stage and prod.
const runtimeConfig =
    (typeof window !== "undefined" && window.MapGeneratorConfig) || {};

const pick = (key, buildValue) =>
    runtimeConfig[key] !== undefined && runtimeConfig[key] !== null
        ? runtimeConfig[key]
        : buildValue;

// process.env.* must stay literal so that dotenv-webpack can inline the build-time values.
const config = {
    API_URL: pick("API_URL", process.env.API_URL),
    GENERATE_API_URL: pick("GENERATE_API_URL", process.env.GENERATE_API_URL),
    DIGITRANSIT_URL: pick("DIGITRANSIT_URL", process.env.DIGITRANSIT_URL),
    DIGITRANSIT_APIKEY: pick(
        "DIGITRANSIT_APIKEY",
        process.env.DIGITRANSIT_APIKEY
    ),
    LOGIN_PROVIDER_URI: pick(
        "REACT_APP_LOGIN_PROVIDER_URI",
        process.env.REACT_APP_LOGIN_PROVIDER_URI
    ),
    CLIENT_ID: pick("REACT_APP_CLIENT_ID", process.env.REACT_APP_CLIENT_ID),
    REDIRECT_URI: pick(
        "REACT_APP_REDIRECT_URI",
        process.env.REACT_APP_REDIRECT_URI
    ),
    NAMESPACE: pick("NAMESPACE", process.env.NAMESPACE)
};

export default config;
