import { createRouter, type RouteSectionProps } from "@solidjs/router";
import { type Component, lazy } from "solid-js";
import { Connect } from "./components/Connect";
import { DeviceRouter } from "./components/DeviceRouter";
import { Layout } from "./components/Layout";
import { BASE_PATH, ROUTES } from "./routes";

/**
 * Device pages load on demand, so the connect screen does not wait for code
 * of all four devices. The service worker precaches every chunk for offline
 * use.
 */
const page = <T, K extends keyof T>(load: () => Promise<T>, name: K) =>
  lazy(() =>
    load().then((module) => ({
      default: module[name] as Component<RouteSectionProps>,
    }))
  );

const volcano = () => import("./devices/pages/volcano");
const ventyVeazy = () => import("./devices/pages/ventyVeazy");
const crafty = () => import("./devices/pages/crafty");
const offline = () => import("./devices/pages/offline");
const history = () => import("./Views/HistoryView");

const WorkflowWrapper = page(volcano, "WorkflowWrapper");
const VolcanoView = page(volcano, "VolcanoView");
const WorkFlowSection = page(volcano, "WorkFlowSection");
const VolcanoSettingsView = page(volcano, "VolcanoSettingsView");
const WorkflowList = page(volcano, "WorkflowList");
const VentyVeazyShell = page(ventyVeazy, "VentyVeazyShell");
const VentyVeazyView = page(ventyVeazy, "VentyVeazyView");
const VentyVeazySettingsView = page(ventyVeazy, "VentyVeazySettingsView");
const CraftyShell = page(crafty, "CraftyShell");
const CraftyView = page(crafty, "CraftyView");
const CraftySettingsView = page(crafty, "CraftySettingsView");
const OfflineShell = page(offline, "OfflineShell");
const OfflineWorkflows = page(offline, "WorkFlowSection");
const OfflineWorkflow = page(offline, "WorkflowList");
const OfflineSettingsView = page(offline, "OfflineSettingsView");
const HistoryView = page(history, "HistoryView");

// Vite's BASE_URL has a trailing slash ("/reactive-volcano-app/"), which the
// router would turn into "//connect" and then fail to match any route.
const base = BASE_PATH || undefined;

/** The whole route tree; a parent with a component wraps its children */
const Router = createRouter({
  base,
  routes: [
    {
      path: ROUTES.ROOT,
      component: Layout,
      children: [
        // Auto-navigation based on connected device
        { path: ROUTES.ROOT, component: DeviceRouter },
        // Connection screen when no device is connected
        { path: ROUTES.CONNECT, component: Connect },
        // Workflows, history and app settings without a device
        {
          path: ROUTES.OFFLINE.BASE,
          component: OfflineShell,
          children: [
            { path: ROUTES.OFFLINE.WORKFLOWS, component: OfflineWorkflows },
            { path: ROUTES.OFFLINE.WORKFLOW, component: OfflineWorkflow },
            { path: ROUTES.OFFLINE.HISTORY, component: HistoryView },
            { path: ROUTES.OFFLINE.SETTINGS, component: OfflineSettingsView },
          ],
        },
        // Device-specific views
        {
          path: ROUTES.DEVICE.BASE,
          children: [
            // Volcano device routes, all wrapped with the Volcano providers
            {
              path: ROUTES.DEVICE.VOLCANO.BASE,
              component: WorkflowWrapper,
              children: [
                { path: ROUTES.DEVICE.VOLCANO.ROOT, component: VolcanoView },
                {
                  path: ROUTES.DEVICE.VOLCANO.WORKFLOWS,
                  component: WorkFlowSection,
                },
                {
                  path: ROUTES.DEVICE.VOLCANO.HISTORY,
                  component: HistoryView,
                },
                {
                  path: ROUTES.DEVICE.VOLCANO.SETTINGS,
                  component: VolcanoSettingsView,
                },
                {
                  path: ROUTES.DEVICE.VOLCANO.WORKFLOW.BASE,
                  children: [
                    {
                      path: ROUTES.DEVICE.VOLCANO.WORKFLOW.LIST,
                      component: WorkflowList,
                    },
                  ],
                },
              ],
            },
            // Venty/Veazy device routes
            {
              path: ROUTES.DEVICE.VENTY_VEAZY.BASE,
              component: VentyVeazyShell,
              children: [
                {
                  path: ROUTES.DEVICE.VENTY_VEAZY.ROOT,
                  component: VentyVeazyView,
                },
                {
                  path: ROUTES.DEVICE.VENTY_VEAZY.HISTORY,
                  component: HistoryView,
                },
                {
                  path: ROUTES.DEVICE.VENTY_VEAZY.SETTINGS,
                  component: VentyVeazySettingsView,
                },
              ],
            },
            // Crafty device routes
            {
              path: ROUTES.DEVICE.CRAFTY.BASE,
              component: CraftyShell,
              children: [
                { path: ROUTES.DEVICE.CRAFTY.ROOT, component: CraftyView },
                {
                  path: ROUTES.DEVICE.CRAFTY.HISTORY,
                  component: HistoryView,
                },
                {
                  path: ROUTES.DEVICE.CRAFTY.SETTINGS,
                  component: CraftySettingsView,
                },
              ],
            },
          ],
        },
      ],
    },
  ],
});

export const Routes = () => <Router>{(props) => props.children}</Router>;
