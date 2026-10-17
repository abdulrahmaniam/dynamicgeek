import { defineConfig } from 'vite';

export default defineConfig({
  build: {
    rollupOptions: {
      input: [
        'index.html',
        'work/index.html',
        'services/index.html',
        'studio/index.html',
        'contact/index.html',
      ],
    },
  },
});
