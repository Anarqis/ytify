<<<<<<< HEAD
import { defineConfig, PluginOption, loadEnv } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';
import solidPlugin from 'vite-plugin-solid';
import autoprefixer from 'autoprefixer';
import postcssJitProps from 'postcss-jit-props';
import OpenProps from 'open-props';
import { resolve } from 'path';
import { readdirSync } from 'fs';
import path from 'path';

// Backend URLs per environment
const BACKEND_URLS = {
  production: ['https://api.music.ml4-lab.com'],
  development: ['https://api.ytify.ml4-lab.com', 'https://ytify-zeta.vercel.app'],
};

// Eruda injector for development debugging
const injectEruda = (serve: boolean): PluginOption | PluginOption[] => serve ? ({
  name: 'erudaInjector',
  transformIndexHtml: html => ({
    html,
    tags: [
      {
        tag: 'script',
        attrs: { src: '/node_modules/eruda/eruda' },
        injectTo: 'body-prepend'
      },
      {
        tag: 'script',
        injectTo: 'body-prepend',
        children: 'eruda.init()'
=======
import { defineConfig, PluginOption } from "vite";
import solid from "@solidjs/vite-plugin";
import autoprefixer from "autoprefixer";
import { createHash } from "node:crypto";
import {
  existsSync,
  readdirSync,
  readFileSync,
  statSync,
  writeFileSync,
} from "node:fs";
import path, { resolve } from "node:path";

const pkg = JSON.parse(
  readFileSync(resolve(import.meta.dirname, "./package.json"), "utf-8"),
);

const localesDir = resolve(import.meta.dirname, "./src/locales");

export default defineConfig(({ command }) => ({
  base: process.env.VITE_BASE_PATH || "/",
  define: {
    Locales: existsSync(localesDir)
      ? readdirSync(localesDir).map((file) => file.slice(0, 2))
      : [],
    Build: JSON.stringify("v" + pkg.version),
  },
  server: {
    port: 3000,
  },
  build: {
    target: "esnext",
    assetsInlineLimit: 0,
  },
  resolve: {
    alias: {
      "@stores": path.resolve(import.meta.dirname, "./src/store.ts"),
      "@config": path.resolve(import.meta.dirname, "./src/config.ts"),
      "@utils": path.resolve(import.meta.dirname, "./src/utils.ts"),
      "@modules": path.resolve(import.meta.dirname, "./src/modules"),
      "@components": path.resolve(import.meta.dirname, "./src/components"),
      "@features": path.resolve(import.meta.dirname, "./src/features"),
    },
  },
  plugins: [
    solid({ start: false, diagnostics: true }),
    apiMiddleware(command === "serve"),
    pwaPlugin(command === "build"),
  ],
  css: {
    postcss: {
      plugins: [autoprefixer()],
    },
  },
}));

const STATIC_PRECACHE_ALLOWLIST = new Set([
  "index.html",
  "404.html",
  "manifest.webmanifest",
  "remixicon.woff2",
  "logo/icon.svg",
  "logo/x192.png",
  "logo/x512.png",
  "shortcut-icons/memories-fill.png",
  "shortcut-icons/heart-fill.png",
  "shortcut-icons/calendar-schedule-fill.png",
]);

function collectFiles(dir: string, prefix = ""): string[] {
  if (!existsSync(dir)) return [];
  const entries = readdirSync(dir);
  const files: string[] = [];
  for (const entry of entries) {
    const full = path.join(dir, entry);
    const rel = prefix ? `${prefix}/${entry}` : entry;
    if (statSync(full).isDirectory()) {
      files.push(...collectFiles(full, rel));
    } else {
      files.push(rel);
    }
  }
  return files;
}

function shouldPrecache(relPath: string): boolean {
  if (STATIC_PRECACHE_ALLOWLIST.has(relPath)) return true;
  if (/^assets\/.*\.(js|css|svg|woff2|webp|png)$/.test(relPath)) return true;
  return false;
}

function buildServiceWorker(outDir: string, base: string): void {
  const normalizedBase = base.endsWith("/") ? base : `${base}/`;
  const relFiles = collectFiles(outDir).filter(shouldPrecache).sort();

  const hash = createHash("sha256");
  for (const rel of relFiles) {
    hash.update(rel);
    hash.update(readFileSync(path.join(outDir, rel)));
  }
  const cacheName = `ytify-${hash.digest("hex").slice(0, 12)}`;
  const precacheUrls = relFiles.map((rel) => `${normalizedBase}${rel}`);

  const swCode = `const CACHE_NAME = ${JSON.stringify(cacheName)};
const BASE = ${JSON.stringify(normalizedBase)};
const PRECACHE_URLS = ${JSON.stringify(precacheUrls)};
const PRECACHE_SET = new Set(PRECACHE_URLS);
const INDEX_URL = BASE + "index.html";

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) =>
      cache.addAll(PRECACHE_URLS.map((url) => new Request(url, { cache: "reload" })))
    )
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "SKIP_WAITING") {
    self.skipWaiting();
  }
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET" || req.headers.has("range")) return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  if (
    url.pathname.startsWith(BASE + "api/") ||
    url.pathname === BASE + "ss" ||
    url.pathname.startsWith(BASE + "ss/")
  ) {
    return;
  }

  if (req.mode === "navigate") {
    event.respondWith(
      caches.match(INDEX_URL).then((cached) => cached || fetch(req))
    );
    return;
  }

  if (!PRECACHE_SET.has(url.pathname)) return;

  event.respondWith(
    caches.match(url.pathname).then((cached) => cached || fetch(req))
  );
});
`;

  writeFileSync(path.join(outDir, "sw.js"), swCode, "utf-8");
  const totalBytes = relFiles.reduce(
    (sum, rel) => sum + statSync(path.join(outDir, rel)).size,
    0,
  );
  console.log(
    `[pwa] emitted sw.js (${cacheName}): ${relFiles.length} precached files (${(totalBytes / 1024).toFixed(1)} KB)`,
  );
}

const pwaPlugin = (enabled: boolean): PluginOption => {
  if (!enabled) return [];
  let root = process.cwd();
  let base = "/";
  let outDir = "";

  return {
    name: "ytify-pwa",
    apply: "build",
    configResolved(config) {
      root = config.root;
      base = config.base;
      outDir = path.resolve(root, config.build.outDir || "dist");
    },
    closeBundle() {
      if (this.environment?.name === "ssr") return;
      const resolvedOutDir = path.resolve(
        root,
        this.environment?.config.build.outDir || outDir,
      );
      if (existsSync(path.join(resolvedOutDir, "index.html"))) {
        buildServiceWorker(resolvedOutDir, base);
>>>>>>> upstream/main
      }
    },
  };
};

<<<<<<< HEAD
export default defineConfig(({ command, mode }) => {
  // Load env file based on `mode` in the current working directory.
  const env = loadEnv(mode, process.cwd(), '');
  const ENV = env.YTIFY_ENV || mode || 'development';
  const isProduction = ENV === 'production';

  return {
    base: env.VITE_BASE_PATH || '/',
    define: {
      Locales: readdirSync(resolve(__dirname, './src/locales')).map(file => file.slice(0, 2)),
      Build: JSON.stringify('v' + require('./package.json').version),
      Backend: JSON.stringify(BACKEND_URLS[ENV as keyof typeof BACKEND_URLS] || BACKEND_URLS.development),
      __DEV__: JSON.stringify(!isProduction),
      __ENV__: JSON.stringify(ENV),
      __ENABLE_EXPERIMENTAL__: JSON.stringify(env.VITE_ENABLE_EXPERIMENTAL === 'true'),
      __ENABLE_SPOTIFY__: JSON.stringify(env.VITE_ENABLE_SPOTIFY === 'true'),
      __ENABLE_DEEZER__: JSON.stringify(env.VITE_ENABLE_DEEZER === 'true'),
      __ENABLE_SOUNDCLOUD__: JSON.stringify(env.VITE_ENABLE_SOUNDCLOUD === 'true'),
    },
    resolve: {
      alias: {
        '@components': path.resolve(__dirname, './src/components'),
        '@lib': path.resolve(__dirname, './src/lib'),
      },
    },
    build: {
      target: 'es2020',
      minify: 'terser',
      terserOptions: {
        compress: {
          drop_console: isProduction,
          drop_debugger: isProduction,
          pure_funcs: isProduction ? ['console.log', 'console.debug'] : [],
          passes: 2,
        },
        mangle: {
          safari10: true,
        },
        format: {
          comments: false,
        },
      },
      rollupOptions: {
        output: {
          manualChunks: (id) => {
            // Vendor chunks
            if (id.includes('node_modules')) {
              if (id.includes('solid-js')) {
                return 'vendor-solid';
              }
              if (id.includes('workbox')) {
                return 'vendor-workbox';
              }
              return 'vendor';
            }
            // Feature chunks (already lazy loaded, but ensure proper naming)
            if (id.includes('/src/features/Player')) {
              return 'feature-player';
            }
            if (id.includes('/src/features/Settings')) {
              return 'feature-settings';
            }
            if (id.includes('/src/features/Home')) {
              return 'feature-home';
            }
          },
          chunkFileNames: 'assets/[name]-[hash].js',
          entryFileNames: 'assets/[name]-[hash].js',
          assetFileNames: 'assets/[name]-[hash].[ext]',
        },
      },
      reportCompressedSize: true,
      chunkSizeWarningLimit: 500,
    },
    plugins: [
      solidPlugin(),
      injectEruda(command === 'serve'),
      VitePWA({
        manifest: {
          short_name: isProduction ? 'ML4 Music' : 'ML4 Dev',
          name: isProduction ? 'ML4 Music Player' : 'ML4 Music [DEV]',
          description: isProduction 
            ? 'Premium music streaming by ML4-Lab. Stream audio from YouTube, Spotify, Deezer and more.'
            : 'Development version of ML4 Music with experimental features.',
          icons: [
            {
              src: 'logo192.png',
              type: 'image/png',
              sizes: '192x192',
              purpose: 'any maskable'
            },
            {
              src: 'logo512.png',
              type: 'image/png',
              sizes: '512x512',
              purpose: 'any maskable'
            },
            {
              src: 'monochrome.png',
              type: 'image/png',
              sizes: '512x512',
              purpose: 'monochrome'
            },
            {
              src: 'logo512.png',
              type: 'image/png',
              sizes: '44x44',
              purpose: 'any'
            }
          ],
          shortcuts: [
            {
              name: 'History',
              url: '/?collection=history',
              icons: [{ src: 'memories-fill.png', sizes: '192x192' }]
            },
            {
              name: 'Favorites',
              url: '/?collection=favorites',
              icons: [{ src: 'heart-fill.png', sizes: '192x192' }]
            },
            {
              name: 'Listen Later',
              url: '/?collection=listenLater',
              icons: [{ src: 'calendar-schedule-fill.png', sizes: '192x192' }]
            }
          ],
          start_url: '/',
          display: 'standalone',
          theme_color: 'black',
          background_color: 'black',
          share_target: {
            action: '/',
            method: 'GET',
            params: { title: 'title', text: 'text', url: 'url' }
          }
        },
        // Use custom service worker with advanced caching strategies
        strategies: 'injectManifest',
        srcDir: 'src/lib/workers',
        filename: 'sw-custom.ts',
        injectManifest: {
          maximumFileSizeToCacheInBytes: 5 * 1024 * 1024, // 5MB max file size
          globPatterns: ['**/*.{js,css,html,woff2,webp,png,svg,ico}'],
        },
        devOptions: {
          enabled: true,
          type: 'module',
        },
        disable: command !== 'build',
        includeAssets: ['*.woff2', 'ytify_banner.webp']
      })
    ],
    css: {
      postcss: {
        plugins: [
          autoprefixer(),
          postcssJitProps(OpenProps)
        ]
      }
    }
  };
});
=======
const apiMiddleware = (serve: boolean): PluginOption =>
  serve
    ? {
        name: "api-middleware",
        configureServer(server) {
          const endpoints = [
            "album",
            "artist",
            "catalog",
            "channel",
            "cron",
            "featured",
            "gallery",
            "playlist",
            "recommend",
            "search",
            "search-albums",
            "music-search-suggestions",
            "search-suggestions",
            "similar",
            "songdata",
            "stream-gate",
            "subfeed",
            "sync",
            "syncHash",
            "hash",
            "library",
          ];
          server.middlewares.use(async (req, res, next) => {
            const url = new URL(req.url || "", "http://localhost");
            const reqPath = url.pathname
              .replace(/^\/api\//, "")
              .replace(/^\//, "");

            const isKnownEndpoint =
              endpoints.some(
                (ep) => reqPath === ep || reqPath.startsWith(`${ep}/`),
              ) || req.url?.startsWith("/api/");

            if (isKnownEndpoint) {
              const { createLocalAdapter } = await server.ssrLoadModule(
                "./src/backend/localAdapter.ts",
              );
              const adapter = createLocalAdapter();
              return adapter(req, res);
            } else {
              next();
            }
          });
        },
      }
    : [];
>>>>>>> upstream/main
