import type { Nav } from "@speicherstadt/docs";

/**
 * The sidebar: file without .md, then its English and German name, also the title of a page without
 * its own `title:`. A new page in docs/ is added here.
 */
export const nav: Nav = [
  ["index", "Start", "Start"],
  ["overview", "Overview", "Übersicht"],
  {
    label: ["For users", "Für Nutzer"],
    items: [
      ["getting-started", "Getting started", "Erste Schritte"],
      ["usage", "Usage", "Bedienung"],
      ["workflows", "Workflows", "Workflows"],
      ["troubleshooting", "Troubleshooting & FAQ", "Fehlersuche und FAQ"],
      ["privacy-security", "Privacy & security", "Datenschutz und Sicherheit"],
      ["legal", "Legal notice", "Rechtlicher Hinweis"],
    ],
  },
  {
    label: ["For self-hosters", "Selbst hosten"],
    items: [["self-hosting", "Self-hosting", "Selbst hosten"]],
  },
  {
    label: ["For developers", "Für Entwickler"],
    items: [
      ["architecture", "Architecture", "Architektur"],
      ["protocol", "Bluetooth protocol", "Bluetooth-Protokoll"],
      ["development", "Development", "Entwicklung"],
      ["testing", "Testing", "Tests"],
      ["releases", "Releases & deployment", "Releases und Deployment"],
    ],
  },
];
