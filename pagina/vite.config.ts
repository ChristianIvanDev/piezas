/// <reference types="vitest/config" />
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

// GitHub Pages no deja poner cabeceras, así que la política va como <meta>, y solo en la versión publicada.
const CSP = [
  "default-src 'none'",
  "script-src 'self'",
  "connect-src 'self'",
  "style-src 'self'",
  "font-src 'self'",
  "img-src 'self'",
  "base-uri 'none'",
  "form-action 'none'",
].join('; ');

const politica = (): Plugin => ({
  name: 'politica-de-contenido',
  apply: 'build',
  transformIndexHtml: () => [{ tag: 'meta', attrs: { 'http-equiv': 'Content-Security-Policy', content: CSP }, injectTo: 'head-prepend' }],
});

export default defineConfig({
  base: './',
  plugins: [react(), politica()],
  server: { fs: { allow: ['..'] } },
  build: { sourcemap: false, assetsInlineLimit: 0 },
  test: { environment: 'node', include: ['../pruebas/**/*.test.ts'], testTimeout: 60_000, hookTimeout: 60_000 },
});
