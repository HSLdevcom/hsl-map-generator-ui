import {test} from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import vm from "node:vm";
import {createRequire} from "node:module";

const require = createRequire(import.meta.url);
const {
    RUNTIME_KEYS,
    parseEnvFile,
    buildConfig,
    renderConfig
} = require("../scripts/generateConfig.js");

const repoRoot = path.join(path.dirname(new URL(import.meta.url).pathname), "..");

const envDir = fs.mkdtempSync(path.join(os.tmpdir(), "generator-ui-env-"));
fs.writeFileSync(
    path.join(envDir, ".env.test"),
    [
        "# comment",
        "API_URL=https://example.test/routemap-api",
        'REACT_APP_REDIRECT_URI="https://example.test/kartta"',
        "DIGITRANSIT_APIKEY=",
        "PORT=3000"
    ].join("\n")
);

test("parseEnvFile handles comments, quotes and empty values", () => {
    const parsed = parseEnvFile(
        fs.readFileSync(path.join(envDir, ".env.test"), "utf8")
    );
    assert.equal(parsed.API_URL, "https://example.test/routemap-api");
    assert.equal(parsed.REACT_APP_REDIRECT_URI, "https://example.test/kartta");
    assert.equal(parsed.DIGITRANSIT_APIKEY, "");
});

test("without APP_ENV or overrides the config is empty", () => {
    assert.deepEqual(buildConfig({}, envDir), {});
});

test("APP_ENV loads the env file, environment overrides it", () => {
    const config = buildConfig(
        {
            APP_ENV: "test",
            REACT_APP_REDIRECT_URI: "https://override.test/kartta",
            DIGITRANSIT_APIKEY: "k"
        },
        envDir
    );
    assert.equal(config.API_URL, "https://example.test/routemap-api");
    assert.equal(config.REACT_APP_REDIRECT_URI, "https://override.test/kartta");
    assert.equal(config.DIGITRANSIT_APIKEY, "k");
    assert.equal(config.PORT, undefined);
});

test("unknown or unsafe APP_ENV fails", () => {
    assert.throws(() => buildConfig({APP_ENV: "missing"}, envDir));
    assert.throws(() => buildConfig({APP_ENV: "../etc"}, envDir));
});

test("committed env files load for every environment", () => {
    ["dev", "stage", "prod"].forEach((name) => {
        const config = buildConfig({APP_ENV: name}, repoRoot);
        assert.match(config.API_URL, /^https:\/\/.*kartat\.hsl\.fi\/routemap-api$/);
        assert.match(config.REACT_APP_REDIRECT_URI, /kartat\.hsl\.fi\/kartta$/);
    });
});

test("renderConfig produces a script assigning window.MapGeneratorConfig", () => {
    const out = renderConfig({API_URL: "</script>"});
    assert.match(out, /^window\.MapGeneratorConfig = /);
    assert.ok(!out.includes("</script>"));
    const sandbox = {window: {}};
    vm.runInNewContext(out, sandbox);
    assert.equal(sandbox.window.MapGeneratorConfig.API_URL, "</script>");
});

test("every runtime key is read by app/config.js", () => {
    const source = fs.readFileSync(path.join(repoRoot, "app/config.js"), "utf8");
    RUNTIME_KEYS.forEach((key) => {
        assert.ok(source.includes(`"${key}"`), `${key} missing from app/config.js`);
    });
});
