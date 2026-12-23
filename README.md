# ai-chan-meme

[简体中文](README.zh-CN.md) / [Latest release](https://github.com/nervouna/ai-chan-meme/releases/latest)

A self-hosted MCP server on Cloudflare Workers that lets ChatGPT and Claude send stickers in chat. The model picks from [28 GPT娘 stickers](stickers/overview-gpt.jpg) and [12 Claude娘 stickers](stickers/overview-claude.jpg) and adds a short Chinese caption.

![Three sticker replies with Chinese captions](docs/images/demo.jpg)

Tap a sticker to edit the caption, copy or save the PNG, or add it to your favorites. Export a ZIP to move your collection between devices.

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/nervouna/ai-chan-meme)

## Art and license

Code uses [MITNC-1.0 (MIT + NO CLAUDE)](LICENSE). Sticker artwork and prompts remain under [CC BY-NC-SA 4.0](LICENSE-ART.md). See [design credits](LICENSE-ART.md#attribution) for the original artists and reference sheets.
