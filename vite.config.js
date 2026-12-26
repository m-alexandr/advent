import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { viteSingleFile } from 'vite-plugin-singlefile';

// Сайт собирается в один самодостаточный docs/index.html:
// скрипты, стили и шрифты встроены внутрь, поэтому файл открывается
// и по двойному клику с диска, и на GitHub Pages в подпапке репозитория.
export default defineConfig({
  base: './',
  plugins: [react(), viteSingleFile()],
  build: {
    outDir: 'docs',
    emptyOutDir: true,
    // Встраиваем шрифты в CSS как data:URL, чтобы не было внешних файлов.
    assetsInlineLimit: 100_000_000,
    cssCodeSplit: false,
  },
});
