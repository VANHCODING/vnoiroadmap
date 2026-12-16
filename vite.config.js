import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { setupPython } from './scripts/python.mjs'

// GitHub Pages serves the root index as-is. All its assets are relative to it.
export default defineConfig({
  base: './',
  publicDir: false,
  plugins: [
    react(),
    {
      name: 'pyroad-static',
      transformIndexHtml: {
        order: 'pre',
        handler(html, ctx) {
          if (!ctx.server) return html
          return html
            .replace('./site/app.js', '/src/main.jsx')
            .replace(
              /<link rel="stylesheet" href="\.\/site\/style\.css".*?>/,
              '',
            )
        },
      },
      writeBundle() {
        setupPython()
      },
    },
  ],
  build: {
    outDir: 'site',
    cssCodeSplit: false,
    assetsInlineLimit: 512 * 1024,
    chunkSizeWarningLimit: 950,
    rolldownOptions: {
      input: 'src/main.jsx',
      output: {
        entryFileNames: 'app.js',
        chunkFileNames: '[name].js',
        assetFileNames: '[name][extname]',
      },
    },
  },
})
