// Importing Modules/Packages
import { createHtmlPlugin } from 'vite-plugin-html';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  base: '/',
  // test: {
  //   environment: "jsdom",
  //   globals: true,
  //   setupFiles: "./src/setupTests.js"
  // },
  plugins: [
    tailwindcss(),
    react(),
    createHtmlPlugin({ minify: true }),
    VitePWA({
      strategies: 'generateSW',
      srcDir: 'public',
      filename: 'sw.js',
      injectRegister: 'script',
      registerType: 'prompt',
      devOptions: { enabled: true, type: 'module' },
      workbox: {
        skipWaiting: true,
        clientsClaim: true,
        // runtimeCaching: [
        //   {
        //     urlPattern: ({ url }) => url.pathname.startsWith('/api/'),
        //     handler: 'NetworkFirst',
        //     options: {
        //       cacheName: 'api-cache',
        //       networkTimeoutSeconds: 3
        //     }
        //   }
        // ]
      },
      manifest: {
        id: "/",
        name: "LensAssembly",
        short_name: "LensAssembly",
        start_url: "/",
        display: "standalone",
        description: "Welcome to LensAssembly!",
        background_color: "#000",
        theme_color: "red",
        orientation: "portrait-primary",
        icons: [
          {
            src: '/manifest_Icons/Central-Nexus-Vault-Icon-72X72.png',
            sizes: "72x72",
            type: "image/png"
          },
          {
            src: '/manifest_Icons/Central-Nexus-Vault-Icon-96X96.png',
            sizes: "96x96",
            type: "image/png"
          },
          {
            src: '/manifest_Icons/Central-Nexus-Vault-Icon-128X128.png',
            sizes: "128x128",
            type: "image/png"
          },
          {
            src: '/manifest_Icons/Central-Nexus-Vault-Icon-144X144.png',
            sizes: "144x144",
            type: "image/png"
          },
          {
            src: '/manifest_Icons/Central-Nexus-Vault-Icon-152X152.png',
            sizes: "152x152",
            type: "image/png"
          },
          {
            src: '/manifest_Icons/Central-Nexus-Vault-Icon-192X192.png',
            sizes: "192x192",
            type: "image/png"
          },
          {
            src: '/manifest_Icons/Central-Nexus-Vault-Icon-384X384.png',
            sizes: "384x384",
            type: "image/png"
          },
          {
            src: '/manifest_Icons/Central-Nexus-Vault-Icon-512X512.png',
            sizes: "512x512",
            type: "image/png"
          }
        ]
      }
    })
  ],
  server: {
    open: true,
    port: 7000
  }
})