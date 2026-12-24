/**
 * Type-safe route definitions and navigation helpers
 *
 * This file centralizes all route paths and provides type-safe helper functions
 * to prevent typos and ensure correct route usage throughout the application.
 */

/**
 * The path the app is served under, without trailing slash: "" at the root,
 * "/reactive-volcano-app" on GitHub Pages (Vite's BASE_URL).
 */
export const BASE_PATH = import.meta.env.BASE_URL.replace(/\/+$/, "");

/**
 * A path of the app as a full path. The router takes a path that starts with
 * "/" as it is, without adding its base, so every link and navigate() needs it.
 */
const withBase = <P extends string>(path: P) => `${BASE_PATH}${path}` as const;

/**
 * Route path constants for Router configuration
 * These use relative paths for nested routes in SolidJS Router
 */
export const ROUTES = {
  // Root routes
  ROOT: "/",
  CONNECT: "/connect",

  // Pages that work without a device
  OFFLINE: {
    BASE: "/offline",
    WORKFLOWS: "/workflows",
    WORKFLOW: "/workflows/:workflowListId",
    HISTORY: "/history",
    SETTINGS: "/settings",
  },

  // Device routes (for Router definitions - relative paths)
  DEVICE: {
    BASE: "/device",
    VOLCANO: {
      BASE: "/volcano",
      ROOT: "/",
      WORKFLOWS: "/workflows",
      HISTORY: "/history",
      SETTINGS: "/settings",
      WORKFLOW: {
        BASE: "/workflow",
        LIST: "/list/:workflowListId",
      },
    },
    VENTY_VEAZY: {
      BASE: "/venty-veazy",
      ROOT: "/",
      HISTORY: "/history",
      SETTINGS: "/settings",
    },
    CRAFTY: {
      BASE: "/crafty",
      ROOT: "/",
      HISTORY: "/history",
      SETTINGS: "/settings",
    },
  },
} as const;

/**
 * Type-safe route builder functions for navigation
 * These return full paths, with the base, for links and navigate()
 */
export const buildRoute = {
  /**
   * Build a route to the Volcano device main view
   */
  volcanoRoot: () => withBase("/device/volcano"),

  /**
   * Build a route to the Volcano workflow overview
   */
  volcanoWorkflows: () => withBase("/device/volcano/workflows"),

  /**
   * Build a route to the Volcano settings
   */
  volcanoSettings: () => withBase("/device/volcano/settings"),

  /**
   * Build a route to the session history of a device
   */
  volcanoHistory: () => withBase("/device/volcano/history"),
  ventyVeazyHistory: () => withBase("/device/venty-veazy/history"),
  craftyHistory: () => withBase("/device/crafty/history"),

  /**
   * Build a route to the workflow list for a specific workflow
   * @param workflowListId - The ID of the workflow list to display
   */
  workflowList: (workflowListId: string) =>
    withBase(`/device/volcano/workflow/list/${workflowListId}`),

  /**
   * Build a route to a page that works without a device
   */
  offlineWorkflows: () => withBase("/offline/workflows"),
  offlineWorkflow: (workflowListId: string) =>
    withBase(`/offline/workflows/${workflowListId}`),
  offlineHistory: () => withBase("/offline/history"),
  offlineSettings: () => withBase("/offline/settings"),

  /**
   * Build a route to the Venty/Veazy device view
   */
  ventyVeazyRoot: () => withBase("/device/venty-veazy"),

  /**
   * Build a route to the Venty/Veazy settings
   */
  ventyVeazySettings: () => withBase("/device/venty-veazy/settings"),

  /**
   * Build a route to the Crafty device view
   */
  craftyRoot: () => withBase("/device/crafty"),

  /**
   * Build a route to the Crafty settings
   */
  craftySettings: () => withBase("/device/crafty/settings"),

  /**
   * Build a route to the connection screen
   */
  connect: () => withBase("/connect"),

  /**
   * Build a route to the root/home screen
   */
  root: () => withBase("/"),

  /**
   * Any path of the app as a full path, e.g. a route pattern for useMatch
   */
  path: (path: string) => withBase(path),
} as const;
