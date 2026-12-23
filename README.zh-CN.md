# ai-chan-meme

[English](README.md) | 简体中文

[![Release](https://img.shields.io/github/v/release/nervouna/ai-chan-meme)](https://github.com/nervouna/ai-chan-meme/releases/latest)
![Cloudflare Workers](https://img.shields.io/badge/runs%20on-Cloudflare%20Workers-F38020)
[![Code: MIT](https://img.shields.io/badge/code-MIT-blue.svg)](LICENSE)
[![Stickers: CC BY-NC-SA 4.0](https://img.shields.io/badge/stickers-CC%20BY--NC--SA%204.0-lightgrey.svg)](LICENSE-ART.md)

![ai-chan-meme](docs/images/banner.jpg)

运行在 Cloudflare Workers 上的远程 MCP 服务器，让 Claude 和 ChatGPT 在聊天里用 Q 版 Claude娘、GPT娘表情包回复。表情包通过 MCP Apps 视图直接显示在对话中，中文配字画在图片下方。

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/nervouna/ai-chan-meme)

<img src="docs/images/demo.jpg" width="988" alt="视图渲染出的三张表情包：大笑的 Claude娘配「能做！上云就完事」，偷笑的 GPT娘配「早说了吧」，趴倒的 Claude娘配「上下文要爆了」">

## 状态

- 适合想在 Claude 或 ChatGPT 聊天里用 Claude娘、GPT娘表情包，并且愿意自己部署一份的人。作者自己的实例不公开：所有 MCP 端点都要 token。
- 早期版本，作者每天在 Claude 和 ChatGPT 里使用。
- 部署需要一个 Cloudflare 账号。用 Deploy to Cloudflare 按钮不需要别的；用命令行部署需要 Node.js 22.12 或更高版本。自定义域名可选。
- 配字是中文；模型读到的工具描述是英文。
- 只发布源码：用按钮部署，或者从 release 标签或 `main` 部署，见[自己部署](#自己部署)。
- 报告问题和提交修复见 [CONTRIBUTING.md](CONTRIBUTING.md)，报告安全漏洞见 [SECURITY.md](SECURITY.md)。

## 功能

服务器只提供一个只读工具 `show_sticker`：

| 参数 | 含义 |
| --- | --- |
| `expression` | GPT娘有 28 种表情，Claude娘有 12 种 |
| `caption` | 中文配字，1 到 40 个字符，`\n` 换行 |
| `character` | 可选，`claude` 或 `gpt`；默认是端点对应的角色 |

工具描述要求模型在大多数带观点、情绪或反应的对话回复里发一张表情包。遇到报错、确认有风险的操作、严肃或私人话题，以及用户不耐烦或赶时间时不发。

两个角色都支持 `happy`、`deadpan`、`doubt`、`shocked`、`crying`、`salute`、`thumbsup`、`facepalm`、`angry`、`smug`、`idea` 和 `exhausted`。

GPT娘还有 16 种专属表情。指定角色后，工具会检查该角色是否支持所选表情，不支持时返回错误。

| 系列 | 表情 |
| --- | --- |
| 日常 | 心虚 `sheepish`、探头 `peek`、装乖 `innocent`、害羞 `blush`、翻白眼 `eyeroll`、吃瓜 `watermelon`、坏笑 `mischief`、躺平 `flop` |
| 编程 | 敲键盘 `typing`、盯屏幕 `stare`、喝咖啡 `coffee`、埋在代码里 `buried`、测试通过 `passed`、举白旗 `surrender`、脑袋过热 `overheat`、潇洒收工 `micdrop` |

写代码到了后半程，可以用 `{"expression":"coffee","caption":"续命"}`。确认测试全部通过后再用 `{"expression":"passed","caption":"全绿"}`。举白旗适合开玩笑认输，报告错误或安全警告时仍然不发图。

GPT娘默认只配两三个字。在 `/mcp/gpt` 上试试 `{"expression":"innocent","caption":"没动呀"}`，遇到剧情反转也可以用 `watermelon` 配「继续」。用户指定的配字仍可写到 40 个字符。要求严格按格式输出时，GPT娘会跳过表情包。

每次调用返回简短的文字结果和带签名的图片 URL。视图 `ui://ai-chan-meme/sticker-v3.html` 在图片下方画出配字。旧消息使用的 v1 和 v2 资源仍可读取。

### 改配字和导出

点图片或右上角的铅笔就能改配字、实时预览。选「复制图片」或「保存 PNG」可导出 600 × 770 的带字图片。「还原」恢复原配字，点右上角的关闭按钮或按 Esc 放弃编辑。修改只在当前视图里生效，不会改动聊天原文。

支持 [MCP Apps 下载接口](https://apps.extensions.modelcontextprotocol.io/api/classes/app.App.html#downloadfile) 的客户端会收到合成后的 PNG 和固定文件名。其他客户端会尝试用浏览器下载。复制图片需要[剪贴板写入权限](https://apps.extensions.modelcontextprotocol.io/api/interfaces/app.McpUiResourcePermissions.html)。如果客户端限制下载或复制，可以尝试长按或右键保存上方图片。合成失败时，原图和配字会分开显示。

### 收藏和导出合集

打开编辑器，点「收藏这张」保存当前图片和配字。同图不同配字会分开保留。点「我的收藏」可查看、复制或保存单张图片。确认移除收藏不会影响聊天原文。

- 点「导出全部」，或点「选择」勾选需要的图片，确认数量后导出。下载失败时可以重试、减少选择或单张保存。
- 解压后，PNG 按收藏顺序编号，可离线使用。压缩包中还有所选图片的配字清单 `stickers.json` 和署名许可 `LICENSE-ART.md`。保留原始 ZIP，即可用「导入 ZIP」合并收藏，重复项会自动跳过。
- 收藏保存在当前客户端的本机存储区，Worker 不接收收藏内容。存储不可用时只能暂存到关闭视图为止，建议在离开对话或换设备前导出备份。

离线 Chromium 实测中，同一来源的两个视图能跨页面读取收藏，重启浏览器后仍可读。换来源后收藏为空，禁用存储的沙箱仍可导出临时收藏。线上客户端的[视图来源和存储策略](https://developers.openai.com/plugins/build/chatgpt-ui)可能不同，换对话或清理应用数据后可能看不到原来的收藏。

查看[Claude娘](stickers/overview-claude.jpg)和[GPT娘](stickers/overview-gpt.jpg)的全部表情包。

## 端点

| 路径 | 认证 | 用途 |
| --- | --- | --- |
| `/mcp/claude` | `Authorization: Bearer <MEME_TOKEN>` | MCP，默认角色 Claude娘 |
| `/mcp/gpt` | `Authorization: Bearer <MEME_TOKEN>` | MCP，默认角色 GPT娘 |
| `/mcp/claude/<MEME_TOKEN>`、`/mcp/gpt/<MEME_TOKEN>` | token 放在路径里 | 同上，给不能发送请求头的客户端用 |
| `/i/<signature>/<file>.jpg` | 用 `IMAGE_KEY` 生成的 HMAC 签名 | 视图加载的表情包图片 |

其他路径一律返回 404。Worker 在静态资源之前处理请求，所以表情包和视图只能通过上面这些路由访问。在 `MEME_TOKEN` 和 `IMAGE_KEY` 都设置为至少 32 个字符之前，MCP 和图片路由一律返回 503。

图片 URL 和视图的内容安全策略使用客户端连接的那个源，所以同一份代码在 `workers.dev` 和自定义域名上都能用。

## 接入

把 `meme.agents.damao.io` 换成你的 Worker 的域名，比如 `ai-chan-meme.<your-subdomain>.workers.dev`。

- **Claude**（网页、桌面、手机）：Settings → Connectors → Add custom connector。URL 填 `https://meme.agents.damao.io/mcp/claude`，请求头填 `Authorization: Bearer <MEME_TOKEN>`。如果客户端没有填请求头的地方，改用 `https://meme.agents.damao.io/mcp/claude/<MEME_TOKEN>`。
- **ChatGPT**（网页）：Plugins → Add custom MCP server。URL 填 `https://meme.agents.damao.io/mcp/gpt/<MEME_TOKEN>`，认证选 "No authentication"。

工具标记为只读，ChatGPT 不会每次调用都要求确认。在 Claude 的连接器设置里把这个工具设为始终允许，就不会每次弹出批准提示。

## 隐私

- Worker 不存储任何数据。它没有数据库或存储绑定，每次工具调用只带参数（表情、配字、角色）。
- `wrangler.jsonc` 开启了 Workers observability，Cloudflare 会为账号所有者保留请求日志。日志包含请求 URL，因此也包含 `/mcp/<character>/<MEME_TOKEN>` 形式里的 token。不想留这些日志就关掉 `observability`。
- 聊天客户端从 Worker 的域名加载表情包图片，所以 Worker 能看到查看表情包的人的 IP 地址。

## 自己部署

### 用按钮部署

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/nervouna/ai-chan-meme)

1. 生成两个密钥，分别给 `MEME_TOKEN` 和 `IMAGE_KEY`，并妥善保存：

   ```bash
   openssl rand -hex 32
   openssl rand -hex 32
   ```

2. 点 **Deploy to Cloudflare**，登录并连接 GitHub 或 GitLab。Cloudflare 会把这个仓库复制到你的账号下，再用 Workers Builds 构建和部署。
3. 在设置页把两个值分别填进 `MEME_TOKEN` 和 `IMAGE_KEY`。两个都必须至少 32 个字符；如果更短，Worker 对所有 MCP 和图片请求都返回 503。
4. 部署完成后，Worker 运行在 `https://ai-chan-meme.<your-subdomain>.workers.dev`。按上文的方法接入。

### 用命令行部署

```bash
git clone https://github.com/nervouna/ai-chan-meme.git
cd ai-chan-meme
npm install
mkdir -p ~/.config/ai-chan-meme
(umask 077; printf '{"MEME_TOKEN":"%s","IMAGE_KEY":"%s"}\n' "$(openssl rand -hex 32)" "$(openssl rand -hex 32)" > ~/.config/ai-chan-meme/secrets.json)
npx wrangler deploy --secrets-file ~/.config/ai-chan-meme/secrets.json
```

这样密钥放在仓库之外，Worker 部署到你的 `workers.dev` 子域名。密钥会保留，之后部署只需 `npm run deploy`。

### 用自己的域名

在 `wrangler.jsonc` 里加自定义域名：可以在顶层加 `routes`，也可以像 `env.damao` 那样放进一个环境。`env.damao` 是作者自己的实例 `meme.agents.damao.io`（`npm run deploy:damao`）。把这一段复制一份，换成你的域名，再用 `npx wrangler deploy --env <name>` 部署。它保留了 `"name": "ai-chan-meme"`，所以还是同一个 Worker，密钥也还在。

更换 `IMAGE_KEY` 会让过去聊天里已经显示的表情包失效；更换 `MEME_TOKEN` 只需更新连接器。

## 开发

```bash
printf 'MEME_TOKEN=%s\nIMAGE_KEY=%s\n' "$(openssl rand -hex 32)" "$(openssl rand -hex 32)" > .dev.vars
npm run dev      # wrangler dev，地址 http://localhost:8787
npm run check    # TypeScript、Biome，以及在 Workers 运行时里跑的 Vitest
```

| 路径 | 内容 |
| --- | --- |
| `src/index.ts` | 路由、token 校验、签名图片响应 |
| `src/server.ts` | `show_sticker` 工具、工具描述和视图资源 |
| `src/catalog.ts` | 角色和表情 |
| `assets/view.html`、`view/` | 视图模板和浏览器代码。测试和 Wrangler 构建前会自动运行 `npm run build:view`，将脚本和许可打包进 `assets/sticker.html`。 |
| `assets/s/` | 对外提供的 600 px 表情包 |
| `stickers/` | 1254 px 原图、总览图和生成提示词 |

第一批表情包用的参考图（`ref/*.png`）从 ai-chan-sheets 的设定图和通过审核的试做表情包里裁出，仓库里没有收录。[日常表情](stickers/prompts/gpt-everyday.md)和[编程表情](stickers/prompts/gpt-developer.md)直接参考了仓库里的图片。

## 美术与许可

代码采用 [MIT 许可](LICENSE)。表情包美术（`stickers/`、`assets/s/` 以及 `docs/images/` 里的图片）采用 [CC BY-NC-SA 4.0](LICENSE-ART.md)，不得商用。

表情包由图像模型生成，参考了 [lmy414/ai-chan-sheets](https://github.com/lmy414/ai-chan-sheets) 的这几张设定图：

- 11 号 Claude娘和 02 号 GPT娘：原始角色设计来自 [ZipZipPipe（胖次狐）](https://space.bilibili.com/4168597)
- 13 号 GPT娘（Q 版）：上游未标注原作者

原始角色设计的权利归原作者所有。原作权利人如果反对这些表情包，请提 issue，我们会删除。
