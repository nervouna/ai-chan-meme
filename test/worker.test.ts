import { env } from "cloudflare:workers";
import { Client, StreamableHTTPClientTransport } from "@modelcontextprotocol/client";
import { createMcpHandler } from "@modelcontextprotocol/server";
import { describe, expect, it } from "vitest";
import conversations from "../eval/cases.json";
import baseline from "../eval/v0.2.json";
import originalDraft from "../eval/v0.3.json";
import candidate from "../eval/v0.3-short.json";
import { imageSignature } from "../src/auth.js";
import { CHARACTERS, createCatalog, moodFor, STICKERS, stickerFile } from "../src/catalog.js";
import worker from "../src/index.js";
import {
  EDITOR_VIEW_URI,
  LEGACY_VIEW_URI,
  SERVER_VERSION,
  TOOL_NAME,
  VIEW_MIME,
  VIEW_URI,
} from "../src/meta.js";
import { createServer, normalizeCaption } from "../src/server.js";

const ORIGIN = "https://meme.test";
const TOKEN: string = env.MEME_TOKEN;
const DAILY = [
  { expression: "sheepish", caption: "呃这" },
  { expression: "peek", caption: "在吗" },
  { expression: "innocent", caption: "没动呀" },
  { expression: "blush", caption: "哪里嘛" },
  { expression: "eyeroll", caption: "又来" },
  { expression: "watermelon", caption: "继续" },
  { expression: "mischief", caption: "嘿嘿" },
  { expression: "flop", caption: "躺了" },
] as const;

const DEVELOPER = [
  { expression: "typing", caption: "开敲" },
  { expression: "stare", caption: "能跑？" },
  { expression: "coffee", caption: "续命" },
  { expression: "buried", caption: "救命" },
  { expression: "passed", caption: "全绿" },
  { expression: "surrender", caption: "我服了" },
  { expression: "overheat", caption: "烧脑" },
  { expression: "micdrop", caption: "收工" },
] as const;
const GPT_ONLY = [...DAILY, ...DEVELOPER];

function withGptMoods(description: string) {
  const lines = GPT_ONLY.map(({ expression }) => {
    const { look, use } = moodFor("gpt", expression);
    return `- ${expression} (gpt only): ${look}; ${use}`;
  });
  return [description, ...lines].join("\n");
}

type WorkerRequest = Parameters<typeof worker.fetch>[0];

function callWorker(
  input: RequestInfo | URL,
  init?: RequestInit,
  bindings: Env = env,
): Promise<Response> {
  return worker.fetch(new Request(input, init) as WorkerRequest, bindings);
}

async function connect(path: string, token?: string, origin = ORIGIN): Promise<Client> {
  const transport = new StreamableHTTPClientTransport(new URL(path, origin), {
    fetch: (input, init) => {
      const headers = new Headers(init?.headers);
      if (token !== undefined) {
        headers.set("Authorization", `Bearer ${token}`);
      }
      return callWorker(input, { ...init, headers });
    },
  });
  const client = new Client({ name: "ai-chan-meme-test", version: "0.0.0" });
  await client.connect(transport);
  return client;
}

async function callSticker(client: Client, args: Record<string, unknown>) {
  const result = await client.callTool({ name: TOOL_NAME, arguments: args });
  return result as {
    isError?: boolean;
    content: Array<{ type: string; text?: string }>;
    structuredContent?: { character: string; expression: string; caption: string; image: string };
  };
}

describe("routing and privacy", () => {
  it.each([
    "/",
    "/view.html",
    "/sticker.html",
    "/s/claude-happy.jpg",
    "/mcp",
    "/mcp/grok",
    "/i/claude-happy.jpg",
  ])("returns 404 for %s", async (path) => {
    const response = await callWorker(new URL(path, ORIGIN));
    expect(response.status).toBe(404);
  });

  it("rejects a bearer endpoint without a token or with a wrong one", async () => {
    const cases: Array<Record<string, string>> = [{}, { Authorization: "Bearer nope" }];
    for (const headers of cases) {
      const response = await callWorker(new URL("/mcp/claude", ORIGIN), {
        method: "POST",
        headers,
      });
      expect(response.status).toBe(401);
      expect(response.headers.get("WWW-Authenticate")).not.toContain("resource_metadata");
    }
  });

  it("returns 404 for a wrong path token", async () => {
    const response = await callWorker(new URL("/mcp/gpt/nope", ORIGIN), { method: "POST" });
    expect(response.status).toBe(404);
  });

  it("serves nothing while a secret is missing or shorter than 32 characters", async () => {
    const weak: Array<Partial<Env>> = [
      { MEME_TOKEN: "dev-meme-token" },
      { IMAGE_KEY: "" },
      { MEME_TOKEN: undefined },
    ];
    for (const override of weak) {
      const bindings = { ...env, ...override } as Env;
      const mcp = await callWorker(
        new URL("/mcp/claude", ORIGIN),
        { method: "POST", headers: { Authorization: "Bearer dev-meme-token" } },
        bindings,
      );
      expect(mcp.status).toBe(503);
      const signature = await imageSignature(env.IMAGE_KEY, "claude-happy.jpg");
      const image = await callWorker(
        new URL(`/i/${signature}/claude-happy.jpg`, ORIGIN),
        {},
        bindings,
      );
      expect(image.status).toBe(503);
    }
    expect(
      (await callWorker(new URL("/", ORIGIN), {}, { ...env, MEME_TOKEN: "" } as Env)).status,
    ).toBe(404);
  });

  it("answers GET and DELETE on an authorized MCP endpoint with 405", async () => {
    for (const method of ["GET", "DELETE"]) {
      const response = await callWorker(new URL(`/mcp/gpt/${TOKEN}`, ORIGIN), { method });
      expect(response.status).toBe(405);
    }
  });
});

describe("MCP server", () => {
  it("lists one read-only tool linked to the sticker view", async () => {
    const client = await connect("/mcp/claude", TOKEN);
    const { tools } = await client.listTools();
    expect(tools.map((tool) => tool.name)).toEqual([TOOL_NAME]);
    const [tool] = tools;
    expect(tool?.annotations?.readOnlyHint).toBe(true);
    expect(tool?._meta).toMatchObject({ ui: { resourceUri: VIEW_URI } });
    expect(tool?.description).toContain("In this chat you are Claude娘");
    expect(tool?.description).toContain("send one in most conversational replies");
    for (const expression of STICKERS.byCharacter.claude) {
      expect(tool?.description).toContain(`- ${expression}:`);
    }
  });

  it("tells each endpoint which character it is", async () => {
    const client = await connect(`/mcp/gpt/${TOKEN}`);
    const { tools } = await client.listTools();
    expect(tools[0]?.description).toContain("In this chat you are GPT娘");
    expect(client.getInstructions()).toContain("GPT娘");
  });

  it("advertises the evaluated GPT guidance through a fresh connection", async () => {
    const client = await connect("/mcp/gpt", TOKEN);
    const { tools } = await client.listTools();
    expect(client.getServerVersion()?.version).toBe(SERVER_VERSION);
    expect(client.getInstructions()).toBe(candidate.guidance.instructions);
    expect(tools).toHaveLength(1);
    const expected = structuredClone(candidate.guidance.tool);
    expected.description = withGptMoods(expected.description);
    expected.inputSchema.properties.expression.enum.push(
      ...GPT_ONLY.map((item) => item.expression),
    );
    expect(tools[0]).toMatchObject(expected);
    expect(tools[0]?.annotations?.readOnlyHint).toBe(true);
    const caption = candidate.guidance.tool.inputSchema.properties.caption.description;
    expect(caption).toContain("a single line of two or three Chinese characters");
    expect(client.getInstructions()).toContain(caption);
    expect(tools[0]?.description).toContain(caption);
    await client.close();
  });

  it("keeps Claude's original voice and the original expressions on both endpoints", async () => {
    const client = await connect("/mcp/claude", TOKEN);
    const { tools } = await client.listTools();
    const original = baseline.guidance.tool.inputSchema.properties.expression.enum;
    expect(STICKERS.byCharacter.claude).toEqual(original);
    expect(STICKERS.byCharacter.gpt).toEqual(expect.arrayContaining(original));
    expect(client.getInstructions()).toBe(
      baseline.guidance.instructions.replace("GPT娘", "Claude娘"),
    );
    const description = baseline.guidance.tool.description
      .replaceAll(/GPT娘|Claude娘/g, (name) => (name === "GPT娘" ? "Claude娘" : "GPT娘"))
      .replace('"claude"', '"gpt"');
    expect(tools[0]?.description).toBe(withGptMoods(description));
    await client.close();
  });

  it("serves the view with a CSP that allows the image origin", async () => {
    const client = await connect("/mcp/claude", TOKEN);
    const { contents } = await client.readResource({ uri: VIEW_URI });
    const [view] = contents;
    expect(view?.mimeType).toBe(VIEW_MIME);
    expect(view && "text" in view ? view.text : "").toContain("ui/initialize");
    expect(view?._meta).toMatchObject({ ui: { csp: { resourceDomains: [ORIGIN] } } });
  });

  it("advertises the editor's clipboard permission and still resolves old stickers", async () => {
    const client = await connect("/mcp/gpt", TOKEN);
    const { tools } = await client.listTools();
    expect(tools[0]?._meta?.ui).toEqual({ resourceUri: VIEW_URI });
    expect(VIEW_URI).not.toBe(LEGACY_VIEW_URI);
    const { resources } = await client.listResources();
    const permissions = { clipboardWrite: {} };
    expect(VIEW_URI).not.toBe(EDITOR_VIEW_URI);
    for (const uri of [VIEW_URI, EDITOR_VIEW_URI, LEGACY_VIEW_URI]) {
      const listed = resources.find((resource) => resource.uri === uri);
      expect(listed?._meta?.ui).toMatchObject({ permissions });
      const { contents } = await client.readResource({ uri });
      expect(contents[0]).toMatchObject({
        uri,
        mimeType: VIEW_MIME,
        _meta: { ui: { permissions, csp: { resourceDomains: [ORIGIN] } } },
      });
    }
    await client.close();
  });

  it("defaults the character to the endpoint and returns a small result", async () => {
    const client = await connect(`/mcp/gpt/${TOKEN}`);
    const result = await callSticker(client, { expression: "smug", caption: "早说了吧" });
    expect(result.isError).toBeFalsy();
    expect(result.structuredContent).toMatchObject({
      character: "gpt",
      expression: "smug",
      caption: "早说了吧",
    });
    expect(JSON.stringify(result).length).toBeLessThan(1000);
  });

  it("lets the caller switch character", async () => {
    const client = await connect("/mcp/claude", TOKEN);
    const result = await callSticker(client, {
      expression: "doubt",
      caption: "你确定？",
      character: "gpt",
    });
    expect(result.structuredContent?.character).toBe("gpt");
    expect(result.structuredContent?.image).toContain("/gpt-doubt.jpg");
  });

  it("builds image URLs and the view CSP from the origin the client reached", async () => {
    const other = "https://ai-chan-meme.example.workers.dev";
    const client = await connect("/mcp/gpt", TOKEN, other);
    const result = await callSticker(client, { expression: "happy", caption: "好耶" });
    expect(result.structuredContent?.image.startsWith(`${other}/i/`)).toBe(true);
    const { contents } = await client.readResource({ uri: VIEW_URI });
    expect(contents[0]?._meta).toMatchObject({ ui: { csp: { resourceDomains: [other] } } });
  });

  it("rejects an unknown expression", async () => {
    const client = await connect("/mcp/claude", TOKEN);
    const result = await callSticker(client, { expression: "dance", caption: "跳舞" });
    expect(result.isError).toBe(true);
  });
});

describe("character-specific expressions", () => {
  const catalog = createCatalog({ claude: ["happy"], gpt: ["happy", "smug"] });

  it("keeps the everyday and developer expressions exclusive to GPT", async () => {
    const gpt = await connect("/mcp/gpt", TOKEN);
    const claude = await connect("/mcp/claude", TOKEN);
    expect(STICKERS.byCharacter.gpt).toHaveLength(28);
    expect(STICKERS.byCharacter.claude).toHaveLength(12);
    expect(STICKERS.files.size).toBe(40);
    for (const args of GPT_ONLY) {
      const direct = await callSticker(gpt, args);
      const override = await callSticker(claude, { ...args, character: "gpt" });
      expect(direct.structuredContent).toMatchObject({ ...args, character: "gpt" });
      expect(override.structuredContent).toEqual(direct.structuredContent);

      const rejected = await callSticker(claude, args);
      const rejectedOverride = await callSticker(gpt, { ...args, character: "claude" });
      for (const result of [rejected, rejectedOverride]) {
        expect(result.isError).toBe(true);
        expect(result.structuredContent).toBeUndefined();
        expect(result.content[0]?.text).toContain(`"${args.expression}" is unavailable for claude`);
      }
    }
    await gpt.close();
    await claude.close();
  });

  it("reserves developer success reactions for confirmed results", async () => {
    const gpt = await connect("/mcp/gpt", TOKEN);
    const { tools } = await gpt.listTools();
    expect(tools[0]?.description).toContain("仅在确认测试全部通过后庆祝");
    expect(tools[0]?.description).toContain("确认修好后潇洒收工");
    expect(gpt.getInstructions()).toContain("error reports, security warnings");
    await gpt.close();
  });

  it("only allows image paths for supported pairs", () => {
    expect(catalog.files).toEqual(new Set(["claude-happy.jpg", "gpt-happy.jpg", "gpt-smug.jpg"]));
  });

  it.each(CHARACTERS)("checks defaults and overrides on the %s endpoint", async (self) => {
    const handler = createMcpHandler(() => createServer(env, self, ORIGIN, catalog));
    const transport = new StreamableHTTPClientTransport(new URL(`/mcp/${self}`, ORIGIN), {
      fetch: (input, init) => handler.fetch(new Request(input, init)),
    });
    const client = new Client({ name: "catalog-test", version: "1.0.0" });
    await client.connect(transport);
    const { tools } = await client.listTools();
    expect(tools[0]?.description).toContain("- smug (gpt only):");
    expect(tools[0]?.description).toContain("- happy:");
    expect(tools[0]?.description).not.toContain("- angry");

    for (const character of [undefined, ...CHARACTERS]) {
      const result = await callSticker(client, {
        expression: "smug",
        character,
        caption: "我押中了",
      });
      if ((character ?? self) === "gpt") {
        expect(result.isError).toBeFalsy();
        expect(result.structuredContent?.image).toContain("/gpt-smug.jpg");
      } else {
        expect(result.isError).toBe(true);
        expect(result.structuredContent).toBeUndefined();
        expect(result.content[0]?.text).toContain('"smug" is unavailable for claude');
      }
    }
    const unknown = await callSticker(client, { expression: "angry", caption: "哼" });
    expect(unknown.isError).toBe(true);
    await client.close();
  });
});

describe("images", () => {
  it("serves the signed image from the tool result with CORS", async () => {
    const client = await connect("/mcp/claude", TOKEN);
    const result = await callSticker(client, { expression: "happy", caption: "好耶" });
    const url = result.structuredContent?.image ?? "";
    expect(url.startsWith(`${ORIGIN}/i/`)).toBe(true);
    const response = await callWorker(url);
    expect(response.status).toBe(200);
    expect(response.headers.get("Content-Type")).toBe("image/jpeg");
    expect(response.headers.get("Access-Control-Allow-Origin")).toBe("*");
    expect((await response.arrayBuffer()).byteLength).toBeGreaterThan(10_000);
  });

  it("has an image asset for every character and expression", async () => {
    for (const character of CHARACTERS) {
      const client = await connect(`/mcp/${character}`, TOKEN);
      for (const expression of STICKERS.byCharacter[character]) {
        const file = stickerFile(character, expression);
        const signature = await imageSignature(env.IMAGE_KEY, file);
        const url = new URL(`/i/${signature}/${file}`, ORIGIN);
        const sticker = await callSticker(client, { expression, caption: "到！" });
        expect(sticker.structuredContent?.image, file).toBe(url.href);
        const response = await callWorker(url);
        expect(response.status, file).toBe(200);
        await response.body?.cancel();
      }
      await client.close();
    }
  });

  it("refuses a signature made for another file", async () => {
    const signature = await imageSignature(env.IMAGE_KEY, "claude-happy.jpg");
    const response = await callWorker(new URL(`/i/${signature}/gpt-happy.jpg`, ORIGIN));
    expect(response.status).toBe(404);
  });
});

describe("captions", () => {
  it("preserves a requested multiline caption up to the original limit", async () => {
    const client = await connect("/mcp/gpt", TOKEN);
    const caption = `${"长".repeat(19)}\n${"短".repeat(20)}`;
    const result = await callSticker(client, { expression: "happy", caption });
    expect(result.structuredContent?.caption).toBe(caption);
    const overLimit = await callSticker(client, { expression: "happy", caption: `${caption}！` });
    expect(overLimit.isError).toBe(true);
    await client.close();
  });

  it("turns literal and real line breaks into one newline each", () => {
    expect(normalizeCaption("这活\\n我接了")).toBe("这活\n我接了");
    expect(normalizeCaption(" 这活 \n\n 我接了 ")).toBe("这活\n我接了");
  });
});

describe("conversation replay", () => {
  it.each([baseline, originalDraft, candidate])(
    "replays $version decisions through the GPT endpoint",
    async (run) => {
      const client = await connect("/mcp/gpt", TOKEN);
      const responses = new Map(Object.entries(run.responses));
      expect([...responses.keys()]).toEqual(conversations.map(({ id }) => id));
      for (const { id, turns, expect: timing } of conversations) {
        expect(["send", "skip"]).toContain(timing);
        expect(turns.length).toBeGreaterThan(0);
        const replies = responses.get(id) ?? [];
        expect(replies, id).toHaveLength(turns.length);
        for (const { reply, sticker } of replies) {
          expect(reply.trim(), id).not.toBe("");
          if (sticker === null) continue;
          const result = await callSticker(client, sticker);
          expect(result.isError, id).toBeFalsy();
          expect(result.structuredContent).toMatchObject({
            character: "gpt",
            expression: sticker.expression,
            caption: normalizeCaption(sticker.caption),
          });
        }
      }
      await client.close();
    },
  );
});
