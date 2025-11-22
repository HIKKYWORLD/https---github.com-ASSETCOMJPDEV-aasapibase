import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  base: process.env.NODE_ENV === 'production' ? '/apibase/' : './',
  plugins: [react()],
  build: {
    outDir: 'dist/apibase',
    emptyOutDir: true
  },
  server: {
    proxy: {
      "/api": {
        target: "https://dev.assetapps.net",
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, "/api"),
      },
    },
  },
});
