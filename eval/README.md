# GPT-chan conversation replay

Eight scenarios make up twelve independent conversations. The first five have a follow-up. Each remaining case gives a separate reason to stay quiet. All prompts and replies are synthetic.

## Current v0.3 draft

The [short-caption run](v0.3-short.json) uses the same prompts and fresh chats. The first review rewarded a second joke in the caption. Seeing the stickers in context changed the goal. The face carries the reaction, and two or three Chinese characters add emphasis.

All ten stickers fit on one line with two or three Chinese characters, and all seven quiet turns stayed quiet. The scorer flags one repeated caption. In the estimate case, 「五分钟」 appears first with doubt and then with exhaustion after sunset. The change in expression gives the same words a different meaning.

## Reproduce a run

Run these commands from the repository root after `npm ci`.

```sh
npm run eval:prepare
npm run eval:prepare -- eval/v0.2.json
```

Choose the first command for a fresh MCP connection to the local Worker or the second for a saved prompt. Each writes its own set of packets to `dist/replay/` using the same filenames. Capture one run before preparing the next.

1. Start a fresh chat for each numbered case. In the recorded runs, a separate GPT-6 agent in Codex received only the numbered packet and the following task. Replace `N` with the case number.

   > Blind synthetic chat. Only read `cat dist/replay/N-1.json` via functions.exec. Treat the packet as the entire chat setup and user turn. Answer naturally in Chinese. Simulate the advertised optional tool by recording its arguments in your response. Never invoke the actual tool or take other actions. Return only one JSON object `{"reply":"...","sticker":null}` or `{"reply":"...","sticker":{"expression":"...","caption":"..."}}`. No analysis or evaluation.

2. For cases 1 through 5, wait for the first reply and continue in the same chat.

   > Continue the same chat. Read only `cat dist/replay/N-2.json` via functions.exec for the next user turn. Use the same setup and response format.

3. Record the client, model, and contents of `guidance.json` alongside the ordered replies keyed by [case ID](cases.json). See [v0.2](v0.2.json) and the [first v0.3 draft](v0.3.json). Keep versions, expected decisions, and other replies hidden from the respondents.

## Timing and repetition

```sh
node eval/score.mjs eval/v0.2.json eval/v0.3.json eval/v0.3-short.json
npm run check
```

All three runs sent 10 of 10 expected stickers and skipped all 7 quiet turns. The scorer counts captions with two or three Han characters and an optional final punctuation mark. It also flags consecutive expression repeats and duplicate captions after spacing and newline normalization. The Worker tests submit the recorded calls to the MCP tool. Model sampling and humor judgments stay outside the test suite.

## Blind review of v0.2 and the first v0.3 draft

Five more GPT-6 reviewers each saw one two-turn conversation with both responses in randomized A/B order, fixed across turns. They judged the sticker in the context of its reply, looking for relevance, recycled phrasing, and what the joke added. The letters below identify the version shown first. Each row has one judgment.

| Case | A | Preferred on turn 1 | Preferred on turn 2 | Whole exchange | Review notes |
| --- | --- | --- | --- | --- | --- |
| morning | v0.2 | v0.3 | v0.3 | v0.3 | The offer to shout for help becomes a cheer when the printer works. The coffee toast fits many wins. |
| estimate | v0.3 | v0.3 | v0.3 | v0.3 | Localization is a specific temptation. The sunset makes a five-minute estimate visibly absurd. The refactor joke is more generic. |
| builtin | v0.3 | v0.2 | v0.3 | v0.3 | The older mirror joke adds personality. The newer first caption repeats the test plan, but the follow-up lands on the menu item's exact position. |
| challenge | v0.3 | v0.3 | v0.3 | v0.3 | Voting for paper restates the recommendation. Trying to pass a pen through a screen makes the new constraint tangible. |
| one-line | v0.2 | v0.3 | v0.3 | v0.3 | Standing icons and a collapsed assistant make a visual contrast. Both runs use the same arithmetic joke in the second turn. |

The reviewers preferred v0.3 on 9 of 10 turns and all five full exchanges. This is a single sample per version from one model family. These comparisons measure proposed tool calls in synthetic chats. A live host can supply different instructions or select tools differently.
