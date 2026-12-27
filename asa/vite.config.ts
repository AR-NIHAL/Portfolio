import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      output: {
        // Keep the reusable Three engine separate from the room and React renderer.
        manualChunks(id) {
          if (id.includes('/node_modules/three/build/')) return 'three'
        },
      },
    },
    chunkSizeWarningLimit: 800,
  },
})
