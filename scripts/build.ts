// Builds the store packages into dist: Manifest V3 for Chrome and Edge, Manifest V2 for Firefox.
// Usage: bun scripts/build.ts
import { $ } from "bun";
import { cp, mkdir, rm } from "node:fs/promises";
import { join } from "node:path";

const root = join(import.meta.dir, "..");
const dist = join(root, "dist");
const packagedFiles = ["_locales", "assets", "src", "LICENSE"];

const manifest = await Bun.file(join(root, "manifest.json")).json();

// Firefox has no extension service workers and names the toolbar button differently in Manifest V2.
// Its content scripts can only reach the translation service with an explicit host permission.
const { action, ...shared } = manifest;
const firefoxManifest = {
    ...shared,
    manifest_version: 2,
    browser_action: action,
    permissions: [...manifest.permissions, "https://translate.googleapis.com/*"],
    background: {
        scripts: [manifest.background.service_worker],
        persistent: false,
    },
    browser_specific_settings: {
        gecko: {
            // Must stay the same, otherwise the store treats it as a different add-on
            id: "{7fbd2634-4dc5-4d5c-abde-e08072ed288d}",
            strict_min_version: "115.0",
        },
    },
};

const targets = { chromium: manifest, firefox: firefoxManifest };

await rm(dist, { recursive: true, force: true });

for (const [name, targetManifest] of Object.entries(targets)) {
    const directory = join(dist, name);
    await mkdir(directory, { recursive: true });
    for (const file of packagedFiles) {
        await cp(join(root, file), join(directory, file), { recursive: true });
    }
    await Bun.write(join(directory, "manifest.json"), JSON.stringify(targetManifest, null, 2) + "\n");

    const filename = `fluent-translator-${name}-${manifest.version}.zip`;
    await $`bunx web-ext build --source-dir ${directory} --artifacts-dir ${dist} --filename ${filename} --overwrite-dest`;
}

await $`bunx web-ext lint --source-dir ${join(dist, "firefox")}`;
