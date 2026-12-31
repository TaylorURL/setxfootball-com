// `/payment` is public: a parent reaches it from the form without an account.
// The router is a prop so the prerender can mount the same routes in a static router.
import React, { Suspense, lazy } from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./context/auth/AuthContext";
import RouteFocus from "./components/app-shell/RouteFocus";
import SkipLink from "./components/layout/SkipLink";
import ProtectedRoute from "./components/app-shell/ProtectedRoute";
import Skeleton, { LoadingRegion } from "./components/ui/Skeleton";
import { ClickSpark } from "./components/reactbits";
import { clearChunkReload } from "./services/assets/ChunkReloadService";

// A loaded page resolves synchronously, or `lazy` suspends during hydration and React
// throws away the prerendered markup.
const page = (load) => {
  let held = null;
  const loader = () => {
    if (held) return { then: (resolve) => resolve(held) };
    return load().then((module) => {
      held = module;
      clearChunkReload();
      return module;
    });
  };
  const Page = lazy(loader);
  Page.load = loader;
  return Page;
};

const HomeView = page(() => import("./views/home/HomeView"));
const AboutView = page(() => import("./views/camps/AboutView"));
const GalleryView = page(() => import("./views/camps/GalleryView"));
const SponsorsView = page(() => import("./views/camps/SponsorsView"));
const RegisterView = page(() => import("./views/registrations/RegisterView"));
const AuthView = page(() => import("./views/auth/AuthView"));
const DashboardView = page(() => import("./views/registrations/DashboardView"));
const StaffPanelView = page(() => import("./views/staff/StaffPanelView"));
const PaymentView = page(() => import("./views/registrations/PaymentView"));
const PrivacyView = page(() => import("./views/legal/PrivacyView"));
const TermsView = page(() => import("./views/legal/TermsView"));
const ContactView = page(() => import("./views/camps/ContactView"));
const DesignView = page(() => import("./views/camps/DesignView"));
const NotFoundView = page(() => import("./views/errors/NotFoundView"));

// Must match the <Route> list below; preloadRoute reads it before hydrating.
const PAGE_FOR_PATH = {
  "/": HomeView,
  "/about": AboutView,
  "/gallery": GalleryView,
  "/sponsors": SponsorsView,
  "/register": RegisterView,
  "/auth": AuthView,
  "/dashboard": DashboardView,
  "/staff": StaffPanelView,
  "/payment": PaymentView,
  "/privacy": PrivacyView,
  "/terms": TermsView,
  "/contact": ContactView,
  "/design": DesignView,
};

// Loads the page chunk for a path so hydration doesn't suspend. Never rejects: if the
// chunk fails, the app still hydrates and React redraws the page.
export const preloadRoute = (pathname) => {
  const path = pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;
  const Page = PAGE_FOR_PATH[path] || NotFoundView;
  return Promise.resolve(Page.load()).then(
    () => undefined,
    () => undefined,
  );
};

// Full screen height so nothing below moves when the page chunk arrives.
const RouteFallback = () => (
  <div className="flex min-h-[100dvh] flex-col bg-ds-bg">
    <Skeleton className="h-[var(--header-height)] w-full rounded-none" />
    <LoadingRegion label="Loading the page" className="flex-1 px-5 py-16 sm:px-8 lg:px-10">
      <div className="mx-auto w-full max-w-[1160px] space-y-6">
        <Skeleton className="h-4 w-32" />
        <Skeleton className="h-16 w-full max-w-[42ch]" />
        <Skeleton className="h-16 w-full max-w-[34ch]" />
        <Skeleton className="h-12 w-48" />
      </div>
    </LoadingRegion>
  </div>
);

// ClickSpark sits outside the router so its canvas isn't rebuilt on every navigation.
function App({ router: RouteHost = Router, routerProps }) {
  return (
    <AuthProvider>
      <ClickSpark />
      <RouteHost {...routerProps}>
        <SkipLink />
        <RouteFocus />
        <Suspense fallback={<RouteFallback />}>
          <Routes>
            <Route path="/" element={<HomeView />} />
            <Route path="/about" element={<AboutView />} />
            <Route path="/gallery" element={<GalleryView />} />
            <Route path="/sponsors" element={<SponsorsView />} />
            <Route path="/register" element={<RegisterView />} />
            <Route path="/auth" element={<AuthView />} />
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <DashboardView />
                </ProtectedRoute>
              }
            />
            <Route
              path="/staff"
              element={
                <ProtectedRoute requireStaff>
                  <StaffPanelView />
                </ProtectedRoute>
              }
            />
            <Route path="/payment" element={<PaymentView />} />
            <Route path="/privacy" element={<PrivacyView />} />
            <Route path="/terms" element={<TermsView />} />
            <Route path="/contact" element={<ContactView />} />
            <Route path="/design" element={<DesignView />} />
            <Route path="*" element={<NotFoundView />} />
          </Routes>
        </Suspense>
      </RouteHost>
    </AuthProvider>
  );
}

export default App;
