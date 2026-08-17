import { lazy, Suspense, useEffect } from "react";
import { BrowserRouter, Route, Routes, useLocation } from "react-router-dom";
import { Layout } from "./components/layout/Layout";

const Overview = lazy(() =>
  import("./pages/Overview").then((m) => ({ default: m.Overview })),
);
const TeamAnalytics = lazy(() =>
  import("./pages/TeamAnalytics").then((m) => ({ default: m.TeamAnalytics })),
);
const PlayerAnalytics = lazy(() =>
  import("./pages/PlayerAnalytics").then((m) => ({ default: m.PlayerAnalytics })),
);
const Games = lazy(() => import("./pages/Games").then((m) => ({ default: m.Games })));
const NotFound = lazy(() =>
  import("./pages/NotFound").then((m) => ({ default: m.NotFound })),
);

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function PageLoader() {
  return (
    <div className="flex items-center justify-center py-24" role="status" aria-live="polite">
      <span className="h-8 w-8 animate-spin rounded-full border-2 border-nba-gold border-t-transparent" />
      <span className="sr-only">Loading…</span>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <Routes>
        <Route element={<Layout />}>
          <Route
            path="/"
            element={
              <Suspense fallback={<PageLoader />}>
                <Overview />
              </Suspense>
            }
          />
          <Route
            path="/team"
            element={
              <Suspense fallback={<PageLoader />}>
                <TeamAnalytics />
              </Suspense>
            }
          />
          <Route
            path="/players"
            element={
              <Suspense fallback={<PageLoader />}>
                <PlayerAnalytics />
              </Suspense>
            }
          />
          <Route
            path="/games"
            element={
              <Suspense fallback={<PageLoader />}>
                <Games />
              </Suspense>
            }
          />
          <Route
            path="*"
            element={
              <Suspense fallback={<PageLoader />}>
                <NotFound />
              </Suspense>
            }
          />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
