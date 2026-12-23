import { mkdir, readFile, writeFile } from "node:fs/promises";
import { Client, StreamableHTTPClientTransport } from "@modelcontextprotocol/client";
import worker from "../dist/src/index.js";
import cases from "./cases.json" with { type: "json" };

const directory = new URL("../dist/replay/", import.meta.url);

async function write(name, value) {
  await writeFile(new URL(name, directory), `${JSON.stringify(value, null, 2)}\n`);
}

async function readGuidance() {
  const token = crypto.randomUUID();
  const env = { MEME_TOKEN: token, IMAGE_KEY: crypto.randomUUID() };
  const transport = new StreamableHTTPClientTransport(new URL("https://meme.test/mcp/gpt"), {
    requestInit: { headers: { Authorization: `Bearer ${token}` } },
    fetch: (input, init) => worker.fetch(new Request(input, init), env),
  });
  const client = new Client({ name: "sticker-replay", version: "1.0.0" });
  try {
    await client.connect(transport);
    const { tools } = await client.listTools();
    const sticker = tools.find((tool) => tool.name === "show_sticker");
    if (!sticker || !client.getInstructions()) {
      throw new Error("Missing GPT sticker guidance");
    }
    const { name, description, inputSchema } = sticker;
    return { instructions: client.getInstructions(), tool: { name, description, inputSchema } };
  } finally {
    await client.close();
  }
}

const recording = process.argv[2];
const guidance = recording
  ? JSON.parse(await readFile(recording, "utf8")).guidance
  : await readGuidance();
await mkdir(directory, { recursive: true });
await write("guidance.json", guidance);
for (const [index, conversation] of cases.entries()) {
  for (const [turn, user] of conversation.turns.entries()) {
    const packet = turn === 0 ? { ...guidance, user } : { user };
    await write(`${index + 1}-${turn + 1}.json`, packet);
  }
}
