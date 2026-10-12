import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react-swc";
import { defineConfig, type ProxyOptions } from "vite";

// onepieceapi.com sends no CORS headers, so the browser talks to our own
// origin and we forward the request (vercel.json does the same in production).
const proxy: Record<string, ProxyOptions> = {
  "/api/onepiece": {
    target: "https://www.onepieceapi.com",
    changeOrigin: true,
    rewrite: (path) => path.replace(/^\/api\/onepiece/, "/api"),
  },
};

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: { proxy },
  preview: { proxy },
});
