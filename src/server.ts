import { McpServer } from "@modelcontextprotocol/server";
import { z } from "zod";
import { imageSignature } from "./auth.js";
import {
  CHARACTER_NAMES,
  CHARACTERS,
  type Character,
  EXPRESSIONS,
  MOODS,
  stickerFile,
} from "./catalog.js";
import {
  IMAGE_PREFIX,
  SERVER_NAME,
  SERVER_VERSION,
  TOOL_NAME,
  VIEW_ASSET,
  VIEW_MIME,
  VIEW_URI,
} from "./meta.js";

const MAX_CAPTION_LENGTH = 40;

function otherCharacter(self: Character): Character {
  return self === "claude" ? "gpt" : "claude";
}

export function serverInstructions(self: Character): string {
  return `${CHARACTER_NAMES[self]} chibi stickers for your chat replies. Send one with ${TOOL_NAME} in most conversational replies: whenever the reply carries an opinion, an emotion or a reaction (a verdict, a recommendation, a pushback, good or bad news, a greeting, thanks, banter, a small win). One per reply; back-to-back replies may each have one. Skip it only for errors, security warnings, confirmations of risky actions, serious or personal topics, and when the user is frustrated or in a hurry.`;
}

export function toolDescription(self: Character): string {
  const other = otherCharacter(self);
  return [
    `Show the user a chibi ${CHARACTER_NAMES[self]} sticker with a short Chinese caption, as your own reaction. In this chat you are ${CHARACTER_NAMES[self]}; set character to "${other}" (${CHARACTER_NAMES[other]}) only when the conversation is about that other AI, for comic effect.`,
    "",
    "When: send one in most conversational replies. Any reply that carries an opinion, an emotion or a reaction qualifies: a verdict on the user's idea, a recommendation, a pushback, good or bad news, a greeting, thanks, banter, a joke, a finished task or a small win. At most one per reply; stickers in back-to-back replies are fine, so vary the expression. The sticker goes with your text reply and never replaces it. Skip it only with errors, security warnings, confirmations of risky actions, serious or personal topics, or when the user is frustrated or in a hurry. Otherwise, when unsure, send one.",
    "",
    'Pick the expression by the mood of your stance, not the topic. The caption is the punchline of your stance in your own first person, not a summary of the reply: at most two lines of about eight characters each, with "\\n" between lines. Self-deprecation about being an AI lands well; mocking the user or third parties does not.',
    "",
    "Expressions:",
    ...EXPRESSIONS.map((expression) => {
      const { look, use } = MOODS[expression];
      return `- ${expression}: ${look}; ${use}`;
    }),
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

const outputSchema = z.object({
  character: z.enum(CHARACTERS),
  expression: z.enum(EXPRESSIONS),
  caption: z.string(),
  image: z.string(),
});

// `origin` is the Worker's own origin as the client reached it, used for image URLs and the view CSP.
export function createServer(env: Env, self: Character, origin: string): McpServer {
  const server = new McpServer(
    { name: SERVER_NAME, version: SERVER_VERSION },
    { instructions: serverInstructions(self) },
  );

  server.registerTool(
    TOOL_NAME,
    {
      title: "Show sticker",
      description: toolDescription(self),
      inputSchema: z.object({
        expression: z.enum(EXPRESSIONS).describe("The sticker, picked by the mood of your stance."),
        caption: z
          .string()
          .min(1)
          .max(MAX_CAPTION_LENGTH)
          .describe(
            'Chinese punchline in your own first person: at most two lines of about eight characters, "\\n" between lines.',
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

  server.registerResource(
    "sticker-view",
    VIEW_URI,
    { title: "Sticker", mimeType: VIEW_MIME },
    async (uri) => {
      const response = await env.ASSETS.fetch(new Request(`https://assets.invalid${VIEW_ASSET}`));
      if (!response.ok) {
        throw new Error(`view asset missing: ${response.status}`);
      }
      return {
        contents: [
          {
            uri: uri.href,
            mimeType: VIEW_MIME,
            text: await response.text(),
            _meta: {
              ui: { csp: { resourceDomains: [origin] }, prefersBorder: false },
            },
          },
        ],
      };
    },
  );

  return server;
}
