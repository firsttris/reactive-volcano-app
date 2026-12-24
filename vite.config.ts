import { paraglideVitePlugin } from "@inlang/paraglide-js";
import solid from "@solidjs/vite-plugin";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  build: {
    // The first browsers with CSS cascade layers. Tailwind puts every style
    // into one, so older browsers would show the app without any styling.
    target: ["chrome99", "edge99", "firefox97", "safari15.4"],
  },
  plugins: [
    // messages/{en,de}.json → src/paraglide (typed message functions). No
    // backend: the language chosen in the settings, else the one of the browser,
    // English otherwise. Keep in step with the "i18n" script in package.json.
    paraglideVitePlugin({
      project: "./project.inlang",
      outdir: "./src/paraglide",
      // Paraglide 2's default: one module per locale in the dev server and tests (a few requests),
      // one per message in production builds (tree shaking). v3 would serve virtual modules only Vite
      // can resolve.
      outputStructure:
        process.env.NODE_ENV === "production"
          ? "message-modules"
          : "locale-modules",
      strategy: ["localStorage", "preferredLanguage", "baseLocale"],
    }),
    solid(),
    tailwindcss(),
    VitePWA({
      // UpdatePrompt activates new versions, asking first while connected
      registerType: "prompt",
      // The globPatterns below already cover the icons
      includeManifestIcons: false,
      // Icons are rendered from scripts/icons/icon.svg: bun run icons
      manifest: {
        name: "Reactive Volcano App",
        short_name: "Volcano App",
        description:
          "Control Storz & Bickel vaporizers (Volcano Hybrid, Venty, Veazy, Crafty) via Web Bluetooth",
        lang: "en",
        display: "standalone",
        // Matches the dark theme, so the splash screen does not flash white
        theme_color: "#09090b",
        background_color: "#09090b",
        categories: ["utilities", "lifestyle"],
        icons: [
          {
            src: "pwa-192x192.png",
            sizes: "192x192",
            type: "image/png",
            purpose: "any",
          },
          {
            src: "pwa-512x512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "any",
          },
          {
            src: "maskable-512x512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "maskable",
          },
        ],
        // Shown in the richer install dialog on Android
        screenshots: [
          {
            src: "screenshots/control.png",
            sizes: "1082x2202",
            type: "image/png",
            form_factor: "narrow",
            label: "Temperature control",
          },
          {
            src: "screenshots/workflows.png",
            sizes: "1082x2202",
            type: "image/png",
            form_factor: "narrow",
            label: "Workflows",
          },
        ],
      },
      workbox: {
        // Fonts belong to the offline copy. Screenshots, the 512 px icons and
        // the Apple touch icon are only read when installing, which needs a
        // connection anyway (pwa-192x192.png stays: notifications use it)
        globPatterns: ["**/*.{js,css,html,svg,png,ico}", "**/*latin*.woff2"],
        // The documentation website is published next to the app under /docs/
        // (build.yml); it is not an app route, so the service worker must not
        // answer it with the app's index.html
        navigateFallbackDenylist: [/\/docs\//],
        globIgnores: [
          "screenshots/**",
          "*-512x512.png",
          "apple-touch-icon.png",
        ],
      },
    }),
  ],
});
