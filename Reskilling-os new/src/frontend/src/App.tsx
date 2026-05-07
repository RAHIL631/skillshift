import {
  Outlet,
  RouterProvider,
  createRootRoute,
  createRoute,
  createRouter,
  useRouterState,
} from "@tanstack/react-router";
import { AnimatePresence } from "motion/react";
import { Suspense, lazy, useEffect } from "react";
import { CommandPalette } from "./components/CommandPalette";
import { CustomCursor } from "./components/CustomCursor";
import { Navbar } from "./components/Navbar";
import { NotificationCenter } from "./components/NotificationCenter";
import { OnboardingWizard } from "./components/OnboardingWizard";
import { Toaster } from "./components/ui/sonner";
import { useUIStore } from "./store/uiStore";

const LandingPage = lazy(() =>
  import("./pages/LandingPage").then((m) => ({ default: m.LandingPage })),
);
const AuthPage = lazy(() =>
  import("./pages/AuthPage").then((m) => ({ default: m.AuthPage })),
);
const SkillsPage = lazy(() =>
  import("./pages/SkillsPage").then((m) => ({ default: m.SkillsPage })),
);
const AssessmentPage = lazy(() =>
  import("./pages/AssessmentPage").then((m) => ({ default: m.AssessmentPage })),
);
const DashboardPage = lazy(() =>
  import("./pages/DashboardPage").then((m) => ({ default: m.DashboardPage })),
);
const IntroPage = lazy(() =>
  import("./pages/IntroPage").then((m) => ({ default: m.IntroPage })),
);
const QuizPage = lazy(() =>
  import("./pages/QuizPage").then((m) => ({ default: m.QuizPage })),
);
const QuizResultsPage = lazy(() =>
  import("./pages/QuizResultsPage").then((m) => ({
    default: m.QuizResultsPage,
  })),
);
const RiskPage = lazy(() =>
  import("./pages/RiskPage").then((m) => ({ default: m.RiskPage })),
);
const LearningPathPage = lazy(() =>
  import("./pages/LearningPathPage").then((m) => ({
    default: m.LearningPathPage,
  })),
);
const ShowcasePage = lazy(() =>
  import("./pages/ShowcasePage").then((m) => ({ default: m.ShowcasePage })),
);
const SolutionsPage = lazy(() =>
  import("./pages/SolutionsPage").then((m) => ({ default: m.SolutionsPage })),
);
const EnterprisePage = lazy(() =>
  import("./pages/EnterprisePage").then((m) => ({
    default: m.EnterprisePage,
  })),
);
const ProfilePage = lazy(() =>
  import("./pages/ProfilePage").then((m) => ({ default: m.ProfilePage })),
);
const AboutPage = lazy(() =>
  import("./pages/AboutPage").then((m) => ({ default: m.AboutPage })),
);
const ContactPage = lazy(() =>
  import("./pages/ContactPage").then((m) => ({ default: m.ContactPage })),
);
const ResourcesPage = lazy(() =>
  import("./pages/ResourcesPage").then((m) => ({ default: m.ResourcesPage })),
);
const SettingsPage = lazy(() =>
  import("./pages/SettingsPage").then((m) => ({ default: m.SettingsPage })),
);
const NotFoundPage = lazy(() =>
  import("./pages/NotFoundPage").then((m) => ({ default: m.NotFoundPage })),
);

const HIDE_CHROME = ["/auth", "/intro"];

function PageSkeleton() {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="flex flex-col items-center gap-4">
        <div
          className="w-12 h-12 rounded-full border-2 animate-spin"
          style={{ borderColor: "#00E5A0", borderTopColor: "transparent" }}
        />
        <p className="text-sm opacity-50">Loading...</p>
      </div>
    </div>
  );
}

function AppShell() {
  const { theme, onboardingComplete } = useUIStore();
  const routerState = useRouterState();
  const pathname = routerState.location.pathname;
  const hideChrome = HIDE_CHROME.includes(pathname);

  useEffect(() => {
    document.documentElement.classList.toggle("light", theme === "light");
  }, [theme]);

  return (
    <>
      <CustomCursor />
      {!hideChrome && <Navbar />}
      <CommandPalette />
      <NotificationCenter />
      {!onboardingComplete && (pathname === "/" || pathname === "/intro") && (
        <OnboardingWizard />
      )}
      <AnimatePresence mode="wait">
        <Suspense fallback={<PageSkeleton />}>
          <Outlet />
        </Suspense>
      </AnimatePresence>
    </>
  );
}

// Route definitions
const rootRoute = createRootRoute({
  component: AppShell,
});

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  component: LandingPage,
});
const showcaseRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/showcase",
  component: ShowcasePage,
});
const authRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/auth",
  component: AuthPage,
});
const dashboardRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/dashboard",
  component: DashboardPage,
});
const skillsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/skills",
  component: SkillsPage,
});
const assessmentRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/assessment",
  component: AssessmentPage,
});
const introRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/intro",
  component: IntroPage,
});
const quizRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/quiz",
  component: QuizPage,
});
const quizResultsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/quiz/results",
  component: QuizResultsPage,
});
const riskRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/risk",
  component: RiskPage,
});
const pathRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/path",
  component: LearningPathPage,
});
const solutionsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/solutions",
  component: SolutionsPage,
});
const enterpriseRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/enterprise",
  component: EnterprisePage,
});
const profileRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/profile",
  component: ProfilePage,
});
const aboutRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/about",
  component: AboutPage,
});
const contactRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/contact",
  component: ContactPage,
});
const resourcesRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/resources",
  component: ResourcesPage,
});
const settingsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/settings",
  component: SettingsPage,
});
const notFoundRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "*",
  component: NotFoundPage,
});

const routeTree = rootRoute.addChildren([
  indexRoute,
  showcaseRoute,
  authRoute,
  dashboardRoute,
  skillsRoute,
  assessmentRoute,
  introRoute,
  quizRoute,
  quizResultsRoute,
  riskRoute,
  pathRoute,
  solutionsRoute,
  enterpriseRoute,
  profileRoute,
  aboutRoute,
  contactRoute,
  resourcesRoute,
  settingsRoute,
  notFoundRoute,
]);

export const router = createRouter({ routeTree });

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}

export default function App() {
  return (
    <>
      <RouterProvider router={router} />
      <Toaster richColors position="bottom-right" />
    </>
  );
}
