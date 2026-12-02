import { defineConfig } from "drizzle-kit";

export default defineConfig({
  dialect: "sqlite",
  schema: "./src/db/schema.ts",
  out: "./drizzle",
  casing: "snake_case",
  // Only used by drizzle-kit studio
  dbCredentials: { url: "./data/demo.sqlite" },
});
