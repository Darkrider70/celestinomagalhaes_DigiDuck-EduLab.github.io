import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwind from '@tailwindcss/vite';
import { viteSingleFile } from 'vite-plugin-singlefile';
import path from 'node:path';

// jsPDF traz módulos opcionais (html2canvas, canvg, dompurify) que a aplicação não usa.
const stub = path.resolve(import.meta.dirname, 'src/lib/stub.ts');

export default defineConfig(({ mode }) => {
  const standalone = mode === 'standalone';
  return {
    base: './',
    plugins: [react(), tailwind(), ...(standalone ? [viteSingleFile()] : [])],
    define: { __STANDALONE__: JSON.stringify(standalone) },
    resolve: { alias: { html2canvas: stub, canvg: stub, dompurify: stub } },
    build: {
      outDir: standalone ? 'dist-standalone' : 'dist',
      copyPublicDir: !standalone,
      // Safari 15.4, Chrome 99, Edge 99 e Firefox 100 ou posteriores.
      target: ['es2020', 'safari15.4', 'chrome99', 'edge99', 'firefox100'], cssTarget: ['safari15.4', 'chrome99', 'edge99', 'firefox100'],
      assetsInlineLimit: standalone ? 100_000_000 : 2048,
      chunkSizeWarningLimit: 1500,
    },
  };
});
