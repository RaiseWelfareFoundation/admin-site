import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

/** The API's address when it is not the site's own. A wrong one would only show later, as a site without data. */
function checkApiAddress(address: string | undefined) {
  if (!address) return
  const isRight = /^(https:\/\/[^/?#\s]+|http:\/\/localhost(:\d+)?)$/.test(address)
  if (!isRight) throw new Error('VITE_API_URL must be like https://api.example.org: with https, and nothing after the name, not even a slash.')
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  checkApiAddress(loadEnv(mode, process.cwd(), 'VITE_API_URL').VITE_API_URL)
  return {
    plugins: [react(), tailwindcss()],
    // @components, @libraries, @pages and @sessions are defined in tsconfig.app.json.
    resolve: { tsconfigPaths: true },
    server: {
      // The browser must see the API under this site's own address: the login cookie depends on it.
      // "api" is the API container's name in local-dev/docker-compose.yml.
      // API_URL comes from .env or from the command, which wins.
      proxy: { '/api': loadEnv(mode, process.cwd(), 'API_URL').API_URL || 'http://api' },
    },
  }
})
