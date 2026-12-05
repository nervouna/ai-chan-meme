import { cloudflareTest } from "@cloudflare/vitest-plugin";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [
    cloudflareTest({
      wrangler: { configPath: "./wrangler.jsonc" },
      miniflare: {
        bindings: {
          MEME_TOKEN: "test-meme-token-0123456789abcdef0123",
          IMAGE_KEY: "test-image-key-0123456789abcdef01234",
        },
      },
    }),
  ],
});
