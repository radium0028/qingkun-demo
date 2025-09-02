import { defineConfig } from 'vite';
import { createVuePlugin } from 'vite-plugin-vue2';
import qiankun from 'vite-plugin-qiankun';

const { name } = require('./package');

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    createVuePlugin(),
    qiankun('vue2-app', {
      useDevMode: true
    })
  ],
  server: {
    port: 8085,
    cors: true,
    origin: 'http://localhost:8085'
  },
  define: {
    __VUE_OPTIONS_API__: true,
    __VUE_PROD_DEVTOOLS__: false,
  },
  build: {
    target: 'esnext',
    lib: {
      name: 'vue2App',
      entry: 'src/main.ts',
      formats: ['umd'],
      fileName: 'vue2-app'
    },
    rollupOptions: {
      external: [],
      output: {
        globals: {},
      },
    },
  },
});
