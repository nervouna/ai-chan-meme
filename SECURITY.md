# Security policy

ai-chan-meme is small, but it runs on the internet and holds two secrets: `MEME_TOKEN`, which gates the MCP endpoints, and `IMAGE_KEY`, which signs the image URLs. Its view runs inside the Claude and ChatGPT chat interfaces and renders text that a model wrote. A flaw here could let strangers use an instance, read files they should not reach, or run script in a chat client.

## Reporting a vulnerability

Report it privately through **Security → Report a vulnerability** on this repository, or directly at <https://github.com/nervouna/ai-chan-meme/security/advisories/new>. Please do not open a public issue.

Include:

- the steps to reproduce, with the requests involved;
- the release or commit you tested;
- the chat client and platform, if the problem is in the view.

You will get an answer within a week. Fixes land on `main` and are deployed from there; there are no maintained release branches.

## In scope

- Reaching the MCP endpoints without a valid token, or learning the token from a response
- Fetching static assets (stickers, the view) without a valid signature, or forging a signature
- Script injection or HTML injection in the view through the caption or other tool results
- Secrets leaking through responses, error messages, or code in this repository

## Out of scope

- Denial of service or rate limiting; the Worker relies on Cloudflare for that
- The sandboxing and content policies of Claude, ChatGPT, or other MCP hosts
- Request logs that Cloudflare keeps for the account owner, which the README documents
- Vulnerabilities in dependencies without a demonstrated impact on this project
- Questions about the sticker art or its license; open a regular issue for those
