import { strFromU8, strToU8, unzipSync, zipSync } from "fflate";
import license from "../LICENSE-ART.md";

const format = "ai-chan-meme/1";
const licenseFile = "LICENSE-ART.md";
const indexFile = "stickers.json";

export function pngBytes(url) {
  const base64 = url.split(",")[1];
  if (Uint8Array.fromBase64) return Uint8Array.fromBase64(base64);
  const binary = atob(base64);
  return Uint8Array.from(binary, (char) => char.charCodeAt(0));
}

export function dataUrl(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}

export async function favorite(png, caption) {
  const image = new Image();
  image.src = png;
  await image.decode();
  const canvas = document.createElement("canvas");
  canvas.width = 600;
  canvas.height = 600;
  const ctx = canvas.getContext("2d");
  ctx.drawImage(image, 0, 0);
  const pixels = ctx.getImageData(0, 0, 600, 600);
  const hash = await crypto.subtle.digest("SHA-256", pixels.data);
  const art = btoa(String.fromCharCode(...new Uint8Array(hash)));
  return { id: `${art}:${caption}`, png, caption };
}

function fileName(index) {
  return `sticker-${String(index + 1).padStart(3, "0")}.png`;
}

export function pack(items) {
  if (!items.length) throw new Error("Empty selection");
  const files = {};
  const captions = [];
  for (const [index, item] of items.entries()) {
    files[fileName(index)] = pngBytes(item.png);
    captions.push(item.caption);
  }
  files[indexFile] = strToU8(JSON.stringify({ format, captions }));
  files[licenseFile] = strToU8(license);
  return new Blob([zipSync(files, { level: 0 })], { type: "application/zip" });
}

export async function unpack(file) {
  const names = new Set();
  let remaining = file.size;
  const files = unzipSync(new Uint8Array(await file.arrayBuffer()), {
    filter(entry) {
      const { name, compression, size, originalSize } = entry;
      if (name !== indexFile && name !== licenseFile && !/^sticker-\d+\.png$/.test(name)) {
        throw new Error("Unexpected entry");
      }
      remaining -= size;
      if (names.has(name) || compression !== 0 || size !== originalSize || remaining < 0) {
        throw new Error("Invalid collection");
      }
      names.add(name);
      return true;
    },
  });
  const index = JSON.parse(strFromU8(files[indexFile]));
  const { captions } = index;
  if (
    index.format !== format ||
    !Array.isArray(captions) ||
    !captions.length ||
    !files[licenseFile] ||
    captions.length + 2 !== names.size
  ) {
    throw new Error("Incomplete collection");
  }
  const items = [];
  for (const [i, caption] of captions.entries()) {
    const bytes = files[fileName(i)];
    const header = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    if (
      typeof caption !== "string" ||
      !caption.trim() ||
      caption.length > 40 ||
      header.getUint32(0) !== 0x89504e47 ||
      header.getUint32(4) !== 0x0d0a1a0a ||
      header.getUint32(16) !== 600 ||
      header.getUint32(20) !== 770
    ) {
      throw new Error("Invalid sticker");
    }
    const png = await dataUrl(new Blob([bytes], { type: "image/png" }));
    items.push(await favorite(png, caption));
  }
  return items;
}
