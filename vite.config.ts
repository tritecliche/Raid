import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import {defineConfig, loadEnv, Plugin} from 'vite';

// Builds sw.js, the offline helper, with the list of files the app needs, so the
// armory opens with no signal once it has been opened online one time.
function offlineHelper(): Plugin {
  return {
    name: 'offline-helper',
    apply: 'build',
    generateBundle(_options, bundle) {
      const built = Object.keys(bundle).filter(f => !f.endsWith('.map'));
      const files = ['./', './index.html', './manifest.webmanifest',
        './icons/icon-192.png', './icons/icon-512.png', './icons/apple-touch-icon.png',
        ...built.filter(f => f !== 'index.html').map(f => './' + f)];
      const template = fs.readFileSync(path.resolve(__dirname, 'sw-template.js'), 'utf8');
      const hash = crypto.createHash('sha256').update(built.sort().join('|')).update(template);
      for (const f of ['manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png']) {
        hash.update(fs.readFileSync(path.resolve(__dirname, 'public', f)));
      }
      const version = hash.digest('hex').slice(0, 12);
      const source = template
        .replace('__VERSION__', version)
        .replace('__FILES__', JSON.stringify(files, null, 2));
      this.emitFile({type: 'asset', fileName: 'sw.js', source});
    },
  };
}

export default defineConfig(({mode}) => {
  const env = loadEnv(mode, '.', '');
  return {
    // Relative paths so the site works from GitHub Pages (tritecliche.github.io/Raid/).
    base: './',
    // GitHub Pages serves the site from the docs folder on the offline-v1 branch.
    build: {
      outDir: 'docs',
      emptyOutDir: true,
    },
    plugins: [react(), tailwindcss(), offlineHelper()],
    define: {
      'process.env.GEMINI_API_KEY': JSON.stringify(env.GEMINI_API_KEY),
    },
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modifyâfile watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
    },
  };
});
