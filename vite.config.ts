import { rmSync } from 'node:fs';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv, type Plugin } from 'vite';

/**
 * WhatsApp and Instagram only show a share picture with a full URL. Vercel
 * gives us the production domain at build time; set VITE_SITE_URL to override.
 */
function siteUrl(mode: string): Plugin {
  const env = loadEnv(mode, process.cwd(), '');
  const vercel = env.VERCEL_PROJECT_PRODUCTION_URL;
  const url = (env.VITE_SITE_URL || (vercel ? `https://${vercel}` : '')).replace(/\/$/, '');
  return {
    name: 'kaze-site-url',
    transformIndexHtml: (html) => html.replaceAll('__SITE_URL__', url),
  };
}

/** Original supplier photos sit in public/ for the image script. Never publish them. */
function dropRawPhotos(): Plugin {
  return {
    name: 'kaze-drop-raw-photos',
    apply: 'build',
    closeBundle: () => rmSync('dist/products/raw', { recursive: true, force: true }),
  };
}

export default defineConfig(({ mode }) => ({
  plugins: [react(), tailwindcss(), siteUrl(mode), dropRawPhotos()],
}));
