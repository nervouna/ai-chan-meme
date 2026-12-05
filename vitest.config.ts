import { cloudflareTest } from "@cloudflare/vitest-plugin";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [
    cloudflareTest({
      wrangler: { configPath: "./wrangler.jsonc" },
      miniflare: {
        bindings: {
          PUBLIC_ORIGIN: "https://meme.test",
          MEME_TOKEN: "test-meme-token",
          IMAGE_KEY: "test-image-key",
        },
      },
    }),
  ],
});
