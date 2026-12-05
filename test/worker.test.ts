import { env } from "cloudflare:workers";
import { Client, StreamableHTTPClientTransport } from "@modelcontextprotocol/client";
import { describe, expect, it } from "vitest";
import { imageSignature } from "../src/auth.js";
import { CHARACTERS, EXPRESSIONS, stickerFile } from "../src/catalog.js";
import worker from "../src/index.js";
import { TOOL_NAME, VIEW_MIME, VIEW_URI } from "../src/meta.js";
import { normalizeCaption } from "../src/server.js";

const ORIGIN = "https://meme.test";
const TOKEN: string = env.MEME_TOKEN;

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
  it.each(["/", "/view.html", "/s/claude-happy.jpg", "/mcp", "/mcp/grok", "/i/claude-happy.jpg"])(
    "returns 404 for %s",
    async (path) => {
      const response = await callWorker(new URL(path, ORIGIN));
      expect(response.status).toBe(404);
    },
  );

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
    for (const expression of EXPRESSIONS) {
      expect(tool?.description).toContain(`- ${expression}:`);
    }
  });

  it("tells each endpoint which character it is", async () => {
    const client = await connect(`/mcp/gpt/${TOKEN}`);
    const { tools } = await client.listTools();
    expect(tools[0]?.description).toContain("In this chat you are GPT娘");
    expect(client.getInstructions()).toContain("GPT娘");
  });

  it("serves the view with a CSP that allows the image origin", async () => {
    const client = await connect("/mcp/claude", TOKEN);
    const { contents } = await client.readResource({ uri: VIEW_URI });
    const [view] = contents;
    expect(view?.mimeType).toBe(VIEW_MIME);
    expect(view && "text" in view ? view.text : "").toContain("ui/initialize");
    expect(view?._meta).toMatchObject({ ui: { csp: { resourceDomains: [ORIGIN] } } });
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
      for (const expression of EXPRESSIONS) {
        const file = stickerFile(character, expression);
        const signature = await imageSignature(env.IMAGE_KEY, file);
        const response = await callWorker(new URL(`/i/${signature}/${file}`, ORIGIN));
        expect(response.status, file).toBe(200);
        await response.body?.cancel();
      }
    }
  });

  it("refuses a signature made for another file", async () => {
    const signature = await imageSignature(env.IMAGE_KEY, "claude-happy.jpg");
    const response = await callWorker(new URL(`/i/${signature}/gpt-happy.jpg`, ORIGIN));
    expect(response.status).toBe(404);
  });
});

describe("captions", () => {
  it("turns literal and real line breaks into one newline each", () => {
    expect(normalizeCaption("这活\\n我接了")).toBe("这活\n我接了");
    expect(normalizeCaption(" 这活 \n\n 我接了 ")).toBe("这活\n我接了");
  });
});
