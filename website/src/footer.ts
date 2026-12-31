import type { Footer } from "@speicherstadt/docs";
import { APP, REPO } from "./site.ts";

export const footer: Footer = {
  claim: {
    en: "Your vaporizer, in your browser.",
    de: "Dein Vaporizer, in deinem Browser.",
  },
  columns: [
    {
      title: { en: "Project", de: "Projekt" },
      links: [
        { label: { en: "Open the app", de: "App öffnen" }, href: APP },
        {
          label: { en: "Source code on GitHub", de: "Quellcode auf GitHub" },
          href: REPO,
        },
        {
          label: { en: "Docker image", de: "Docker-Image" },
          href: "https://hub.docker.com/r/tristanteu/reactive-volcano-app",
        },
      ],
    },
  ],
  legal: {
    text: {
      en: "License AGPL-3.0 · VOLCANO, VENTY, VEAZY, CRAFTY and STORZ & BICKEL are trademarks of their respective owner. Independent, unofficial project, not affiliated with Storz & Bickel GmbH.",
      de: "Lizenz AGPL-3.0 · VOLCANO, VENTY, VEAZY, CRAFTY und STORZ & BICKEL sind Marken ihrer jeweiligen Inhaber. Unabhängiges, inoffizielles Projekt ohne Verbindung zur Storz & Bickel GmbH.",
    },
    links: [],
  },
};
