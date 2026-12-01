import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { viteSingleFile } from 'vite-plugin-singlefile';

// `--mode single` : tout le site dans un seul fichier HTML (à envoyer par e-mail, s'ouvre en double-clic)
export default defineConfig(({ mode }) => ({
  base: './',
  plugins: [react(), ...(mode === 'single' ? [viteSingleFile()] : [])],
  // fichier unique : images allégées (assets/img-small) pour rester léger en pièce jointe
  resolve: { alias: mode === 'single' ? [{ find: /^\.\/assets\/img\/(.*)$/, replacement: './assets/img-small/$1' }] : [] },
  build: { assetsInlineLimit: mode === 'single' ? 100_000_000 : 4096 },
}));
