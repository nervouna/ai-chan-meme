import { readFile, writeFile } from "node:fs/promises";
import { build } from "esbuild";

const template = await readFile("assets/view.html", "utf8");
const entry = '<script type="module" src="../view/sticker.js"></script>';
if (!template.includes(entry)) throw new Error("Missing sticker view entry");

const bundle = await build({
  entryPoints: ["view/sticker.js"],
  bundle: true,
  write: false,
  minify: true,
  target: "es2022",
  loader: { ".md": "text" },
});
const licenseFiles = ["LICENSE", "node_modules/idb/LICENSE", "node_modules/fflate/LICENSE"];
const licenses = await Promise.all(licenseFiles.map((file) => readFile(file, "utf8")));
const script = `<script>${bundle.outputFiles[0].text}</script>`;
const licenseText = licenses.join("\n").replaceAll("&", "&amp;").replaceAll("<", "&lt;");
const notices = `<template id="licenses">${licenseText}</template>`;
await writeFile(
  "assets/sticker.html",
  template.replace(entry, () => notices + script),
);
