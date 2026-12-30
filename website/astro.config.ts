// docs/ as a website at https://firsttris.github.io/reactive-volcano-app/docs/; most of it comes from
// @speicherstadt/docs (Speicherstadt/bausteine). .github/workflows/build.yml builds it and publishes
// it next to the app.
import { docsConfig } from "@speicherstadt/docs";
import { defineConfig } from "astro/config";
import { footer } from "./src/footer.ts";
import { movedAnchors } from "./src/moved-anchors.ts";
import { nav } from "./src/nav.ts";
import {
  DESCRIPTION,
  LANGUAGES,
  REPO,
  SITE,
  structuredData,
} from "./src/site.ts";

// The preview picture of a shared link (docs/social-preview.png, scripts/social-preview)
const preview = [
  ["og:image:width", "1280"],
  ["og:image:height", "640"],
  [
    "og:image:alt",
    "Reactive Volcano App: control screens for the Volcano Hybrid, Venty and Crafty in the browser",
  ],
] as const;

export default defineConfig(
  docsConfig({
    // With the path: the app is at /reactive-volcano-app/, the docs below it
    site: SITE,
    title: "Reactive Volcano App",
    description: DESCRIPTION,
    languages: LANGUAGES,
    // The app's orange (src/css/main.css --primary); as text 5.2:1 on white, 9.3:1 on black
    accent: { light: "#c2410c", dark: "#fb923c", button: true },
    repo: REPO,
    nav,
    // Anchors like on GitHub, as the old website made them (#crafty--crafty)
    anchors: "unicode",
    // Old anchors whose section is gone: tables of contents (the website has its own) and the parts of
    // the overview that repeated the start page and the architecture page
    movedAnchors,
    footer,
    // What the old site served from docs/
    files: ["*.png", "assets/icon.svg", "assets/favicon.png"],
    pictures: ["screenshot-*.png", "hero.png"],
    previewImage: "social-preview.png",
    structuredData,
    starlight: {
      logo: { src: "../docs/assets/icon.svg" },
      head: preview.map(([property, content]) => ({
        tag: "meta",
        attrs: { property, content },
      })),
      customCss: ["./src/styles/start.css"],
    },
  })
);
