import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

function siteUrlHtmlPlugin(siteUrl) {
  return {
    name: 'inject-site-url',
    transformIndexHtml(html) {
      return html.replace(/__SITE_URL__/g, siteUrl);
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const rawSiteUrl =
    env.VITE_SITE_URL ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : '');
  const siteUrl = rawSiteUrl.trim().replace(/\/+$/, '');

  return {
    plugins: [react(), tailwindcss(), siteUrlHtmlPlugin(siteUrl)],
    server: {
      watch: {
        ignored: [
          '**/public/media/montage/**',
          '**/public media montage/**',
          '**/public media photographe/**',
        ],
      },
    },
  };
});
