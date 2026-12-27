import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  // @components, @libraries, @pages and @sessions are defined in tsconfig.app.json.
  resolve: { tsconfigPaths: true },
  server: {
    // The browser must see the API under this site's own address: the login cookie depends on it.
    // "api" is the API container's name in local-dev/docker-compose.yml.
    proxy: { '/api': process.env.API_URL ?? 'http://api' },
  },
})
