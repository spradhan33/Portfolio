import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig(({ command, mode }) => {
  const isPreviewOrDev =
    command === 'serve' ||
    mode !== 'production' ||
    process.env.VERCEL_ENV === 'preview' ||
    process.env.VERCEL_ENV === 'development'

  return {
    plugins: [
      react(),
      tailwindcss(),
      {
        name: 'robots-env-meta',
        transformIndexHtml(html) {
          if (!isPreviewOrDev) return html
          return html.replace(
            '<meta name="robots" content="index, follow" />',
            '<meta name="robots" content="noindex, nofollow" />',
          )
        },
      },
    ],
  }
})
