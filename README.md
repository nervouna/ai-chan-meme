# ai-chan-meme

Remote MCP server on Cloudflare Workers that lets Claude and ChatGPT reply with chibi Claude娘 and GPT娘 stickers in chat. The sticker renders inline through an MCP Apps view, which draws the Chinese caption under the image.

## Endpoints

| Path | Auth | Purpose |
| --- | --- | --- |
| `/mcp/claude` | `Authorization: Bearer <MEME_TOKEN>` | MCP, default character Claude娘 |
| `/mcp/gpt` | `Authorization: Bearer <MEME_TOKEN>` | MCP, default character GPT娘 |
| `/mcp/claude/<MEME_TOKEN>`, `/mcp/gpt/<MEME_TOKEN>` | Token in the path | Same, for clients that cannot send request headers |
| `/i/<signature>/<file>.jpg` | HMAC signature from `IMAGE_KEY` | Sticker images loaded by the view |

Every other path returns 404. The server exposes one read-only tool, `show_sticker` (`expression`, `caption`, optional `character`), and the view resource `ui://ai-chan-meme/sticker-v1.html`.

## Setup

```bash
npm install
npx wrangler secret put MEME_TOKEN
npx wrangler secret put IMAGE_KEY
npm run deploy
```

Rotating `IMAGE_KEY` breaks stickers already shown in past chats; rotating `MEME_TOKEN` only requires updating the connectors.

## Connecting

- **Claude** (web, desktop, mobile): Settings → Connectors → Add custom connector, URL `https://meme.agents.damao.io/mcp/claude`, request header `Authorization: Bearer <MEME_TOKEN>`.
- **ChatGPT** (web): Plugins → Add custom MCP server, URL `https://meme.agents.damao.io/mcp/gpt/<MEME_TOKEN>`, authentication "No authentication".

## Development

```bash
cp .dev.vars.example .dev.vars
npm run dev
npm run check
```

`assets/s/` holds the served 600 px stickers and `assets/view.html` the MCP Apps view; the Worker runs before the assets binding, so neither is reachable without a signed path. `stickers/` keeps the 1254 px originals, contact sheets and the generation prompts.

## Art and license

The 24 stickers were generated with an image model, using these character sheets from [lmy414/ai-chan-sheets](https://github.com/lmy414/ai-chan-sheets) as references:

- 11 Claude娘 and 02 GPT娘, original character designs by [ZipZipPipe (胖次狐)](https://space.bilibili.com/4168597)
- 13 GPT娘 (chibi), original author not credited upstream

The repository's completed sheets are licensed CC BY-NC-SA 4.0; its [copyright record](https://github.com/lmy414/ai-chan-sheets/blob/main/%E7%89%88%E6%9D%83%E4%B8%8E%E6%8E%88%E6%9D%83.md) lists each original's status. This sticker set is a non-commercial derivative shared under the same license, [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/). Rights to the original character designs stay with their authors. Do not use the stickers commercially.
