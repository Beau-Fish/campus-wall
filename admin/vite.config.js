import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// https://vite.dev/config/
export default defineConfig({
  plugins: [vue()],
  server: {
    proxy: {
      '/v1': {
        target: 'http://your-server-ip:3000',  // 替换为实际服务器地址
        changeOrigin: true,
      },
    },
  },
})
