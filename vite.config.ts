import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    watch: {
      // 后端文件由 Node 自己管理，不需要 HMR；同时忽略临时目录，
      // 避免 Windows 上 Chrome / npm 的缓存文件触发 EBUSY。
      ignored: [
        '**/server/**',
        '**/screenshots/**',
        '**/.chrome-profile*/**',
        '**/.npm-cache/**',
        '**/dist/**',
        '**/*.log',
        '**/*.tmp',
        '**/.*.tmp',
        '**/*.tmpdir/**',
        '**/.*.tmpdir/**',
        '**/.package.json*',
      ],
    },
  },
  build: {
    outDir: 'dist',
    emptyOutDir: true,
  },
});
