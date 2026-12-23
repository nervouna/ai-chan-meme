import { readFile } from "node:fs/promises";
import cases from "./cases.json" with { type: "json" };

function summarize(record) {
  let sent = 0;
  let skipped = 0;
  let shortCaptions = 0;
  const mismatches = [];
  const repeated = [];
  const captions = new Set();
  for (const { id, expect, turns } of cases) {
    const responses = record.responses[id];
    if (responses?.length !== turns.length) {
      throw new Error(`Wrong number of turns for ${id}`);
    }
    for (const [index, { sticker }] of responses.entries()) {
      const turn = `${id}/${index + 1}`;
      if (sticker === null) {
        if (expect === "skip") skipped++;
        else mismatches.push(turn);
        continue;
      }
      if (expect === "send") sent++;
      else mismatches.push(turn);
      if (sticker.expression === responses[index - 1]?.sticker?.expression) {
        repeated.push(`${turn} expression`);
      }
      if (/^\p{Script=Han}{2,3}\p{P}?$/u.test(sticker.caption)) shortCaptions++;
      const caption = sticker.caption.replace(/\\n|\s/g, "");
      if (captions.has(caption)) repeated.push(`${turn} caption`);
      captions.add(caption);
    }
  }
  return {
    version: record.version,
    correctSends: sent,
    correctSkips: skipped,
    shortCaptions,
    mismatches,
    repeated,
  };
}

const files = process.argv.slice(2);
if (!files.length) throw new Error("Pass at least one recorded run");
for (const file of files) {
  const record = JSON.parse(await readFile(file, "utf8"));
  console.log(summarize(record));
}
