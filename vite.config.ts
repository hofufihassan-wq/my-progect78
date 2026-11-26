import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { fileURLToPath, URL } from 'node:url'

export default defineConfig({
  base: './',
  plugins: [vue()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url))
    }
  },
  build: {
    target: 'es2022',
    sourcemap: false,
    chunkSizeWarningLimit: 900,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('@codemirror') || id.includes('codemirror')) {
            return 'codemirror'
          }
          if (id.includes('@vue/compiler-sfc')) {
            return 'vue-sfc-compiler'
          }
          if (id.includes('acorn')) {
            return 'acorn-parser'
          }
          if (id.includes('lucide-vue-next')) {
            return 'icons'
          }
          if (id.includes('node_modules')) {
            return 'vendor'
          }
        }
      }
    }
  }
})
