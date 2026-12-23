# ai-chan-meme

[English](README.md) / [最新版本](https://github.com/nervouna/ai-chan-meme/releases/latest)

部署在 Cloudflare Workers 上的 MCP 服务，让 ChatGPT 和 Claude 在聊天里发表情包。模型会从 [28 张 GPT娘](stickers/overview-gpt.jpg)和 [12 张 Claude娘](stickers/overview-claude.jpg)中挑一张合适的图，加上简短的中文配字。

![三张带中文配字的表情包](docs/images/demo.jpg)

点图就能改配字、复制、保存 PNG 或收藏。换设备时，可以把收藏导出成 ZIP 再导入。

[![部署到 Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/nervouna/ai-chan-meme)

## 美术与许可

代码采用 [MITNC-1.0（MIT + NO CLAUDE）](LICENSE)。表情包美术和生成提示词沿用 [CC BY-NC-SA 4.0](LICENSE-ART.md)，原作者和设定图来源见[署名](LICENSE-ART.md#attribution)。
