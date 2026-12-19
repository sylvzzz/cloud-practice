import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes("/src/data/questions/")) {
            return "questions-" + id.split("/").at(-1)?.replace(".json", "");
          }
          if (id.endsWith("/src/data/pt-content.json"))
            return "portuguese-content";
          if (id.includes("/src/data/")) return "learning-content";
        },
      },
    },
  },
});
