# Contributing

ai-chan-meme is a personal project. Bug reports and fixes are welcome. For new features, new expressions, or new characters, open an issue first so we can talk it through: the stickers have to stay consistent in style, and every new one needs art that can be shared under CC BY-NC-SA 4.0.

## Reporting a bug

Open an issue with the bug report form. Say which chat client you used, what you asked for, and what showed up. A screenshot of the sticker helps when the problem is in the view. Report security problems privately as described in [SECURITY.md](SECURITY.md).

## Development

You need Node.js 22.12 or later.

```bash
npm install
printf 'MEME_TOKEN=%s\nIMAGE_KEY=%s\n' "$(openssl rand -hex 32)" "$(openssl rand -hex 32)" > .dev.vars
npm run dev      # local Worker on http://localhost:8787
```

Before sending a change, run:

```bash
npm run check    # TypeScript, Biome, and Vitest in the Workers runtime
```

All three must pass. Add or update tests in `test/` for behavior changes. `npm run format` applies Biome's formatting. Run `npm run cf-typegen` after changing bindings in `wrangler.jsonc`.

New stickers go in two places: the 1254 px original in `stickers/<character>/` and a 600 px JPEG in `assets/s/<character>-<expression>.jpg`. New expressions also need an entry in `src/catalog.ts`. The prompts used for the current set are in `stickers/prompts/`.

## Commits and pull requests

Commit subjects are short imperative sentences, such as "Add the sleepy expression" or "Fix caption wrapping for long words", with an explanation in the body when the reason is not obvious.

Send fixes as pull requests against `main`. Keep each pull request to one change, and say in the description how you tested it.
