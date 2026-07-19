import { defineConfig } from 'vite';

export default defineConfig({
  // 构建配置
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    sourcemap: false,
    minify: 'esbuild',
    rollupOptions: {
      output: {
        manualChunks: {
          'game-core': [
            './js/core/Game.js',
            './js/core/GameLoop.js',
            './js/core/Canvas.js'
          ]
        }
      }
    }
  },
  
  // 开发服务器配置
  server: {
    port: 3000,
    open: true
  },
  
  // 资源处理
  assetsInclude: ['**/*.png', '**/*.jpg', '**/*.mp3', '**/*.wav', '**/*.json'],
  
  // Base路径
  base: './'
});
