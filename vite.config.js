import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@bklitui/ui/charts': '/src/components/charts/LineChart.jsx'
    }
  }
})
