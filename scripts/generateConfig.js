// Writes dist/config.js (window.MapGeneratorConfig) from the container environment at
// start-up, so the same image can run in dev, stage and prod.
//
// 1. APP_ENV (dev | stage | prod) loads the committed env/.env.<APP_ENV> file, if set.
// 2. Any of RUNTIME_KEYS set in the environment overrides it.
// Keys that end up unset are left out, so the build-time values are used for them.
const fs = require("fs");
const path = require("path");

const RUNTIME_KEYS = [
    "API_URL",
    "GENERATE_API_URL",
    "DIGITRANSIT_URL",
    "DIGITRANSIT_APIKEY",
    "REACT_APP_LOGIN_PROVIDER_URI",
    "REACT_APP_CLIENT_ID",
    "REACT_APP_REDIRECT_URI",
    "NAMESPACE"
];

const parseEnvFile = (content) => {
    const result = {};
    content.split(/\r?\n/).forEach((rawLine) => {
        const line = rawLine.trim();
        if (!line || line.startsWith("#")) return;
        const eq = line.indexOf("=");
        if (eq === -1) return;
        const key = line.slice(0, eq).trim();
        let value = line.slice(eq + 1).trim();
        if (
            value.length >= 2 &&
            ((value.startsWith('"') && value.endsWith('"')) ||
                (value.startsWith("'") && value.endsWith("'")))
        ) {
            value = value.slice(1, -1);
        }
        result[key] = value;
    });
    return result;
};

const buildConfig = (env, envDir) => {
    let fileValues = {};
    if (env.APP_ENV) {
        if (!/^[a-z0-9_-]+$/i.test(env.APP_ENV)) {
            throw new Error(`Invalid APP_ENV: ${env.APP_ENV}`);
        }
        const file = path.join(envDir, `.env.${env.APP_ENV}`);
        if (!fs.existsSync(file)) {
            throw new Error(
                `APP_ENV=${env.APP_ENV} but ${file} does not exist`
            );
        }
        fileValues = parseEnvFile(fs.readFileSync(file, "utf8"));
    }

    const config = {};
    RUNTIME_KEYS.forEach((key) => {
        if (env[key] !== undefined) {
            config[key] = env[key];
        } else if (fileValues[key] !== undefined) {
            config[key] = fileValues[key];
        }
    });
    return config;
};

const renderConfig = (config) =>
    `window.MapGeneratorConfig = ${JSON.stringify(config).replace(
        /</g,
        "\\u003c"
    )};\n`;

if (require.main === module) {
    const root = path.join(__dirname, "..");
    const distDir = process.env.DIST_DIR || path.join(root, "dist");
    const envDir = process.env.ENV_DIR || path.join(root, "env");
    const config = buildConfig(process.env, envDir);
    const out = path.join(distDir, "config.js");
    fs.writeFileSync(out, renderConfig(config), "utf8");
    console.log(
        `Generated ${out} (APP_ENV=${process.env.APP_ENV ||
            "-"}, keys: ${Object.keys(config).join(", ") || "none"})`
    );
}

module.exports = {RUNTIME_KEYS, parseEnvFile, buildConfig, renderConfig};
