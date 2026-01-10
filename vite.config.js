import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { nodePolyfills } from 'vite-plugin-node-polyfills'
import path from 'path'

// https://vite.dev/config/
export default defineConfig({
  resolve: {
    alias: {
      'node:async_hooks': path.resolve(__dirname, 'src/mocks/async_hooks.js'),
      'async_hooks': path.resolve(__dirname, 'src/mocks/async_hooks.js'),
    }
  },
  plugins: [
    react(), 
    tailwindcss(),
    nodePolyfills({
      // To add only specific polyfills, add them here. If no option is passed, adds all.
      include: ['path', 'stream', 'util', 'crypto', 'async_hooks', 'fs'],
      globals: {
        Buffer: true,
        global: true,
        process: true,
      },
      // Whether to polyfill `node:` protocol imports.
      protocolImports: true,
    }),
  ],
  base: "./",
})
