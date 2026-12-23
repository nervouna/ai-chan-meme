import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { after, before, test } from "node:test";
import { strFromU8, unzipSync, zipSync } from "fflate";
import { chromium } from "playwright-core";

const view = await readFile("assets/sticker.html", "utf8");
const art = await readFile("assets/s/gpt-innocent.jpg");
const typing = await readFile("assets/s/gpt-typing.jpg");
const source = "https://art.test/i/synthetic/gpt-innocent.jpg";
let browser;

before(async () => {
  browser = await chromium.launch({ executablePath: process.env.CHROMIUM_EXECUTABLE_PATH });
});

after(async () => {
  await browser?.close();
});

async function fixture(t, options = {}, existingContext) {
  const context = existingContext ?? (await browser.newContext({ offline: true, hasTouch: true }));
  if (!existingContext) t.after(() => context.close());
  const page = await context.newPage();
  page.setDefaultTimeout(5000);
  const requests = [];
  await page.route("**/*", (route) => {
    const url = route.request().url();
    requests.push(url);
    if (url === source) {
      const headers = {
        "Access-Control-Allow-Origin": options.noCors ? "https://other.test" : "*",
      };
      return route.fulfill({
        contentType: "image/jpeg",
        body: options.typing ? typing : art,
        headers,
      });
    }
    if (url === "https://view.test/") {
      return route.fulfill({ contentType: "text/html", body: view });
    }
    if (url.startsWith("https://host.test/")) {
      return route.fulfill({ contentType: "text/html", body: "<!doctype html><body></body>" });
    }
    return route.abort();
  });
  await page.goto(`https://host.test/${options.chat ?? ""}`);
  await page.evaluate(
    ({ source, options }) => {
      const frame = document.createElement("iframe");
      frame.width = options.width ?? 300;
      frame.height = 400;
      frame.allow = options.denyCopy ? "clipboard-write 'none'" : "clipboard-write";
      frame.sandbox =
        options.download === "browser"
          ? "allow-scripts allow-same-origin allow-downloads"
          : "allow-scripts allow-same-origin";
      if (options.opaque) frame.sandbox = "allow-scripts";
      window.exports = [];
      window.sizes = [];
      function post(payload) {
        frame.contentWindow.postMessage({ jsonrpc: "2.0", ...payload }, "*");
      }
      window.show = (caption) =>
        post({
          method: "ui/notifications/tool-result",
          params: { structuredContent: { image: source, caption } },
        });
      window.onmessage = ({ data: msg }) => {
        if (msg.method === "ui/initialize") {
          const hostCapabilities = options.host ? { downloadFile: {} } : {};
          post({ id: msg.id, result: { hostCapabilities } });
        } else if (msg.method === "ui/notifications/initialized") {
          window.show("没动呀");
        } else if (msg.method === "ui/notifications/size-changed") {
          window.sizes.push(msg.params);
          frame.height = msg.params.height;
        } else if (msg.method === "ui/download-file") {
          window.exports.push(msg.params.contents);
          if (options.host === "deferred") {
            window.finishSave = () => post({ id: msg.id, result: {} });
            return;
          }
          if (options.host === "retry")
            post({ id: msg.id, result: { isError: window.exports.length === 1 } });
          else if (options.host === "rpcError") post({ id: msg.id, error: { code: -32601 } });
          else post({ id: msg.id, result: { isError: options.host === "denied" } });
        }
      };
      frame.src = "https://view.test/";
      document.body.append(frame);
    },
    { source, options },
  );
  const frame = page.frameLocator("iframe");
  await frame.locator("main").waitFor({ state: "visible" });
  const picture = frame.locator("#sticker");
  const input = frame.locator("#caption");
  const save = frame.locator("#save");
  const copy = frame.locator("#copy");
  const status = frame.locator("#status");
  return { page, frame, picture, input, copy, save, status, requests };
}

async function preview(frame) {
  await frame.locator("#save:enabled").waitFor({ state: "attached" });
  return frame.locator("#sticker").evaluate((img) => img.src);
}

test("the browser bundle carries the project and dependency notices", async (t) => {
  const { frame } = await fixture(t);
  const notices = await frame.locator("#licenses").evaluate((el) => el.content.textContent);
  for (const file of ["LICENSE", "node_modules/idb/LICENSE", "node_modules/fflate/LICENSE"]) {
    const license = await readFile(file, "utf8");
    assert.ok(notices.includes(license), file);
  }
});

test("keyboard editing, real and literal line breaks, reset, cancel and replacement", async (t) => {
  const { page, frame, input, picture, requests } = await fixture(t, { width: 219 });
  const initial = await preview(frame);
  assert.equal(await input.isVisible(), false);
  const toggle = frame.locator("#toggle");
  await toggle.press("Enter");
  assert.equal(await input.inputValue(), "没动呀");
  assert.ok(await input.evaluate((el) => el === document.activeElement));
  await input.fill("  嘿嘿\\n  第二行！  ");
  const edited = await preview(frame);
  assert.equal(await picture.getAttribute("alt"), "嘿嘿\n第二行！");
  assert.ok(edited !== initial);
  await input.fill("嘿嘿\n\n第二行！");
  assert.ok((await preview(frame)) === edited);
  await frame.locator("#reset").click();
  assert.ok((await preview(frame)) === initial);
  await input.fill("换个试试");
  await input.press("Escape");
  assert.equal(await input.isVisible(), false);
  assert.ok((await preview(frame)) === initial);
  assert.ok(await toggle.evaluate((el) => el === document.activeElement));
  assert.equal(requests.filter((url) => url === source).length, 1);
  assert.ok(await page.evaluate(() => window.sizes.every((s) => s.width <= 219 && s.height > 0)));
  await picture.tap();
  await input.fill("未保存");
  await page.evaluate(() => window.show("新消息"));
  await frame.locator('#sticker[alt="新消息"]').waitFor();
  await toggle.click();
  assert.equal(await input.inputValue(), "新消息");
});

test("IME, rapid changes and invalid drafts cannot export stale pixels", async (t) => {
  const { frame, picture, input, save, copy, status } = await fixture(t);
  await picture.click();
  await preview(frame);
  await input.dispatchEvent("compositionstart");
  await input.fill("nihao");
  await input.press("Escape");
  assert.ok(await input.isVisible());
  assert.ok(await save.isDisabled());
  assert.ok(await copy.isDisabled());
  await input.fill("你好");
  await input.dispatchEvent("compositionend");
  await preview(frame);
  assert.equal(await picture.getAttribute("alt"), "你好");
  for (const text of ["  ", "甲\n乙\n丙\n丁\n戊", "字".repeat(41)]) {
    await input.fill(text);
    assert.ok(await save.isDisabled());
    assert.ok(await copy.isDisabled());
    assert.equal(await input.getAttribute("aria-invalid"), "true");
    assert.ok(await status.textContent());
  }
  await input.fill("字".repeat(40));
  await preview(frame);
  assert.ok(
    await input.evaluate((el) => {
      for (const value of ["一", "二", "三🚀"]) {
        el.value = value;
        el.dispatchEvent(new Event("input"));
      }
      return document.getElementById("save").disabled;
    }),
  );
  await preview(frame);
  assert.equal(await picture.getAttribute("alt"), "三🚀");
});

test("host save sends only the current composed PNG", async (t) => {
  const { page, frame, picture, input, save, status } = await fixture(t, { host: "ok" });
  await picture.tap();
  await input.fill("新配字，OK？\n出发🚀");
  const expected = await preview(frame);
  await save.click();
  await status.getByText("已将图片交给客户端保存。").waitFor();
  const [contents] = await page.evaluate(() => window.exports);
  assert.equal(contents.length, 1);
  const { blob, ...metadata } = contents[0].resource;
  assert.equal(contents[0].type, "resource");
  assert.deepEqual(metadata, { uri: "file:///ai-chan-meme.png", mimeType: "image/png" });
  assert.ok(blob === expected.split(",")[1]);
});

test("browser downloads match the displayed PNG byte for byte", async (t) => {
  const { page, frame, picture, input, save } = await fixture(t, { download: "browser" });
  await picture.click();
  for (const text of ["没动呀", "准时！\n五分钟", "今天的 build #42 终于通过了，明天见！🚀"]) {
    await input.fill(text);
    const expected = await preview(frame);
    const downloading = page.waitForEvent("download");
    await save.click();
    const download = await downloading;
    assert.equal(download.suggestedFilename(), "ai-chan-meme.png");
    const bytes = await readFile(await download.path());
    assert.ok(bytes.equals(Buffer.from(expected.split(",")[1], "base64")));
    assert.equal(bytes.readUInt32BE(16), 600);
    assert.equal(bytes.readUInt32BE(20), 770);
    assert.equal(bytes.includes("art.test"), false);
    assert.equal(bytes.includes(text), false);
  }
});

test("a delayed host reply cannot confirm an edit made after saving", async (t) => {
  const { page, frame, picture, input, save, status } = await fixture(t, { host: "deferred" });
  const initial = await preview(frame);
  await picture.click();
  await input.fill("第一版");
  const first = await preview(frame);
  await save.click();
  await page.waitForFunction(() => window.exports.length === 1);
  await input.fill("第二版");
  assert.ok(await save.isDisabled());
  await page.evaluate(() => window.finishSave());
  const second = await preview(frame);
  assert.ok(first !== second);
  assert.equal(await status.textContent(), "");
  await frame.locator("#reset").click();
  assert.ok((await preview(frame)) === initial);
  await save.click();
  await page.waitForFunction(() => window.exports.length === 2);
  const payloads = await page.evaluate(() => window.exports.map((items) => items[0].resource.blob));
  assert.ok(payloads[0] === first.split(",")[1]);
  assert.ok(payloads[1] === initial.split(",")[1]);
  await page.evaluate(() => window.finishSave());
  await status.getByText("已将图片交给客户端保存。").waitFor();
});

for (const host of ["denied", "rpcError"]) {
  test(`${host} leaves the PNG available for manual saving`, async (t) => {
    const { frame, picture, save, status } = await fixture(t, { host });
    await picture.click();
    const expected = await preview(frame);
    await save.click();
    await status.getByText(/未能保存/).waitFor();
    assert.ok((await preview(frame)) === expected);
    assert.ok(await picture.isVisible());
  });
}

test("restricted frames offer manual saving and report clipboard denial", async (t) => {
  const { picture, copy, save, status } = await fixture(t, { denyCopy: true });
  await picture.click();
  await copy.click();
  await status.getByText(/未能复制/).waitFor();
  await save.click();
  await status.getByText(/若未开始下载/).waitFor();
  assert.ok(await picture.isVisible());
});

test("the HTML fallback keeps the caption visible when the image blocks CORS", async (t) => {
  const { frame, picture } = await fixture(t, { noCors: true });
  assert.equal(await picture.isVisible(), false);
  assert.equal(await frame.locator("#plain").textContent(), "没动呀");
  assert.ok(await frame.locator("#fallback img").isVisible());
  assert.equal(await frame.locator("#toggle").isVisible(), false);
});

test("copy pastes the edited pixels into a separate page", async (t) => {
  const { page, frame, input, picture, copy, status } = await fixture(t);
  await page.context().grantPermissions(["clipboard-write"]);
  await picture.click();
  await input.fill("再五分钟\n真的😅");
  const expected = await preview(frame);
  await copy.click();
  await status.getByText("图片已复制。").waitFor();
  const receiver = await page.context().newPage();
  await receiver.setContent('<div contenteditable="true">Paste here</div>');
  await receiver.locator("div").click();
  await receiver.evaluate(() => {
    document.addEventListener("paste", (event) => {
      event.preventDefault();
      const file = event.clipboardData.files[0];
      const img = new Image();
      img.src = URL.createObjectURL(file);
      document.body.append(img);
    });
  });
  await receiver.keyboard.press("ControlOrMeta+v");
  const pasted = receiver.locator("img");
  await pasted.waitFor({ timeout: 3500 });
  const identical = await pasted.evaluate(async (img, url) => {
    const original = new Image();
    original.src = url;
    await Promise.all([img.decode(), original.decode()]);
    const canvas = document.createElement("canvas");
    canvas.width = 600;
    canvas.height = 770;
    function pixels(source) {
      const ctx = canvas.getContext("2d");
      ctx.clearRect(0, 0, 600, 770);
      ctx.drawImage(source, 0, 0);
      return ctx.getImageData(0, 0, 600, 770).data;
    }
    const a = pixels(original);
    const b = pixels(img);
    return img.naturalWidth === 600 && img.naturalHeight === 770 && a.every((v, i) => v === b[i]);
  }, expected);
  assert.ok(identical);
});

test("a canvas failure leaves a readable preview and disables exports", async (t) => {
  const { frame, picture, input, save, copy } = await fixture(t);
  await picture.click();
  await input.evaluate(() => {
    HTMLCanvasElement.prototype.toDataURL = () => {
      throw new Error("Canvas unavailable");
    };
  });
  await input.fill("纯文字\n也能看");
  assert.equal(await frame.locator("#plain").textContent(), "纯文字\n也能看");
  assert.ok(await frame.locator("#fallback img").isVisible());
  assert.ok(await save.isDisabled());
  assert.ok(await copy.isDisabled());
});

async function collect(ui, caption) {
  if (!(await ui.input.isVisible())) await ui.picture.click();
  await ui.input.fill(caption);
  const png = await preview(ui.frame);
  const button = ui.frame.locator("#favorite");
  await button.click();
  await ui.frame.locator("#status:not(:empty)").waitFor();
  return png;
}

async function browse(ui) {
  if (!(await ui.input.isVisible())) await ui.picture.click();
  await ui.frame.locator("#openLibrary").click();
  await ui.frame.locator("#import:enabled").waitFor();
  return ui.frame.locator("#grid button");
}

async function importZip(frame, bytes) {
  await frame.locator("#archive").setInputFiles({
    name: "stickers.zip",
    mimeType: "application/zip",
    buffer: Buffer.from(bytes),
  });
  await frame.locator("#notice:not(:empty)").waitFor();
  return frame.locator("#notice").textContent();
}

async function downloadZip(ui) {
  const downloading = ui.page.waitForEvent("download");
  await ui.frame.locator("#export").click();
  const download = await downloading;
  assert.equal(download.suggestedFilename(), "ai-chan-stickers.zip");
  return readFile(await download.path());
}

test("favorites survive new views, retain variants and never change a chat", async (t) => {
  const ui = await fixture(t);
  const initial = await preview(ui.frame);
  const a = await collect(ui, " 第一版 ");
  await collect(ui, "第一版");
  assert.match(await ui.status.textContent(), /已经收藏/);
  const b = await collect(ui, "第二版");
  assert.ok(a !== b);
  const next = await fixture(t, { typing: true, chat: "two" }, ui.page.context());
  const c = await collect(next, "第一版");
  assert.ok(a !== c);
  const tiles = await browse(next);
  assert.equal(await tiles.count(), 3);
  await tiles.first().click();
  const full = next.frame.locator("#detail img");
  assert.ok((await full.getAttribute("src")) === a);
  await next.frame.locator("#remove").click();
  await next.frame.locator("#cancelRemove").click();
  await next.frame.locator("#remove").click();
  await next.frame.locator("#confirm").click();
  await next.frame.getByText("已移出收藏。").waitFor();
  assert.equal(await tiles.count(), 2);
  const remaining = await browse(ui);
  assert.equal(await remaining.count(), 2);
  assert.ok((await remaining.first().locator("img").getAttribute("src")) === b);
  await ui.frame.locator("#back").click();
  await ui.frame.locator("#toggle").click();
  assert.ok((await preview(ui.frame)) === initial);
  assert.equal(ui.requests.filter((url) => url === source).length, 1);
});

test("a portable ZIP restores exact selected images in order, without duplicates or unrelated data", async (t) => {
  const ui = await fixture(t, { download: "browser" });
  const a = await collect(ui, "甲");
  await collect(ui, "未选中的配字");
  const b = await collect(ui, "乙\n😅");
  const tiles = await browse(ui);
  const { frame } = ui;
  await frame.locator("#select").click();
  assert.ok(await frame.locator("#export").isDisabled());
  await frame.locator("#all").click();
  assert.equal(await frame.locator("#total").textContent(), "已选 3 / 3");
  await frame.locator("#select").click();
  assert.equal(await tiles.count(), 3);
  await frame.locator("#select").click();
  await tiles.nth(2).click();
  await tiles.nth(0).click();
  assert.equal(await frame.locator("#total").textContent(), "已选 2 / 3");
  const bundle = await downloadZip(ui);
  assert.ok(!bundle.includes("未选中的配字"));
  assert.ok(!bundle.includes("art.test"));
  assert.ok(!bundle.includes("synthetic"));
  const files = unzipSync(bundle);
  assert.deepEqual(Object.keys(files), [
    "sticker-001.png",
    "sticker-002.png",
    "stickers.json",
    "LICENSE-ART.md",
  ]);
  assert.match(strFromU8(files["LICENSE-ART.md"]), /CC BY-NC-SA 4.0/);
  assert.match(strFromU8(files["LICENSE-ART.md"]), /ZipZipPipe/);
  assert.equal(strFromU8(files["LICENSE-ART.md"]), await readFile("LICENSE-ART.md", "utf8"));
  assert.ok(Buffer.from(files["sticker-001.png"]).equals(Buffer.from(a.split(",")[1], "base64")));
  assert.ok(Buffer.from(files["sticker-002.png"]).equals(Buffer.from(b.split(",")[1], "base64")));
  assert.equal(await tiles.count(), 3);
  const fresh = await fixture(t, { width: 217, download: "browser" });
  const restored = await browse(fresh);
  assert.equal(await restored.count(), 0);
  assert.ok(await fresh.frame.locator("#export").isDisabled());
  assert.match(await importZip(fresh.frame, bundle), /新增 2 张/);
  assert.match(await importZip(fresh.frame, bundle), /跳过重复 2 张/);
  assert.equal(await restored.count(), 2);
  assert.ok((await restored.nth(0).locator("img").getAttribute("src")) === a);
  assert.ok((await restored.nth(1).locator("img").getAttribute("src")) === b);
  assert.match(await importZip(fresh.frame, bundle.subarray(0, 120)), /未能导入/);
  const broken = zipSync({ ...files, "sticker-002.png": new Uint8Array([1, 2, 3]) }, { level: 0 });
  assert.match(await importZip(fresh.frame, broken), /未能导入/);
  assert.equal(await restored.count(), 2);
  assert.ok(
    await fresh.frame.locator("body").evaluate((body) => body.scrollWidth <= body.clientWidth),
  );
});

test("opaque storage uses a temporary collection and a cancelled single export can be retried", async (t) => {
  const ui = await fixture(t, { opaque: true, host: "retry" });
  const image = await collect(ui, "开敲");
  assert.match(await ui.status.textContent(), /暂存/);
  const tiles = await browse(ui);
  assert.match(await ui.frame.locator("#scope").textContent(), /暂存/);
  const button = ui.frame.locator("#export");
  await button.click();
  await ui.frame.getByText(/导出未完成/).waitFor();
  assert.equal(await tiles.count(), 1);
  await button.click();
  await ui.frame.getByText(/已交给客户端保存/).waitFor();
  const zip = await ui.page.evaluate(() => window.exports[1][0].resource);
  assert.equal(zip.mimeType, "application/zip");
  assert.equal(zip.uri, "file:///ai-chan-stickers.zip");
  const files = unzipSync(Buffer.from(zip.blob, "base64"));
  assert.ok(
    Buffer.from(files["sticker-001.png"]).equals(Buffer.from(image.split(",")[1], "base64")),
  );
  await tiles.first().click();
  await ui.frame.locator("#saveFavorite").click();
  await ui.frame.getByText(/已将图片交给客户端保存/).waitFor();
  assert.equal(ui.requests.filter((url) => url === source).length, 1);
});

test("a rejected write retains previous favorites and the draft for PNG export", async (t) => {
  const ui = await fixture(t, { download: "browser" });
  const original = await collect(ui, "原图");
  await ui.input.evaluate(() => {
    IDBObjectStore.prototype.add = () => {
      throw new DOMException("Full", "QuotaExceededError");
    };
  });
  const draft = await collect(ui, "草稿");
  assert.match(await ui.status.textContent(), /未能收藏/);
  const downloading = ui.page.waitForEvent("download");
  await ui.save.click();
  const image = await readFile(await (await downloading).path());
  assert.ok(image.equals(Buffer.from(draft.split(",")[1], "base64")));
  const tiles = await browse(ui);
  assert.equal(await tiles.count(), 1);
  assert.ok((await tiles.first().locator("img").getAttribute("src")) === original);
});

test("a quota failure in the middle of an import rolls back every addition", async (t) => {
  const from = await fixture(t, { download: "browser" });
  await collect(from, "第一张");
  await collect(from, "第二张");
  await browse(from);
  const bundle = await downloadZip(from);
  const to = await fixture(t);
  const previous = await collect(to, "原来的");
  await browse(to);
  await to.frame.locator("#grid").evaluate(() => {
    const add = IDBObjectStore.prototype.add;
    let count = 0;
    IDBObjectStore.prototype.add = function (...args) {
      count++;
      if (count === 2) throw new DOMException("Full", "QuotaExceededError");
      return add.apply(this, args);
    };
  });
  assert.match(await importZip(to.frame, bundle), /未能导入/);
  await to.frame.locator("#back").click();
  const remaining = await browse(to);
  assert.equal(await remaining.count(), 1);
  assert.ok((await remaining.first().locator("img").getAttribute("src")) === previous);
  assert.match(await importZip(to.frame, bundle), /新增 2 张/);
  assert.equal(await remaining.count(), 3);
});

test("simultaneous saves from two views keep distinct edits and deduplicate matches", async (t) => {
  const first = await fixture(t);
  const second = await fixture(t, { chat: "another" }, first.page.context());
  await Promise.all([collect(first, "好呀"), collect(second, "好呀")]);
  await Promise.all([collect(first, "开敲"), collect(second, "没动呀")]);
  const tiles = await browse(second);
  assert.equal(await tiles.count(), 3);
  const labels = await tiles.allTextContents();
  assert.deepEqual(labels.sort(), ["好呀", "开敲", "没动呀"].sort());
});
