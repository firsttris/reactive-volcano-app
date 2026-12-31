/** What the website says about itself, for astro.config.ts, the content collection and the check. */
export const SITE = "https://firsttris.github.io/reactive-volcano-app/docs";
export const APP = "https://firsttris.github.io/reactive-volcano-app/";
export const REPO = "https://github.com/firsttris/reactive-volcano-app";

export const LANGUAGES = { en: "English", de: "Deutsch" };

export const DESCRIPTION =
  "Control compatible vaporizers (Volcano Hybrid, Venty, Veazy, Crafty) from the browser over Web Bluetooth: live temperature, heater and pump, workflows, settings and self-diagnosis.";

const DESCRIPTION_DE =
  "Kompatible Vaporizer (Volcano Hybrid, Venty, Veazy, Crafty) über Web Bluetooth im Browser steuern: Temperatur live, Heizung und Pumpe, Workflows, Einstellungen und Selbstdiagnose.";

/**
 * schema.org on the start page: search engines see this website as the documentation of a free web
 * application (https://schema.org/WebSite, https://schema.org/WebApplication).
 */
const graph = (lang: string, home: string, description: string) => ({
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": `${home}#website`,
      name: "Reactive Volcano App",
      url: home,
      inLanguage: lang,
      description,
    },
    {
      "@type": "WebApplication",
      "@id": `${home}#software`,
      name: "Reactive Volcano App",
      url: APP,
      description,
      applicationCategory: "UtilitiesApplication",
      operatingSystem:
        "Any browser with Web Bluetooth (Chrome, Edge, Opera; Bluefy on iOS)",
      browserRequirements: "Requires Web Bluetooth",
      inLanguage: ["en", "de"],
      isAccessibleForFree: true,
      license: "https://www.gnu.org/licenses/agpl-3.0.html",
      image: `${SITE}/social-preview.png`,
      downloadUrl: "https://hub.docker.com/r/tristanteu/reactive-volcano-app",
      installUrl: `${home}getting-started.html`,
      softwareHelp: `${home}overview.html`,
      offers: { "@type": "Offer", price: "0", priceCurrency: "EUR" },
      sameAs: [REPO],
    },
  ],
});

export const structuredData = {
  en: graph("en", `${SITE}/`, DESCRIPTION),
  de: graph("de", `${SITE}/de/`, DESCRIPTION_DE),
};
