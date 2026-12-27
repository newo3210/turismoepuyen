import { build } from "esbuild";
import { copyFile, mkdir } from "node:fs/promises";

await mkdir("public/assets", { recursive: true });
await build({
  entryPoints: ["src/presentation/boot.ts"],
  bundle: true,
  outfile: "public/assets/portal-app.js",
  format: "iife",
  platform: "browser",
  target: ["es2020"],
});
await build({
  entryPoints: ["src/presentation/directory-rank.ts"],
  bundle: true,
  outfile: "public/assets/directory-rank.js",
  format: "iife",
  platform: "browser",
  target: ["es2020"],
});
await copyFile("public/assets/portal.css", "../mirror/assets/portal.css");
await copyFile("public/assets/listing.css", "../mirror/assets/listing.css");
await copyFile("public/assets/portal-app.js", "../mirror/assets/portal-app.js");
await copyFile("public/assets/portal-config.js", "../mirror/assets/portal-config.js");
await copyFile("public/assets/directory-rank.js", "../mirror/assets/directory-rank.js");
console.log("Built portal/public/assets/portal-app.js");
