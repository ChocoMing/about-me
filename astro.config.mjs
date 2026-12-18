import { defineConfig } from 'astro/config';

const rawSite = process.env.SITE_URL?.trim() || 'https://chocoming.github.io';
const rawBase = process.env.BASE_PATH?.trim() || '/about-me';
const normalizedBase =
  rawBase === '/' ? '/' : `/${rawBase.replace(/^\/+|\/+$/g, '')}`;

export default defineConfig({
  site: rawSite,
  base: normalizedBase,
  output: 'static',
  trailingSlash: 'ignore',
  build: {
    format: 'directory',
  },
});
