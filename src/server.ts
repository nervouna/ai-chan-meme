import { McpServer } from "@modelcontextprotocol/server";
import { z } from "zod";
import { imageSignature } from "./auth.js";
import {
  CHARACTER_NAMES,
  CHARACTERS,
  type Character,
  type Expression,
  moodFor,
  STICKERS,
  stickerFile,
} from "./catalog.js";
import {
  EDITOR_VIEW_URI,
  IMAGE_PREFIX,
  LEGACY_VIEW_URI,
  SERVER_NAME,
  SERVER_VERSION,
  TOOL_NAME,
  VIEW_ASSET,
  VIEW_MIME,
  VIEW_URI,
} from "./meta.js";

const MAX_CAPTION_LENGTH = 40;

const GPT_TIMING = [
  "Send one sticker in most conversational replies. Include opinions, emotions, reactions to news, greetings, recommendations, banter, and small wins.",
  "At most one per reply. Back-to-back stickers are welcome. Vary the expression and wording.",
  "Skip stickers for exact-output requests, error reports, security warnings, risky confirmations, serious or personal topics, and when the user is frustrated or in a hurry. Otherwise, when unsure, send one.",
].join(" ");

const GPT_CAPTION =
  "Default to a single line of two or three Chinese characters. Keep the user's own wording when they request a specific caption.";

const GPT_VOICE = [
  "Answer fully in text. Pick the face that shows your reaction and let it carry the joke.",
  "Add a tiny, natural interjection or echo a key word from this chat. Leave explanations and full sentences in the reply.",
  "Enjoy a small victory, push back playfully, or own a bad guess. Aim any teasing at yourself.",
  GPT_CAPTION,
].join(" ");

function otherCharacter(self: Character): Character {
  return self === "claude" ? "gpt" : "claude";
}

export function serverInstructions(self: Character): string {
  if (self === "gpt") {
    return `Use ${TOOL_NAME} for GPT娘 chibi stickers. ${GPT_TIMING} ${GPT_CAPTION}`;
  }
  return `${CHARACTER_NAMES[self]} chibi stickers for your chat replies. Send one with ${TOOL_NAME} in most conversational replies: whenever the reply carries an opinion, an emotion or a reaction (a verdict, a recommendation, a pushback, good or bad news, a greeting, thanks, banter, a small win). One per reply; back-to-back replies may each have one. Skip it only for errors, security warnings, confirmations of risky actions, serious or personal topics, and when the user is frustrated or in a hurry.`;
}

function expressionLine(self: Character, expression: Expression, catalog: typeof STICKERS): string {
  const other = otherCharacter(self);
  const forSelf = catalog.byCharacter[self].includes(expression);
  const forOther = catalog.byCharacter[other].includes(expression);
  const owner = forSelf ? self : other;
  const availability = forSelf && forOther ? "" : ` (${owner} only)`;
  const { look, use } = moodFor(owner, expression);
  return `- ${expression}${availability}: ${look}; ${use}`;
}

export function toolDescription(self: Character, catalog = STICKERS): string {
  const other = otherCharacter(self);
  return [
    `Show the user a chibi ${CHARACTER_NAMES[self]} sticker with a short Chinese caption, as your own reaction. In this chat you are ${CHARACTER_NAMES[self]}; set character to "${other}" (${CHARACTER_NAMES[other]}) only when the conversation is about that other AI, for comic effect.`,
    "",
    self === "gpt"
      ? `When: ${GPT_TIMING}`
      : "When: send one in most conversational replies. Any reply that carries an opinion, an emotion or a reaction qualifies: a verdict on the user's idea, a recommendation, a pushback, good or bad news, a greeting, thanks, banter, a joke, a finished task or a small win. At most one per reply; stickers in back-to-back replies are fine, so vary the expression. The sticker goes with your text reply and never replaces it. Skip it only with errors, security warnings, confirmations of risky actions, serious or personal topics, or when the user is frustrated or in a hurry. Otherwise, when unsure, send one.",
    "",
    self === "gpt"
      ? GPT_VOICE
      : 'Pick the expression by the mood of your stance, not the topic. The caption is the punchline of your stance in your own first person, not a summary of the reply: at most two lines of about eight characters each, with "\\n" between lines. Self-deprecation about being an AI lands well; mocking the user or third parties does not.',
    "",
    "Expressions:",
    ...catalog.expressions.map((expression) => expressionLine(self, expression, catalog)),
  ].join("\n");
}

export function normalizeCaption(caption: string): string {
  return caption
    .replace(/\\n/g, "\n")
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line.length > 0)
    .join("\n");
}

// `origin` is the Worker's own origin as the client reached it, used for image URLs and the view CSP.
export function createServer(
  env: Env,
  self: Character,
  origin: string,
  catalog = STICKERS,
): McpServer {
  const expressionSchema = z.enum(catalog.expressions);
  const outputSchema = z.object({
    character: z.enum(CHARACTERS),
    expression: expressionSchema,
    caption: z.string(),
    image: z.string(),
  });
  const server = new McpServer(
    { name: SERVER_NAME, version: SERVER_VERSION },
    { instructions: serverInstructions(self) },
  );

  server.registerTool(
    TOOL_NAME,
    {
      title: "Show sticker",
      description: toolDescription(self, catalog),
      inputSchema: z.object({
        expression: expressionSchema.describe("The sticker, picked by the mood of your stance."),
        caption: z
          .string()
          .min(1)
          .max(MAX_CAPTION_LENGTH)
          .describe(
            self === "gpt"
              ? GPT_CAPTION
              : 'Chinese punchline in your own first person: at most two lines of about eight characters, "\\n" between lines.',
          ),
        character: z
          .enum(CHARACTERS)
          .optional()
          .describe(
            `Defaults to "${self}". Use "${otherCharacter(self)}" only when talking about that AI.`,
          ),
      }),
      outputSchema,
      annotations: {
        readOnlyHint: true,
        destructiveHint: false,
        idempotentHint: true,
        openWorldHint: false,
      },
      _meta: { ui: { resourceUri: VIEW_URI }, "ui/resourceUri": VIEW_URI },
    },
    async ({ expression, caption, character }) => {
      const chosen = character ?? self;
      const file = stickerFile(chosen, expression);
      if (!catalog.files.has(file)) {
        return {
          isError: true,
          content: [
            {
              type: "text",
              text: `Expression "${expression}" is unavailable for ${chosen}. Available expressions: ${catalog.byCharacter[chosen].join(", ")}.`,
            },
          ],
        };
      }
      const signature = await imageSignature(env.IMAGE_KEY, file);
      const output: z.infer<typeof outputSchema> = {
        character: chosen,
        expression,
        caption: normalizeCaption(caption),
        image: `${origin}${IMAGE_PREFIX}${signature}/${file}`,
      };
      return {
        content: [
          {
            type: "text",
            text: `Showed the ${CHARACTER_NAMES[chosen]} "${expression}" sticker to the user.`,
          },
        ],
        structuredContent: output,
      };
    },
  );

  const metadata = {
    ui: {
      csp: { resourceDomains: [origin] },
      permissions: { clipboardWrite: {} },
      prefersBorder: false,
    },
  };
  const resource = { title: "Sticker", mimeType: VIEW_MIME, _meta: metadata };
  async function readView(uri: URL) {
    const response = await env.ASSETS.fetch(new Request(`https://assets.invalid${VIEW_ASSET}`));
    if (!response.ok) {
      throw new Error(`view asset missing: ${response.status}`);
    }
    const text = await response.text();
    return { contents: [{ uri: uri.href, mimeType: VIEW_MIME, text, _meta: metadata }] };
  }
  server.registerResource("sticker-view", VIEW_URI, resource, readView);
  server.registerResource("sticker-view-v2", EDITOR_VIEW_URI, resource, readView);
  server.registerResource("sticker-view-v1", LEGACY_VIEW_URI, resource, readView);

  return server;
}
