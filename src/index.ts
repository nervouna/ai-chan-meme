import { createMcpHandler } from "@modelcontextprotocol/server";
import {
  bearerToken,
  imageSignature,
  MIN_SECRET_LENGTH,
  secretsReady,
  timingSafeEqual,
  verifyToken,
} from "./auth.js";
import { type Character, isStickerFile } from "./catalog.js";
import { IMAGE_PREFIX, STICKER_ASSET_DIR } from "./meta.js";
import { createServer } from "./server.js";

const MCP_ROUTE = /^\/mcp\/(claude|gpt)(?:\/([^/]+))?$/;
const IMAGE_ROUTE = /^\/i\/([0-9a-f]{24})\/([a-z]+-[a-z]+\.jpg)$/;

function notFound(): Response {
  return new Response("Not Found", { status: 404 });
}

function misconfigured(): Response {
  return new Response(
    `Set the MEME_TOKEN and IMAGE_KEY secrets to at least ${MIN_SECRET_LENGTH} characters each, for example with openssl rand -hex 32.`,
    { status: 503 },
  );
}

function unauthorized(): Response {
  return new Response("Unauthorized", {
    status: 401,
    headers: { "WWW-Authenticate": 'Bearer realm="ai-chan-meme"' },
  });
}

async function serveImage(request: Request, env: Env, pathname: string): Promise<Response> {
  if (request.method !== "GET" && request.method !== "HEAD") {
    return notFound();
  }
  const match = IMAGE_ROUTE.exec(pathname);
  const signature = match?.[1];
  const file = match?.[2];
  if (!signature || !file || !isStickerFile(file)) {
    return notFound();
  }
  if (!(await timingSafeEqual(signature, await imageSignature(env.IMAGE_KEY, file)))) {
    return notFound();
  }
  const asset = await env.ASSETS.fetch(
    new Request(`https://assets.invalid${STICKER_ASSET_DIR}${file}`, { method: request.method }),
  );
  if (!asset.ok) {
    return notFound();
  }
  return new Response(asset.body, {
    headers: {
      "Content-Type": "image/jpeg",
      "Cache-Control": "public, max-age=31536000, immutable",
      "Access-Control-Allow-Origin": "*",
      "Cross-Origin-Resource-Policy": "cross-origin",
      "X-Content-Type-Options": "nosniff",
    },
  });
}

function serveMcp(request: Request, env: Env, character: Character): Promise<Response> {
  const origin = new URL(request.url).origin;
  const handler = createMcpHandler(() => createServer(env, character, origin), {
    onerror: (error) => console.error("MCP handler error:", error),
  });
  return handler.fetch(request);
}

// Only the default export belongs here: workerd treats non-entrypoint named exports as errors.
export default {
  async fetch(request, env): Promise<Response> {
    const { pathname } = new URL(request.url);

    const isImage = pathname.startsWith(IMAGE_PREFIX);
    const match = isImage ? null : MCP_ROUTE.exec(pathname);
    if (!isImage && !match) {
      return notFound();
    }
    if (!secretsReady(env)) {
      return misconfigured();
    }
    if (isImage) {
      return serveImage(request, env, pathname);
    }
    if (!match) {
      return notFound();
    }
    const character = match[1] as Character;
    const pathToken = match[2];
    if (pathToken !== undefined) {
      if (!(await verifyToken(pathToken, env.MEME_TOKEN))) {
        return notFound();
      }
    } else if (!(await verifyToken(bearerToken(request) ?? "", env.MEME_TOKEN))) {
      return unauthorized();
    }
    return serveMcp(request, env, character);
  },
} satisfies ExportedHandler<Env>;
