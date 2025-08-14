// router.tsx
import { lazy, Suspense } from "react";
import "./App.css";
import { createBrowserRouter, Navigate, Outlet } from "react-router-dom";
import ProtectedRoute from "./routes/ProtectedRoute";
import MainLayout from "./layout/Layout";
import { LoadingFallback } from "./utils/LoadingFallback";
import NotFound from "./pages/notFound/NotFound";

// Lazy loaded components
const Login = lazy(() => import("./pages/login/login"));
const UrlFileUpload = lazy(() => import("./pages/webFiltering/UrlFileUpload"));
const LogViewer = lazy(() => import("./pages/logs/Logs"));
const Profile = lazy(() => import("./pages/profile/Profile"));
const SubscribersList = lazy(
  () => import("./pages/subscriber/SubscribersList")
);
const SubscribersActivities = lazy(
  () => import("./pages/subscriber/activities/Activites")
);
const DpiPolicyList = lazy(() => import("./pages/dpiPolicy/DpiPolicyList"));
const PlanPolicyView = lazy(() => import("./pages/planPolicy/PlanPolicyView"));
const InterfaceList = lazy(
  () => import("./pages/interfaces/physical/InterfaceList")
);
const BridgeList = lazy(() => import("./pages/interfaces/bridge/BridgeList"));
const RouteIP = lazy(() => import("./pages/staticRoutes/RouteIP"));
const CreateUpdateViewStaticIP = lazy(
  () => import("./pages/staticRoutes/CreateUpdateViewStaticIP")
);
const SettingsView = lazy(() => import("./pages/settings/SettingsView"));
const NewAppGroupView = lazy(() => import("./pages/appGroup/NewAppGroupView"));
const NewAppGroupCreateEdit = lazy(
  () => import("./pages/appGroup/NewAppGroupCreateEdit")
);
const DnsSafeSearchView = lazy(
  () => import("./pages/dnsSafeSearch/DnsSafeSearchView")
);
const CreateOrEditDPIPolicy = lazy(
  () => import("./pages/dpiPolicy/CreateOrEditDPIPolicy")
);
const BannerList = lazy(() => import("./pages/banner/BannerList"));
const DpiUpgrade = lazy(() => import("./pages/dpiUpgrade/DpiUpgrade"));
const PcaketCapture = lazy(() => import("./pages/pcap/PacketCapture"));
const HttpRedirect = lazy(() => import("./pages/httpRedirect/HttpRedirect"));
const HttpEnrichment = lazy(
  () => import("./pages/httpEnrichment/HttpEnrichment")
);
const Shunting = lazy(() => import("./pages/shunting/Shunting"));
const UrlPolicies = lazy(() => import("./pages/urlPolicies/UrlPolicies"));
const AppGroupPolicies = lazy(
  () => import("./pages/appGroupPolicies/AppGroupPolicies")
);
const SubscriberProfile = lazy(
  () => import("./pages/subscriberProfile/SubscriberProfile")
);
const SubscriberAppGroup = lazy(
  () => import("./pages/subscriberAppGroup/SubscriberAppGroup")
);
const SubscriberAppGroupRateLimit = lazy(
  () =>
    import("./pages/subscriberAppGroupRateLimit/SubscriberAppGroupRateLimit")
);
const AppGroupRateLimit = lazy(
  () => import("./pages/appGroupRateLimit/AppGroupRateLimit")
);
const SubscriberRateLimit = lazy(
  () => import("./pages/subscriberRateLimit/SubscriberRateLimit")
);
const ContainerList = lazy(() => import("./pages/monitor/ContainersList"));
const ContainerStats = lazy(() => import("./pages/monitor/ContainerStats"));

// Wrapper component for lazy loaded routes
const LazyWrapper = ({
  Component,
}: {
  Component: React.ComponentType<any>;
}) => (
  <Suspense fallback={<LoadingFallback />}>
    <Component />
  </Suspense>
);

const router = createBrowserRouter([
  {
    path: "/login",
    element: <LazyWrapper Component={Login} />,
  },
  {
    path: "/",
    element: (
      <ProtectedRoute>
        <Outlet />
      </ProtectedRoute>
    ),
    children: [
      {
        element: <MainLayout />,
        children: [
          {
            index: true,
            element: <Navigate to="url-file-upload" replace />,
          },
          {
            path: "url-file-upload",
            element: <LazyWrapper Component={UrlFileUpload} />,
          },
          {
            path: "subscriber-list",
            element: <LazyWrapper Component={SubscribersList} />,
            children: [
              {
                path: "activities/:subscriberId",
                element: <LazyWrapper Component={SubscribersActivities} />,
              },
            ],
          },
          {
            path: "http-redirect",
            element: <LazyWrapper Component={HttpRedirect} />,
          },
          {
            path: "http-enrichment",
            element: <LazyWrapper Component={HttpEnrichment} />,
          },
          {
            path: "shunting-policy",
            element: <LazyWrapper Component={Shunting} />,
          },
          {
            path: "profiles",
            element: <LazyWrapper Component={Profile} />,
            children: [
              { path: "create", element: <LazyWrapper Component={Profile} /> },
              { path: "edit", element: <LazyWrapper Component={Profile} /> },
            ],
          },

          {
            path: "url-policies",
            element: <LazyWrapper Component={UrlPolicies} />,
          },
          {
            path: "app-group-policies",
            element: <LazyWrapper Component={AppGroupPolicies} />,
          },
          {
            path: "app-group-rate-limiting",
            element: <LazyWrapper Component={AppGroupRateLimit} />,
          },
          {
            path: "app-group-rate-limiting/:id",
            element: <LazyWrapper Component={AppGroupRateLimit} />,
          },
          {
            path: "subscriber-profile",
            element: <LazyWrapper Component={SubscriberProfile} />,
          },
          {
            path: "subscriber-app-group",
            element: <LazyWrapper Component={SubscriberAppGroup} />,
          },
          {
            path: "subscriber-rate-limit",
            element: <LazyWrapper Component={SubscriberRateLimit} />,
          },
          {
            path: "subscriber-app-group-rate-limit",
            element: <LazyWrapper Component={SubscriberAppGroupRateLimit} />,
          },
          {
            path: "dpi-policy",
            children: [
              {
                index: true,
                element: <LazyWrapper Component={DpiPolicyList} />,
              },
              {
                path: "create",
                element: <LazyWrapper Component={CreateOrEditDPIPolicy} />,
              },
              {
                path: "edit/:policyName",
                element: <LazyWrapper Component={CreateOrEditDPIPolicy} />,
              },
            ],
          },
          {
            path: "banner",
            children: [
              { index: true, element: <LazyWrapper Component={BannerList} /> },
            ],
          },
          {
            path: "monitor/containers",
            children: [
              {
                index: true,
                element: <LazyWrapper Component={ContainerList} />,
              },
              {
                path: ":id/stats",
                element: <LazyWrapper Component={ContainerStats} />,
              },
            ],
          },
          {
            path: "interfaces",
            children: [
              {
                index: true,
                element: <LazyWrapper Component={InterfaceList} />,
              },
              {
                path: "physical",
                element: <LazyWrapper Component={InterfaceList} />,
              },
              {
                path: "bridge",
                element: <LazyWrapper Component={BridgeList} />,
              },
            ],
          },
          {
            path: "static-routes",
            children: [
              {
                path: "ipv4",
                element: (
                  <Suspense fallback={<LoadingFallback />}>
                    <RouteIP ipVersion="IPv4" />
                  </Suspense>
                ),
              },
              {
                path: "create-ipv4",
                element: (
                  <Suspense fallback={<LoadingFallback />}>
                    <CreateUpdateViewStaticIP ipVersion="IPv4" />
                  </Suspense>
                ),
              },
              {
                path: "ipv6",
                element: (
                  <Suspense fallback={<LoadingFallback />}>
                    <RouteIP ipVersion="IPv6" />
                  </Suspense>
                ),
              },
              {
                path: "create-ipv6",
                element: (
                  <Suspense fallback={<LoadingFallback />}>
                    <CreateUpdateViewStaticIP ipVersion="IPv6" />
                  </Suspense>
                ),
              },
            ],
          },
          {
            path: "logs/system-logs",
            element: <LazyWrapper Component={LogViewer} />,
          },
          {
            path: "logs",
            element: <LazyWrapper Component={LogViewer} />,
          },
          {
            path: "dpi-dynamic-upgrade",
            children: [
              { index: true, element: <LazyWrapper Component={DpiUpgrade} /> },
            ],
          },
          {
            path: "device-configuration",
            children: [
              {
                index: true,
                element: <LazyWrapper Component={SettingsView} />,
              },
            ],
          },
          {
            path: "plan-policy",
            element: <LazyWrapper Component={PlanPolicyView} />,
            children: [{ path: "create", element: <Outlet /> }],
          },
          {
            path: "app-group",
            children: [
              {
                index: true,
                element: <LazyWrapper Component={NewAppGroupView} />,
              },
              {
                path: "create",
                element: <LazyWrapper Component={NewAppGroupCreateEdit} />,
              },
              {
                path: "edit",
                element: <LazyWrapper Component={NewAppGroupCreateEdit} />,
              },
            ],
          },
          {
            path: "dns-safe-search",
            element: <LazyWrapper Component={DnsSafeSearchView} />,
            children: [
              {
                path: "create",
                element: <LazyWrapper Component={DnsSafeSearchView} />,
              },
              {
                path: "edit/:id",
                element: <LazyWrapper Component={DnsSafeSearchView} />,
              },
            ],
          },
          {
            path: "packet-capture",
            element: <LazyWrapper Component={PcaketCapture} />,
          },
        ],
      },
    ],
  },
  { path: "*", element: <NotFound /> },
]);

export default router;
