import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://me.chocoming.cc',
  base: '/',
  output: 'static',
  trailingSlash: 'ignore',
  build: {
    format: 'directory',
  },
});
