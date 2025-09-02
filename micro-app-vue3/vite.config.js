import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import qiankun from 'vite-plugin-qiankun';

const { name } = require('./package');

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    vue(),
    qiankun('vue3-app', {
      useDevMode: true
    })
  ],
  server: {
    port: 8084,
    cors: true,
    origin: 'http://localhost:8084'
  },
  define: {
    __VUE_OPTIONS_API__: true,
    __VUE_PROD_DEVTOOLS__: false,
  },
  build: {
    target: 'esnext',
    lib: {
      name: 'vue3App',
      entry: 'src/main.js',
      formats: ['umd'],
      fileName: 'vue3-app'
    },
    rollupOptions: {
      external: [],
      output: {
        globals: {},
      },
    },
  },
});