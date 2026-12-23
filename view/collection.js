import { pack, unpack } from "./archive.js";
import { addFavorites, listFavorites, removeFavorite } from "./store.js";

const card = document.querySelector("main");
const open = document.getElementById("openLibrary");
const library = document.getElementById("library");
const back = document.getElementById("back");
const load = document.getElementById("import");
const archive = document.getElementById("archive");
const list = document.getElementById("list");
const scope = document.getElementById("scope");
const empty = document.getElementById("empty");
const grid = document.getElementById("grid");
const selection = document.getElementById("selection");
const total = document.getElementById("total");
const all = document.getElementById("all");
const select = document.getElementById("select");
const saveZip = document.getElementById("export");
const detail = document.getElementById("detail");
const full = detail.querySelector("img");
const saveOne = document.getElementById("saveFavorite");
const copyOne = document.getElementById("copyFavorite");
const remove = document.getElementById("remove");
const confirmRow = document.getElementById("confirmRow");
const confirm = document.getElementById("confirm");
const cancel = document.getElementById("cancelRemove");
const notice = document.getElementById("notice");

let items = [];
let current;
let busy = false;
const selected = new Set();

function message(text, error = false) {
  notice.classList.toggle("error", error);
  notice.textContent = text;
}

function update() {
  const choosing = !selection.hidden;
  const n = choosing ? selected.size : items.length;
  open.disabled = busy;
  total.textContent = `已选 ${n} / ${items.length}`;
  all.textContent = n === items.length ? "清空选择" : "全选";
  select.textContent = choosing ? "取消" : "选择";
  select.disabled = busy || !items.length;
  saveZip.textContent = choosing ? `导出 ${n} 张` : `导出全部 (${n})`;
  saveZip.disabled = busy || !n;
  load.hidden = choosing || !detail.hidden;
  for (const control of [all, load, saveOne, copyOne, confirm, cancel, remove]) {
    control.disabled = busy;
  }
  for (const [i, button] of Array.from(grid.children).entries()) {
    button.disabled = busy;
    if (choosing) button.setAttribute("aria-pressed", String(selected.has(items[i].id)));
    else button.removeAttribute("aria-pressed");
  }
}

function close() {
  library.hidden = true;
  card.hidden = false;
  selected.clear();
  items = [];
  current = null;
  grid.replaceChildren();
  full.removeAttribute("src");
  full.alt = "";
}

function showList() {
  message("");
  current = null;
  full.removeAttribute("src");
  full.alt = "";
  detail.hidden = true;
  list.hidden = false;
  selection.hidden = true;
  selected.clear();
  empty.hidden = items.length !== 0;
  grid.hidden = !items.length;
  grid.replaceChildren();
  for (const item of items) {
    const button = document.createElement("button");
    button.type = "button";
    const image = new Image();
    image.src = item.png;
    image.alt = "";
    const label = document.createElement("span");
    label.textContent = item.caption;
    button.title = item.caption;
    button.append(image, label);
    button.onclick = () => {
      message("");
      if (selection.hidden) {
        current = item;
        full.src = item.png;
        full.alt = item.caption;
        list.hidden = true;
        detail.hidden = false;
        remove.hidden = false;
        confirmRow.hidden = true;
        back.focus();
      } else if (selected.has(item.id)) {
        selected.delete(item.id);
      } else {
        selected.add(item.id);
      }
      update();
    };
    grid.append(button);
  }
  update();
}

async function refresh() {
  const { temporary, items: saved } = await listFavorites();
  if (library.hidden) return;
  scope.textContent = temporary
    ? "仅暂存在当前视图，关闭后会丢失。请导出 ZIP。"
    : "保存在本机。清理数据或切换对话后可能不可见，请导出 ZIP 备份。";
  items = saved;
  showList();
}

async function run(action, failure) {
  if (busy) return;
  busy = true;
  update();
  message("");
  try {
    const text = await action();
    if (text && !library.hidden) message(text);
  } catch {
    if (!library.hidden) message(failure, true);
  } finally {
    busy = false;
    update();
  }
}

function goBack() {
  if (!confirmRow.hidden && !detail.hidden) {
    cancel.click();
  } else if (!detail.hidden) {
    const index = items.indexOf(current);
    showList();
    grid.children[index]?.focus();
  } else if (!selection.hidden) {
    select.click();
  } else {
    close();
    open.focus();
  }
}

export function setupCollection({ download, savePng, copyPng }) {
  open.onclick = () => {
    card.hidden = true;
    library.hidden = false;
    scope.textContent = "正在读取收藏…";
    showList();
    back.focus();
    run(async () => {
      try {
        await refresh();
      } catch (error) {
        scope.textContent = "";
        empty.hidden = true;
        throw error;
      }
    }, "无法读取本机收藏，请稍后重试。");
  };
  back.onclick = goBack;
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !library.hidden) {
      event.preventDefault();
      goBack();
    }
  });

  select.onclick = () => {
    message("");
    selected.clear();
    selection.hidden = !selection.hidden;
    update();
  };
  all.onclick = () => {
    message("");
    if (selected.size === items.length) {
      selected.clear();
    } else {
      for (const item of items) selected.add(item.id);
    }
    update();
  };

  saveOne.onclick = () => run(() => savePng(current.png), "未能保存，可长按或右键保存上图。");
  copyOne.onclick = () => run(() => copyPng(current.png), "未能复制，可长按或右键保存上图。");
  remove.onclick = () => {
    message("");
    remove.hidden = true;
    confirmRow.hidden = false;
    cancel.focus();
  };
  cancel.onclick = () => {
    remove.hidden = false;
    confirmRow.hidden = true;
    remove.focus();
  };
  confirm.onclick = () =>
    run(async () => {
      await removeFavorite(current);
      await refresh();
      back.focus();
      return "已移出收藏。";
    }, "未能移除，请重新打开收藏后重试。");

  saveZip.onclick = () =>
    run(async () => {
      const chosen = selection.hidden ? items : items.filter((item) => selected.has(item.id));
      const zip = pack(chosen);
      const accepted = await download("ai-chan-stickers.zip", "application/zip", zip);
      if (accepted) return `已交给客户端保存，共 ${chosen.length} 张。`;
      return "若未开始下载，可点开单张保存。";
    }, "导出未完成。可重试、减少选择，或点开单张保存。");

  load.onclick = () => archive.click();
  archive.onchange = () => {
    const file = archive.files[0];
    archive.value = "";
    if (!file) return;
    run(async () => {
      const entries = await unpack(file);
      const { added } = await addFavorites(entries);
      await refresh();
      return `新增 ${added} 张，跳过重复 ${entries.length - added} 张。`;
    }, "未能导入。请检查文件是否为完整的表情合集，并确认存储空间充足。");
  };
  return { close };
}
