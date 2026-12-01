/// <reference types="vitest/config" />
import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { quasar, transformAssetUrls } from '@quasar/vite-plugin'
import { mockApi } from './mock/api-plugin.ts'

export default defineConfig({
  plugins: [vue({ template: { transformAssetUrls } }), quasar(), mockApi()],
  resolve: {
    alias: {
      src: fileURLToPath(new URL('./src', import.meta.url)),
      'material-icons.css': fileURLToPath(
        new URL('./node_modules/@quasar/extras/exports/material-icons/material-icons.css', import.meta.url),
      ),
    },
  },
  test: {
    environment: 'jsdom',
    include: ['tests/**/*.spec.ts', 'src/**/*.spec.ts'],
  },
})
