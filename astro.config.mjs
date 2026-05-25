import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";

export default defineConfig({
  site: "https://regional-property-prices.pages.dev",
  integrations: [sitemap()],
  output: "static"
});
