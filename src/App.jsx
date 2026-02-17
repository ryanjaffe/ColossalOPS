import React, { useEffect, useMemo, useRef, useState } from "react";
import { Navigate, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import AppShell from "./components/AppShell";
import AdminRouteGuard from "./components/AdminRouteGuard";
import RequestBanner from "./components/RequestBanner";
import TelemetryDebugPanel from "./components/TelemetryDebugPanel";
import { getAllDocs } from "./content/docsContent";
import { getDefaultModuleId } from "./content/learningContent";
import { getAllRunbooks } from "./content/runbooksContent";
import { checkApiHealth } from "./lib/api";
import { canAccessAdmin, getCurrentRole, setCurrentRole } from "./lib/rbac";
import { fromRequestFlags } from "./lib/requestState";
import { trackEvent } from "./lib/telemetry";
import AdminRolesPage from "./pages/AdminRolesPage";
import AdminUsersPage from "./pages/AdminUsersPage";
import AuthSignInPage from "./pages/AuthSignInPage";
import LearningLabPage from "./pages/LearningLabPage";
import LearningModulePage from "./pages/LearningModulePage";
import PlaceholderPage from "./pages/PlaceholderPage";
import DocsPage from "./pages/DocsPage";
import AdminContentPage from "./pages/AdminContentPage";
import AdminAnalyticsPage from "./pages/AdminAnalyticsPage";
import AdminIntegrationsPage from "./pages/AdminIntegrationsPage";
import RunbooksPage from "./pages/RunbooksPage";
import RunbookRunPage from "./pages/RunbookRunPage";
import SearchPage from "./pages/SearchPage";

const defaultLearningModuleId = getDefaultModuleId();
const REDUCED_MOTION_STORAGE_KEY = "colossalops:reduced-motion";

const areas = ["Learning", "Runbooks", "Field Tools", "Docs", "Search", "Admin"];

const pinned = ["Continue Learning", "Favorite Tools", "Last Runbook", "Recent Docs"];

const drawerTabs = ["CHEATS", "TOOLS", "NOTES", "HISTORY"];

const areaDefaults = {
  Learning: `/learning/module/${defaultLearningModuleId}`,
  Runbooks: "/runbooks",
  "Field Tools": "/tools",
  Docs: "/docs",
  Search: "/search",
  Admin: "/admin/content"
};

const normalizedAreaRoutes = Object.fromEntries(
  Object.entries(areaDefaults).map(([key, value]) => [key.toLowerCase(), value])
);

function normalizeLookup(value) {
  return String(value ?? "")
    .toLowerCase()
    .replace(/[^\w\s-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

const defaultDrawerByArea = {
  Learning: "CHEATS",
  Runbooks: "TOOLS",
  "Field Tools": "NOTES",
  Docs: "CHEATS",
  Search: "HISTORY",
  Admin: "HISTORY"
};

const cheatsByArea = {
  Learning: ["OSI quick map", "Top ports", "DNS decision ladder"],
  Runbooks: ["Escalation checklist", "Rollback notes template", "Critical outage flow"],
  "Field Tools": ["Subnet shorthand", "Speed conversion", "TLS error map"],
  Docs: ["Article structure", "Cross-link checklist", "Tag standards"],
  Search: ["Query operators", "Saved searches", "Result scopes"],
  Admin: ["RBAC guardrails", "Approval trail", "Access review checklist"]
};

function deriveActiveArea(pathname) {
  if (pathname.startsWith("/learning")) return "Learning";
  if (pathname.startsWith("/runbooks")) return "Runbooks";
  if (pathname.startsWith("/tools")) return "Field Tools";
  if (pathname.startsWith("/docs")) return "Docs";
  if (pathname.startsWith("/search")) return "Search";
  if (pathname.startsWith("/admin")) return "Admin";
  return "Learning";
}

function deriveBreadcrumb(pathname) {
  if (pathname.startsWith("/learning/module/")) return "LEARNING / Module";
  if (pathname.startsWith("/learning/lab/")) return "LEARNING / Lab";
  if (pathname.startsWith("/runbooks")) return "RUNBOOKS / Library";
  if (pathname.startsWith("/tools")) return "FIELD TOOLS / Rack";
  if (pathname.startsWith("/docs")) return "DOCS / Archive";
  if (pathname.startsWith("/search")) return "SEARCH / Results";
  if (pathname.startsWith("/admin")) return "ADMIN / Console";
  if (pathname.startsWith("/auth/sign-in")) return "AUTH / Sign In";
  return "LEARNING / Overview";
}

function getInitialReducedMotion() {
  if (typeof window === "undefined") {
    return false;
  }

  const persisted = window.localStorage.getItem(REDUCED_MOTION_STORAGE_KEY);
  if (persisted === "true") {
    return true;
  }
  if (persisted === "false") {
    return false;
  }

  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function App() {
  const location = useLocation();
  const navigate = useNavigate();

  const activeArea = deriveActiveArea(location.pathname);
  const [activeDrawerTab, setActiveDrawerTab] = useState(defaultDrawerByArea.Learning);
  const [theme, setTheme] = useState("phosphor");
  const [reducedMotion, setReducedMotion] = useState(getInitialReducedMotion);
  const [onCallMode, setOnCallMode] = useState(false);
  const [isCheckingApi, setIsCheckingApi] = useState(true);
  const [apiHealthError, setApiHealthError] = useState("");
  const [commandValue, setCommandValue] = useState("");
  const [commandStatus, setCommandStatus] = useState("");
  const [currentRole, setCurrentRoleState] = useState(getCurrentRole);
  const commandInputRef = useRef(null);
  const runbooks = useMemo(() => getAllRunbooks(), []);
  const docs = useMemo(() => getAllDocs(), []);

  useEffect(() => {
    const onShortcut = (event) => {
      const isFocusShortcut = (event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k";
      if (isFocusShortcut) {
        event.preventDefault();
        commandInputRef.current?.focus();
        commandInputRef.current?.select();
      }
    };

    window.addEventListener("keydown", onShortcut);
    return () => window.removeEventListener("keydown", onShortcut);
  }, []);

  const panelItems = useMemo(() => {
    if (activeDrawerTab === "CHEATS") {
      return cheatsByArea[activeArea];
    }

    if (activeDrawerTab === "TOOLS") {
      return ["Ping sweep", "DNS probe", "TLS chain check"];
    }

    if (activeDrawerTab === "NOTES") {
      return ["Scope captured", "Known good established", "Copy escalation bundle"];
    }

    return ["Opened module: Networking", "Started lab: Payroll site", "Copied note bundle"];
  }, [activeArea, activeDrawerTab]);

  const apiHealthState = useMemo(
    () =>
      fromRequestFlags({
        isLoading: isCheckingApi,
        error: apiHealthError,
        loadingMessage: "Checking API health..."
      }),
    [apiHealthError, isCheckingApi]
  );

  useEffect(() => {
    let canceled = false;

    const run = async () => {
      setIsCheckingApi(true);
      setApiHealthError("");

      try {
        await checkApiHealth();
      } catch (error) {
        if (!canceled) {
          setApiHealthError(error?.message || "API health check failed.");
        }
      } finally {
        if (!canceled) {
          setIsCheckingApi(false);
        }
      }
    };

    void run();
    return () => {
      canceled = true;
    };
  }, []);

  useEffect(() => {
    document.documentElement.dataset.reducedMotion = reducedMotion ? "true" : "false";
    window.localStorage.setItem(REDUCED_MOTION_STORAGE_KEY, String(reducedMotion));
  }, [reducedMotion]);

  const applyNavigation = (to, mode, query = "") => {
    navigate(to);
    setCommandStatus(mode);
    trackEvent("command_bar_executed", { input: commandValue, mode, destination: to, query });
  };

  const findByTitle = (items, rawTarget) => {
    const normalizedTarget = normalizeLookup(rawTarget);
    if (!normalizedTarget) {
      return null;
    }

    return items.find((item) => normalizeLookup(item.title).includes(normalizedTarget)) ?? null;
  };

  const resolveRunbookRoute = (rawTarget, mode = "view") => {
    const target = rawTarget.trim();
    if (!target) {
      return null;
    }

    const direct = runbooks.find((runbook) => runbook.id === target);
    if (direct) {
      return mode === "run" ? `/runbooks/${direct.id}/run` : `/runbooks/${direct.id}`;
    }

    const matched = findByTitle(runbooks, target);
    if (!matched) {
      return null;
    }
    return mode === "run" ? `/runbooks/${matched.id}/run` : `/runbooks/${matched.id}`;
  };

  const resolveDocRoute = (rawTarget) => {
    const target = rawTarget.trim();
    if (!target) {
      return null;
    }

    const direct = docs.find((doc) => doc.id === target);
    if (direct) {
      return `/docs/${direct.id}`;
    }

    const matched = findByTitle(docs, target);
    return matched ? `/docs/${matched.id}` : null;
  };

  const runCommand = (input) => {
    const trimmed = input.trim();
    if (!trimmed) {
      setCommandStatus("Enter a query or command.");
      return;
    }

    if (!trimmed.startsWith("/")) {
      applyNavigation(`/search?q=${encodeURIComponent(trimmed)}`, "search_query", trimmed);
      return;
    }

    const [rawCommand, ...restParts] = trimmed.split(" ");
    const command = rawCommand.toLowerCase();
    const arg = restParts.join(" ").trim();

    if (command === "/search") {
      if (!arg) {
        applyNavigation("/search", "search_opened");
        return;
      }
      applyNavigation(`/search?q=${encodeURIComponent(arg)}`, "search_query", arg);
      return;
    }

    if (command === "/open") {
      const target = arg.toLowerCase();
      if (target in normalizedAreaRoutes) {
        applyNavigation(normalizedAreaRoutes[target], "open_area", target);
        return;
      }

      const runbookRoute = resolveRunbookRoute(arg);
      if (runbookRoute) {
        applyNavigation(runbookRoute, "open_runbook", arg);
        return;
      }

      const docRoute = resolveDocRoute(arg);
      if (docRoute) {
        applyNavigation(docRoute, "open_doc", arg);
        return;
      }

      if (arg.startsWith("/")) {
        applyNavigation(arg, "open_path", arg);
        return;
      }

      setCommandStatus(`Unknown open target: "${arg}"`);
      return;
    }

    if (command === "/run") {
      const route = resolveRunbookRoute(arg, "run");
      if (route) {
        applyNavigation(route, "run_runbook", arg);
      } else {
        setCommandStatus(`Runbook not found: "${arg}"`);
      }
      return;
    }

    if (command === "/learn") {
      const route = `/learning/module/${arg || defaultLearningModuleId}`;
      applyNavigation(route, "open_learning", arg || defaultLearningModuleId);
      return;
    }

    setCommandStatus(`Unknown command: "${command}"`);
  };

  const handleCommandSubmit = (event) => {
    event.preventDefault();
    runCommand(commandValue);
  };

  const handleRoleChange = (nextRole) => {
    try {
      const applied = setCurrentRole(nextRole);
      setCurrentRoleState(applied);
      trackEvent("role_changed", { role: applied });
    } catch (error) {
      setCommandStatus(error?.message || "Unable to change role.");
    }
  };

  return (
    <div
      className="app-root"
      data-theme={theme}
      data-on-call={onCallMode ? "true" : "false"}
      data-reduced-motion={reducedMotion ? "true" : "false"}
    >
      <RequestBanner state={apiHealthState} />
      <AppShell
        areas={areas}
        pinned={pinned}
        activeArea={activeArea}
        onAreaChange={(area) => {
          setActiveDrawerTab(defaultDrawerByArea[area]);
          navigate(areaDefaults[area]);
        }}
        drawerTabs={drawerTabs}
        activeDrawerTab={activeDrawerTab}
        onDrawerTabChange={setActiveDrawerTab}
        drawerItems={panelItems}
        breadcrumb={deriveBreadcrumb(location.pathname)}
        theme={theme}
        onThemeChange={setTheme}
        reducedMotion={reducedMotion}
        onReducedMotionChange={setReducedMotion}
        onCallMode={onCallMode}
        onOnCallModeChange={setOnCallMode}
        commandValue={commandValue}
        onCommandChange={setCommandValue}
        onCommandSubmit={handleCommandSubmit}
        commandStatus={commandStatus}
        commandInputRef={commandInputRef}
        role={currentRole}
        onRoleChange={handleRoleChange}
      >
        <Routes>
          <Route path="/" element={<Navigate to={`/learning/module/${defaultLearningModuleId}`} replace />} />
          <Route path="/learning/module/:moduleId" element={<LearningModulePage />} />
          <Route path="/learning/lab/:labId" element={<LearningLabPage />} />
          <Route
            path="/auth/sign-in"
            element={<AuthSignInPage returnPath={`/learning/module/${defaultLearningModuleId}`} />}
          />
          <Route
            path="/runbooks"
            element={<RunbooksPage />}
          />
          <Route
            path="/runbooks/:runbookId"
            element={<RunbooksPage />}
          />
          <Route
            path="/runbooks/:runbookId/run"
            element={<RunbookRunPage />}
          />
          <Route
            path="/tools"
            element={<PlaceholderPage title="Field Tools" detail="Instrument rack pages are deferred by Sprint 1 scope freeze." />}
          />
          <Route
            path="/docs"
            element={<DocsPage />}
          />
          <Route
            path="/docs/:docId"
            element={<DocsPage />}
          />
          <Route
            path="/search"
            element={<SearchPage />}
          />
          <Route
            path="/admin"
            element={
              <Navigate to={canAccessAdmin(currentRole) ? "/admin/content" : "/learning/module/networking-primitives"} replace />
            }
          />
          <Route
            path="/admin/content"
            element={(
              <AdminRouteGuard role={currentRole}>
                <AdminContentPage />
              </AdminRouteGuard>
            )}
          />
          <Route
            path="/admin/users"
            element={(
              <AdminRouteGuard role={currentRole}>
                <AdminUsersPage />
              </AdminRouteGuard>
            )}
          />
          <Route
            path="/admin/roles"
            element={(
              <AdminRouteGuard role={currentRole}>
                <AdminRolesPage />
              </AdminRouteGuard>
            )}
          />
          <Route
            path="/admin/integrations"
            element={(
              <AdminRouteGuard role={currentRole}>
                <AdminIntegrationsPage />
              </AdminRouteGuard>
            )}
          />
          <Route
            path="/admin/analytics"
            element={(
              <AdminRouteGuard role={currentRole}>
                <AdminAnalyticsPage />
              </AdminRouteGuard>
            )}
          />
          <Route path="*" element={<Navigate to={`/learning/module/${defaultLearningModuleId}`} replace />} />
        </Routes>
      </AppShell>
      {import.meta.env.DEV ? <TelemetryDebugPanel /> : null}
    </div>
  );
}

export default App;
