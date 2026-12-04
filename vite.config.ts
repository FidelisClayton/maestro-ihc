import path from "node:path"
import tailwindcss from "@tailwindcss/vite"
import react from "@vitejs/plugin-react"
import { defineConfig } from "vite"

export default defineConfig({
  base: "./",
  plugins: [react(), tailwindcss()],
  resolve: { alias: { "~": path.resolve(import.meta.dirname, "src") } },
  build: { rollupOptions: { input: { home: path.resolve(import.meta.dirname, "index.html"), app: path.resolve(import.meta.dirname, "app.html"), deck: path.resolve(import.meta.dirname, "deck.html") } } },
  server: { allowedHosts: [".ts.net"] },
})
