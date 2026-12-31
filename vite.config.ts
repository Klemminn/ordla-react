import { writeFileSync } from "node:fs";
import react from "@vitejs/plugin-react";
import type { Plugin } from "vite";
import { defineConfig } from "vitest/config";

/** Lets the local /curate.html page save its marks. Never part of the build. */
const saveRejected: Plugin = {
  name: "save-rejected-words",
  apply: "serve",
  configureServer(server) {
    server.middlewares.use("/__rejected", (req, res) => {
      if (req.method !== "POST") {
        res.statusCode = 405;
        return res.end();
      }
      let body = "";
      req.on("data", (chunk) => (body += chunk));
      req.on("end", () => {
        const words = body.split(/\s+/).filter((w) => /^\p{Ll}{5,7}$/u.test(w));
        writeFileSync("words/rejected.txt", [...new Set(words)].sort().join("\n") + "\n");
        res.statusCode = 204;
        res.end();
      });
    });
  },
};

export default defineConfig({
  plugins: [react(), saveRejected],
  build: { outDir: "build" },
  server: { watch: { ignored: ["**/words/rejected.txt"] } },
  test: { include: ["src/**/*.test.ts"] },
});
