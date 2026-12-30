import type { MovedAnchors } from "@speicherstadt/docs";

/** Sections that are gone: old links keep leading somewhere useful (check:dist checks the targets) */
export const movedAnchors: MovedAnchors = {
  overview: {
    "the-app-in-one-minute": "architecture#overview",
    screenshots: "index#the-temperature-live",
  },
  "getting-started": { contents: "getting-started#what-you-need" },
  usage: { contents: "usage#common-to-all-devices" },
  workflows: { contents: "workflows#running-pausing-stopping" },
  troubleshooting: {
    contents:
      "troubleshooting#the-connect-button-says-web-bluetooth-is-not-available",
  },
  "privacy-security": { contents: "privacy-security#what-leaves-your-device" },
  "self-hosting": { contents: "self-hosting#requirements" },
  architecture: { contents: "architecture#overview" },
  protocol: { contents: "protocol#conventions" },
  development: { contents: "development#requirements" },
  testing: { contents: "testing#overview" },
  releases: { contents: "releases#cutting-a-release" },
};
