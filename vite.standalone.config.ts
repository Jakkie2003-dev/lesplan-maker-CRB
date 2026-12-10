import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';
import {viteSingleFile} from 'vite-plugin-singlefile';

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    viteSingleFile({removeViteModuleLoader: true}),
    {
      name: 'copy-standalone-template-to-public',
      apply: 'build',
      closeBundle(error?: Error) {
        if (error) return;
        const built = path.resolve(__dirname, 'dist-standalone/standalone-entry.html');
        const publicDir = path.resolve(__dirname, 'public');
        const dest = path.resolve(publicDir, 'standalone-template.html');
        if (fs.existsSync(built)) {
          fs.mkdirSync(publicDir, {recursive: true});
          fs.copyFileSync(built, dest);
        }
      },
    },
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, '.'),
    },
  },
  build: {
    outDir: 'dist-standalone',
    emptyOutDir: true,
    copyPublicDir: false,
    cssCodeSplit: false,
    assetsInlineLimit: 100000000,
    rollupOptions: {
      input: path.resolve(__dirname, 'standalone-entry.html'),
    },
  },
});
