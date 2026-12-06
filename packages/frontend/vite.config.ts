import { build, defineConfig, type Plugin, type ResolvedConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { JSDOM } from 'jsdom';
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import type * as ServerEntry from './src/entry-server';

// One policy, written in netlify.toml for production.
const csp = /Content-Security-Policy = "([^"]+)"/.exec(
  readFileSync(resolve(import.meta.dirname, '../../netlify.toml'), 'utf8'),
)?.[1];
if (!csp) throw new Error('netlify.toml has no Content-Security-Policy');
// The dev server needs the React refresh inline script, HMR and the local functions.
const devCsp = csp
  .replace("script-src 'self'", "script-src 'self' 'unsafe-inline'")
  .replace("connect-src 'self'", "connect-src 'self' ws://localhost:5174 http://localhost:8888")
  .replace('; upgrade-insecure-requests', '');

// Writes the HTML of each public route into the build, for main.tsx to hydrate.
function prerender(): Plugin {
  let config: ResolvedConfig;
  return {
    name: 'prerender',
    apply: (_, env) => env.command === 'build' && !env.isSsrBuild,
    configResolved(resolved) {
      config = resolved;
    },
    async closeBundle() {
      const ssrDir = resolve(config.root, 'node_modules/.prerender');
      await build({
        configFile: config.configFile ?? false,
        mode: config.mode,
        logLevel: 'warn',
        build: { ssr: 'src/entry-server.tsx', outDir: ssrDir, emptyOutDir: true, sourcemap: false },
      });
      const server = (await import(
        pathToFileURL(resolve(ssrDir, 'entry-server.js')).href
      )) as typeof ServerEntry;
      const dist = resolve(config.root, config.build.outDir);
      const template = readFileSync(resolve(dist, 'index.html'), 'utf8');

      const oauth = new JSDOM(template);
      const head = oauth.window.document.head;
      head.querySelector('link[rel="canonical"]')?.remove();
      head.querySelectorAll('meta[property^="og:"], meta[name^="twitter:"]').forEach((meta) => {
        meta.remove();
      });
      head.querySelector('meta[name="robots"]')?.setAttribute('content', 'noindex,nofollow');
      oauth.window.document.title = 'Strava sign-in | Effortprint';
      writeFileSync(resolve(dist, 'oauth.html'), oauth.serialize());

      const sitemap = readFileSync(resolve(dist, 'sitemap.xml'), 'utf8');
      const buildDate = new Date().toISOString().slice(0, 10);
      writeFileSync(
        resolve(dist, 'sitemap.xml'),
        sitemap.replaceAll('</loc>', `</loc>\n    <lastmod>${buildDate}</lastmod>`),
      );

      for (const route of server.PRERENDERED_ROUTES) {
        const { html, metadata } = await server.render(route);
        const dom = new JSDOM(template);
        server.applyPageMetadata(dom.window.document, metadata);
        const page = dom
          .serialize()
          .replace(
            '<div id="root"></div>',
            `<div id="root" data-route="${server.BASENAME}${route}">${html}</div>`,
          );
        writeFileSync(resolve(dist, route === '/' ? 'index.html' : `${route.slice(1)}.html`), page);
      }
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [react(), prerender()],
  resolve: {
    alias: {
      '@': resolve(import.meta.dirname, './src'),
    },
  },
  server: {
    port: 5174,
    // The dev policy allows HMR on this port only.
    strictPort: true,
    open: true,
    headers: { 'Content-Security-Policy': devCsp },
  },
  preview: {
    headers: { 'Content-Security-Policy': csp },
  },
  build: {
    outDir: 'dist',
    sourcemap: true,
  },
  experimental: {
    // Images resolve against <base href>, so the prerendered and the client URLs are the same string.
    renderBuiltUrl: (filename, { hostType }) =>
      hostType === 'js' && !/\.(js|css)$/.test(filename) ? filename : { relative: true },
  },
  legacy: {
    inconsistentCjsInterop: true,
  },
  define: {
    global: 'globalThis',
  },
});
