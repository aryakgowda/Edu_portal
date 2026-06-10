import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// During development the React dev server runs on :5173 and proxies any
// request beginning with /api to the Express backend on :5000.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      "/api": "http://localhost:5000",
    },
  },
});
