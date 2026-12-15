import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { toolsIndex } from '../../scripts/tools-index.mjs';
import { resolve } from 'node:path';

// Design-system preview: the reference page at / and every tool in the TinyBench shell at /tools/<slug>/.
export default defineConfig({
  root: resolve(import.meta.dirname),
  plugins: [react(), toolsIndex()],
  appType: 'spa',
  build: { outDir: 'dist', emptyOutDir: true, target: 'es2022' },
  worker: { format: 'es' },
  optimizeDeps: { exclude: ['@pshetye/tools'] },
  preview: { port: 4330, strictPort: true },
  server: { port: 4330, strictPort: true },
});
