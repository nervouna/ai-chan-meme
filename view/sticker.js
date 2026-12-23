import { dataUrl, favorite, pngBytes } from "./archive.js";
import { setupCollection } from "./collection.js";
import { addFavorites } from "./store.js";

// MCP Apps view (SEP-1865) without the SDK: JSON-RPC over postMessage with the host.
const FONT =
  '"PingFang SC", "Hiragino Sans GB", "Noto Sans CJK SC", "Noto Sans SC", "Microsoft YaHei", sans-serif';
const WIDTH = 600;
const BAND = 170;
const PAD_X = 30;
const PAD_Y = 15;
const card = document.querySelector("main");
const picture = document.getElementById("sticker");
const fallback = document.getElementById("fallback");
const plain = document.getElementById("plain");
const toggle = document.getElementById("toggle");
const editor = document.getElementById("editor");
const caption = document.getElementById("caption");
const count = document.getElementById("count");
const reset = document.getElementById("reset");
const save = document.getElementById("save");
const copy = document.getElementById("copy");
const heart = document.getElementById("favorite");
const feedback = document.getElementById("status");
const pending = new Map();
let nextId = 0;
let hostDownloads = false;
let original = "";
let artwork;
let composing = false;
let revision = 0;
let png = "";
let exporting = false;

function request(method, params) {
  return new Promise((resolve) => {
    const id = ++nextId;
    const timer = setTimeout(() => {
      pending.delete(id);
      resolve(null);
    }, 30000);
    pending.set(id, (result) => {
      clearTimeout(timer);
      pending.delete(id);
      resolve(result);
    });
    window.parent.postMessage({ jsonrpc: "2.0", id, method, params }, "*");
  });
}

function notify(method, params) {
  window.parent.postMessage({ jsonrpc: "2.0", method, params }, "*");
}

// Report only once something has a size: a 0x0 report collapses the iframe, and a hidden
// cross-origin frame gets its rendering throttled, so the image would never paint.
function reportSize() {
  const r = document.body.getBoundingClientRect();
  if (!r.width || !r.height) return;
  notify("ui/notifications/size-changed", {
    width: Math.ceil(r.width),
    height: Math.ceil(r.height),
  });
}

const graphemes = Intl.Segmenter && new Intl.Segmenter("zh", { granularity: "grapheme" });

function wrap(ctx, text, maxWidth) {
  const lines = [];
  for (const paragraph of text.split("\n")) {
    let line = "";
    const characters = graphemes
      ? Array.from(graphemes.segment(paragraph), (item) => item.segment)
      : Array.from(paragraph);
    for (const ch of characters) {
      if (line && ctx.measureText(line + ch).width > maxWidth) {
        lines.push(line);
        line = ch;
      } else {
        line += ch;
      }
    }
    lines.push(line);
  }
  return lines;
}

function layout(ctx, text, maxWidth, maxHeight) {
  for (let size = 60; size >= 24; size -= 2) {
    ctx.font = `600 ${size}px ${FONT}`;
    const lines = wrap(ctx, text, maxWidth);
    const lineHeight = Math.round(size * 1.3);
    if (lines.length * lineHeight <= maxHeight) return { lines, lineHeight };
  }
  return null;
}

// Draw the sticker with its caption band, the same layout as the meme skill's local renderer.
function compose(img, caption) {
  const imgHeight = Math.round((img.naturalHeight * WIDTH) / img.naturalWidth);
  const band = caption ? BAND : 0;
  const boxHeight = band - 2 * PAD_Y;
  const canvas = document.createElement("canvas");
  canvas.width = WIDTH;
  canvas.height = imgHeight + band;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(img, 0, 0, WIDTH, imgHeight);
  if (caption) {
    const fit = layout(ctx, caption, WIDTH - 2 * PAD_X, boxHeight);
    if (!fit) return null;
    const top = imgHeight + PAD_Y + (boxHeight - fit.lines.length * fit.lineHeight) / 2;
    ctx.fillStyle = "#000";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    fit.lines.forEach((line, i) => {
      ctx.fillText(line, WIDTH / 2, top + fit.lineHeight * (i + 0.5));
    });
  }
  return canvas.toDataURL("image/png");
}

function message(text, error = false) {
  feedback.classList.toggle("error", error);
  feedback.textContent = text;
}

function updateActions() {
  const unavailable = !png || composing || exporting;
  save.disabled = unavailable;
  copy.disabled = unavailable;
  heart.disabled = unavailable;
  reset.disabled = composing || caption.value === original;
}

function invalidate() {
  revision++;
  png = "";
  message("");
  updateActions();
}

function showFallback(text, reason, invalid = false) {
  plain.textContent = text;
  plain.hidden = !text;
  picture.hidden = true;
  fallback.hidden = false;
  caption.setAttribute("aria-invalid", String(invalid));
  message(reason, true);
  reportSize();
}

function clean(text) {
  return text
    .replace(/\\n/g, "\n")
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .join("\n");
}

async function render() {
  invalidate();
  const current = revision;
  const value = caption.value;
  count.textContent = `${value.length} / 40`;
  caption.setAttribute("aria-invalid", "false");
  if (composing) return;
  if (value.length > 40) {
    showFallback("", "超过 40 字，请缩短配字。", true);
    return;
  }
  const text = clean(value);
  if (!text && !editor.hidden) {
    showFallback("", "请填写配字，或点「还原」。", true);
    return;
  }
  try {
    const url = compose(artwork, text);
    if (!url) {
      showFallback(text, "行数过多，请减少换行。", true);
      return;
    }
    picture.src = url;
    picture.alt = text;
    await picture.decode();
    if (current !== revision) return;
    picture.hidden = false;
    fallback.hidden = true;
    png = url;
    updateActions();
    reportSize();
  } catch {
    if (current === revision) showFallback(text, "当前环境无法合成 PNG，已分开显示图片和配字。");
  }
}

function setEditing(open) {
  editor.hidden = !open;
  toggle.setAttribute("aria-expanded", String(open));
  toggle.title = open ? "取消编辑，恢复原图" : "改配字、收藏、复制或保存图片";
  toggle.setAttribute("aria-label", toggle.title);
  composing = false;
  caption.value = original;
}

function toggleEditor(event) {
  setEditing(editor.hidden);
  render();
  if (editor.hidden) toggle.focus({ preventScroll: true });
  else if (event.detail === 0) caption.focus();
}

toggle.onclick = toggleEditor;
picture.onclick = (event) => {
  if (editor.hidden) toggleEditor(event);
};
caption.addEventListener("compositionstart", () => {
  composing = true;
  invalidate();
});
caption.addEventListener("compositionend", () => {
  composing = false;
  render();
});
caption.oninput = (event) => {
  if (event.isComposing) {
    invalidate();
    return;
  }
  render();
};
reset.onclick = () => {
  caption.value = original;
  render();
  caption.focus();
};
document.addEventListener("keydown", (event) => {
  if (
    event.key === "Escape" &&
    !card.hidden &&
    !editor.hidden &&
    !composing &&
    !event.isComposing
  ) {
    event.preventDefault();
    toggleEditor(event);
  }
});

const FILENAME = "ai-chan-meme.png";
const MANUAL = "可长按或右键上方图片手动保存。";

async function download(file, mimeType, content) {
  if (hostDownloads) {
    const url = typeof content === "string" ? content : await dataUrl(content);
    const resource = {
      uri: `file:///${file}`,
      mimeType,
      blob: url.split(",")[1],
    };
    const result = await request("ui/download-file", {
      contents: [{ type: "resource", resource }],
    });
    if (!result || result.isError) throw new Error("Download unavailable");
    return true;
  }
  const link = document.createElement("a");
  if (!("download" in link)) throw new Error("Download unavailable");
  link.download = file;
  if (typeof content === "string") {
    link.href = content;
  } else {
    const url = URL.createObjectURL(content);
    link.href = url;
    setTimeout(() => URL.revokeObjectURL(url), 60000);
  }
  link.click();
  return false;
}

async function savePng(url) {
  const accepted = await download(FILENAME, "image/png", url);
  return accepted ? "已将图片交给客户端保存。" : `若未开始下载，${MANUAL}`;
}

async function copyPng(url) {
  if (!navigator.clipboard?.write || !window.ClipboardItem)
    throw new Error("Clipboard unavailable");
  const blob = new Blob([pngBytes(url)], { type: "image/png" });
  await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]);
  return "图片已复制。";
}

async function usePreview(action, failure) {
  if (!png || composing || exporting) return;
  const current = revision;
  exporting = true;
  updateActions();
  message("");
  try {
    const result = await action(png);
    if (current === revision) message(result);
  } catch {
    if (current === revision) message(failure, true);
  } finally {
    exporting = false;
    updateActions();
  }
}

copy.onclick = () => usePreview(copyPng, `未能复制。${MANUAL}`);
save.onclick = () => usePreview(savePng, `未能保存或已取消。${MANUAL}`);
heart.onclick = () =>
  usePreview(async (url) => {
    const item = await favorite(url, picture.alt);
    const { added, temporary } = await addFavorites([item]);
    if (temporary) return "仅暂存在当前视图。请从「我的收藏」导出备份。";
    return added ? "已收藏到本机。建议导出 ZIP 备份。" : "这张已经收藏过了。";
  }, "未能收藏，请检查存储空间或先保存 PNG。");

const collection = setupCollection({ download, copyPng, savePng });

function sourceOf(result) {
  const sc = result.structuredContent ?? {};
  if (sc.image) return sc.image;
  if (sc.data) return `data:${sc.mimeType ?? "image/png"};base64,${sc.data}`;
  const block = (result.content ?? []).find((c) => c.type === "image");
  return block ? `data:${block.mimeType ?? "image/png"};base64,${block.data}` : null;
}

function show(result) {
  const src = sourceOf(result);
  if (!src) return;
  collection.close();
  invalidate();
  card.hidden = true;
  toggle.hidden = false;
  original = clean(String(result.structuredContent?.caption ?? ""));
  setEditing(false);
  const source = new Image();
  artwork = source;
  source.alt = "表情包";
  source.crossOrigin = "anonymous";
  source.onload = () => {
    if (artwork !== source) return;
    fallback.replaceChildren(source, plain);
    card.hidden = false;
    render();
  };
  source.onerror = () => {
    if (artwork !== source) return;
    const image = new Image();
    image.alt = "表情包";
    image.onload = reportSize;
    image.src = src;
    fallback.replaceChildren(image, plain);
    toggle.hidden = true;
    card.hidden = false;
    showFallback(original, "");
  };
  source.src = src;
}

window.addEventListener("message", (event) => {
  if (event.source !== window.parent) return;
  const msg = event.data;
  if (msg?.jsonrpc !== "2.0") return;
  if (msg.method === undefined) {
    pending.get(msg.id)?.(msg.error ? null : msg.result);
  } else if (msg.method === "ui/notifications/tool-result") {
    show(msg.params ?? {});
  } else if (msg.id !== undefined) {
    // Host requests such as ping or ui/resource-teardown need only an empty result.
    window.parent.postMessage({ jsonrpc: "2.0", id: msg.id, result: {} }, "*");
  }
});

new ResizeObserver(reportSize).observe(document.body);
request("ui/initialize", {
  appInfo: { name: "ai-chan-meme", version: "0.7.0" },
  appCapabilities: {},
  protocolVersion: "2026-01-26",
}).then((result) => {
  if (!result) return;
  hostDownloads = Boolean(result.hostCapabilities?.downloadFile);
  notify("ui/notifications/initialized", {});
});
