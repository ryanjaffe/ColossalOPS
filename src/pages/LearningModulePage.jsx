import React, { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import AccessStateNotice from "../components/AccessStateNotice";
import RequestBanner from "../components/RequestBanner";
import {
  getAllModuleSummaries,
  getDefaultModuleId,
  getLearningModuleById
} from "../content/learningContent";
import { completeModuleProgress, getModule, getModules } from "../lib/api";
import { getStatusSpecificLoadMessage, withFallbackMessage } from "../lib/apiLoadMessages";
import { assertModuleShape, assertModulesListShape } from "../lib/apiValidation";
import {
  getSignInUrl,
  isApiLearningContentEnabled,
  isLocalContentFallbackAllowed
} from "../lib/featureFlags";
import { fromRequestFlags } from "../lib/requestState";
import { trackEvent } from "../lib/telemetry";

function cleanInlineMarkdown(text) {
  return text
    .replace(/\*\*/g, "")
    .replace(/_/g, "")
    .replace(/`/g, "")
    .trim();
}

function parseSectionMarkdown(markdown) {
  const lines = markdown.split("\n").map((line) => line.trim());
  const blocks = [];
  let paragraph = [];
  let bullets = [];
  let ordered = [];

  const flushParagraph = () => {
    if (paragraph.length > 0) {
      blocks.push({ type: "paragraph", text: cleanInlineMarkdown(paragraph.join(" ")) });
      paragraph = [];
    }
  };

  const flushBullets = () => {
    if (bullets.length > 0) {
      blocks.push({ type: "bullets", items: bullets.map(cleanInlineMarkdown) });
      bullets = [];
    }
  };

  const flushOrdered = () => {
    if (ordered.length > 0) {
      blocks.push({ type: "ordered", items: ordered.map(cleanInlineMarkdown) });
      ordered = [];
    }
  };

  for (const line of lines) {
    if (!line || line === "---") {
      flushParagraph();
      flushBullets();
      flushOrdered();
      continue;
    }

    if (line.startsWith("## ") || line.startsWith("### ")) {
      flushParagraph();
      flushBullets();
      flushOrdered();
      blocks.push({ type: "subheading", text: cleanInlineMarkdown(line.replace(/^#{2,3}\s*/, "")) });
      continue;
    }

    if (line.startsWith("**") && line.endsWith("**:")) {
      flushParagraph();
      flushBullets();
      flushOrdered();
      blocks.push({ type: "subheading", text: cleanInlineMarkdown(line.replace(/:$/, "")) });
      continue;
    }

    if (line.startsWith("- ")) {
      flushParagraph();
      flushOrdered();
      bullets.push(line.slice(2));
      continue;
    }

    if (/^\d+\.\s+/.test(line)) {
      flushParagraph();
      flushBullets();
      ordered.push(line.replace(/^\d+\.\s+/, ""));
      continue;
    }

    flushBullets();
    flushOrdered();
    paragraph.push(line);
  }

  flushParagraph();
  flushBullets();
  flushOrdered();

  return blocks;
}

function scrollToSectionWithOffset(sectionId, behavior = "smooth") {
  const section = document.getElementById(sectionId);
  if (!section) {
    return;
  }

  const commandBar = document.querySelector(".command-bar");
  const commandBarHeight = commandBar ? commandBar.getBoundingClientRect().height : 0;
  const offset = commandBarHeight + 24;
  const top = section.getBoundingClientRect().top + window.scrollY - offset;
  const reducedMotion = document.documentElement.dataset.reducedMotion === "true";
  const resolvedBehavior = reducedMotion ? "auto" : behavior;
  window.scrollTo({ top, behavior: resolvedBehavior });
}

function normalizeApiModuleResponse(apiModule, requestedModuleId) {
  const resolvedModuleId = apiModule?.id ?? requestedModuleId;
  const sections = Array.isArray(apiModule?.sections)
    ? apiModule.sections.map((section, index) => ({
        id: section.id ?? `${resolvedModuleId}-s${String(index + 1).padStart(2, "0")}`,
        module_id: resolvedModuleId,
        order_index: section.order_index ?? index + 1,
        heading: section.heading ?? `Section ${index + 1}`,
        section_type: section.section_type ?? "explanation",
        body_markdown: section.body_markdown ?? ""
      }))
    : [];

  return {
    module: {
      id: resolvedModuleId,
      slug: apiModule?.slug ?? resolvedModuleId,
      title: apiModule?.title ?? resolvedModuleId,
      tier: apiModule?.tier ?? "unknown",
      status: apiModule?.status ?? "published",
      version: apiModule?.version ?? 1,
      source_file: `API /modules/${requestedModuleId}`
    },
    lessonSections: sections
  };
}

function normalizeApiModuleCatalog(apiModules) {
  if (!Array.isArray(apiModules)) {
    return [];
  }

  return apiModules
    .map((module, index) => ({
      id: module?.id ?? module?.slug ?? `module-${index + 1}`,
      slug: module?.slug ?? module?.id ?? `module-${index + 1}`,
      title: module?.title ?? module?.slug ?? module?.id ?? `Module ${index + 1}`,
      tier: module?.tier ?? "unknown",
      status: module?.status ?? "published",
      version: module?.version ?? 1
    }))
    .sort((a, b) => a.title.localeCompare(b.title));
}

function LearningModulePage() {
  const { moduleId } = useParams();
  const defaultModuleId = getDefaultModuleId();
  const signInUrl = getSignInUrl();
  const requestedModuleId = moduleId ?? defaultModuleId;
  const localFallbackBundle =
    getLearningModuleById(requestedModuleId) ?? getLearningModuleById(defaultModuleId);
  const [moduleRecord, setModuleRecord] = useState(localFallbackBundle?.module ?? null);
  const [lessonSections, setLessonSections] = useState(localFallbackBundle?.lessonSections ?? []);
  const [contentSource, setContentSource] = useState("local");
  const localModuleCatalog = getAllModuleSummaries();
  const [moduleCatalog, setModuleCatalog] = useState(localModuleCatalog);

  const [isComplete, setIsComplete] = useState(false);
  const [activeSectionId, setActiveSectionId] = useState("");
  const [isModuleLoading, setIsModuleLoading] = useState(true);
  const [moduleLoadError, setModuleLoadError] = useState("");
  const [moduleLoadStatusCode, setModuleLoadStatusCode] = useState(0);
  const [isCompleting, setIsCompleting] = useState(false);
  const [completionError, setCompletionError] = useState("");

  const sectionNav = useMemo(
    () =>
      lessonSections.map((section) => ({
        id: section.id,
        title: section.heading
      })),
    [lessonSections]
  );

  const moduleLoadState = useMemo(
    () =>
      fromRequestFlags({
        isLoading: isModuleLoading,
        error: moduleLoadError,
        loadingMessage: "Loading module content..."
      }),
    [isModuleLoading, moduleLoadError]
  );

  const completionRequestState = useMemo(
    () =>
      fromRequestFlags({
        isLoading: isCompleting,
        error: completionError,
        loadingMessage: "Saving module progress..."
      }),
    [completionError, isCompleting]
  );

  useEffect(() => {
    if (!moduleRecord) {
      return;
    }

    setIsComplete(false);
    setCompletionError("");
    trackEvent("module_opened", { moduleId: moduleRecord.id, requestedModuleId });
  }, [moduleRecord, requestedModuleId]);

  useEffect(() => {
    let canceled = false;

    const loadModule = async () => {
      setIsModuleLoading(true);
      setModuleLoadError("");
      setModuleLoadStatusCode(0);

      const fallbackBundle =
        getLearningModuleById(requestedModuleId) ?? getLearningModuleById(defaultModuleId);
      const fallbackCatalog = getAllModuleSummaries();
      const allowFallback = isLocalContentFallbackAllowed();

      if (isApiLearningContentEnabled()) {
        try {
          const apiModules = await getModules();
          assertModulesListShape(apiModules);
          const normalizedCatalog = normalizeApiModuleCatalog(apiModules);
          if (normalizedCatalog.length > 0) {
            setModuleCatalog(normalizedCatalog);
          } else {
            setModuleCatalog(allowFallback ? fallbackCatalog : []);
          }
        } catch {
          setModuleCatalog(allowFallback ? fallbackCatalog : []);
        }
      } else {
        setModuleCatalog(fallbackCatalog);
      }

      if (!isApiLearningContentEnabled()) {
        if (!fallbackBundle) {
          if (!canceled) {
            setModuleRecord(null);
            setLessonSections([]);
            setModuleLoadError("Module content failed to load.");
            setModuleLoadStatusCode(0);
            setIsModuleLoading(false);
          }
          return;
        }

        if (!canceled) {
          setModuleRecord(fallbackBundle.module);
          setLessonSections(fallbackBundle.lessonSections);
          setContentSource("local");
          if (requestedModuleId !== fallbackBundle.module.id) {
            setModuleLoadError(`Unknown module '${requestedModuleId}'. Showing '${fallbackBundle.module.id}'.`);
          }
          setModuleLoadStatusCode(0);
          setIsModuleLoading(false);
        }
        return;
      }

      try {
        const apiModule = await getModule(requestedModuleId);
        assertModuleShape(apiModule);
        const normalized = normalizeApiModuleResponse(apiModule, requestedModuleId);
        if (!normalized.module || normalized.lessonSections.length === 0) {
          throw new Error("Module response missing required fields.");
        }

        if (!canceled) {
          setModuleRecord(normalized.module);
          setLessonSections(normalized.lessonSections);
          setContentSource("api");
          setIsModuleLoading(false);
        }
      } catch (error) {
        const statusMessage = getStatusSpecificLoadMessage({
          error,
          resource: "module",
          id: requestedModuleId
        });

        if (!fallbackBundle) {
          if (!canceled) {
            setModuleRecord(null);
            setLessonSections([]);
            setModuleLoadError(statusMessage);
            setModuleLoadStatusCode(error?.status ?? 0);
            setIsModuleLoading(false);
          }
          return;
        }

        if (!allowFallback) {
          if (!canceled) {
            setModuleRecord(null);
            setLessonSections([]);
            setContentSource("api");
            setModuleLoadError(statusMessage);
            setModuleLoadStatusCode(error?.status ?? 0);
            setIsModuleLoading(false);
          }
          return;
        }

        if (!canceled) {
          setModuleRecord(fallbackBundle.module);
          setLessonSections(fallbackBundle.lessonSections);
          setContentSource("local");
          setModuleLoadError(withFallbackMessage(statusMessage, fallbackBundle.module.id));
          setModuleLoadStatusCode(error?.status ?? 0);
          setIsModuleLoading(false);
        }
      }
    };

    void loadModule();
    return () => {
      canceled = true;
    };
  }, [defaultModuleId, requestedModuleId]);

  useEffect(() => {
    if (!moduleRecord || sectionNav.length === 0) {
      return;
    }

    const hashId = decodeURIComponent(window.location.hash.replace("#", ""));
    const hasValidHash = sectionNav.some((section) => section.id === hashId);
    const nextActive = hasValidHash ? hashId : sectionNav[0].id;
    setActiveSectionId(nextActive);

    if (!hasValidHash) {
      window.history.replaceState(null, "", `#${nextActive}`);
      return;
    }

    requestAnimationFrame(() => {
      scrollToSectionWithOffset(nextActive, "auto");
    });
  }, [moduleRecord, sectionNav]);

  useEffect(() => {
    const onHashChange = () => {
      const hashId = decodeURIComponent(window.location.hash.replace("#", ""));
      if (sectionNav.some((section) => section.id === hashId)) {
        setActiveSectionId(hashId);
        scrollToSectionWithOffset(hashId, "smooth");
      }
    };

    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, [sectionNav]);

  useEffect(() => {
    if (!activeSectionId) {
      return;
    }

    const currentHash = decodeURIComponent(window.location.hash.replace("#", ""));
    if (currentHash !== activeSectionId) {
      window.history.replaceState(null, "", `#${activeSectionId}`);
    }
  }, [activeSectionId]);

  useEffect(() => {
    if (sectionNav.length === 0) {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);

        if (visible.length > 0) {
          setActiveSectionId(visible[0].target.id);
        }
      },
      { root: null, rootMargin: "-20% 0px -65% 0px", threshold: [0.1, 0.4, 0.7] }
    );

    sectionNav.forEach((section) => {
      const element = document.getElementById(section.id);
      if (element) {
        observer.observe(element);
      }
    });

    return () => observer.disconnect();
  }, [sectionNav]);

  const markComplete = async () => {
    if (isComplete || isCompleting) {
      return;
    }

    setIsCompleting(true);
    setCompletionError("");

    try {
      await completeModuleProgress(moduleRecord?.id ?? requestedModuleId);
      setIsComplete(true);
      trackEvent("module_completed", { moduleId: moduleRecord?.id ?? requestedModuleId });
    } catch (error) {
      setCompletionError(error?.message || "Failed to mark module complete.");
    } finally {
      setIsCompleting(false);
    }
  };

  return (
    <>
      <div className="panel-label">WORKSPACE</div>
      {moduleRecord ? (
        <>
          <h1>Learning Module: {moduleRecord.slug}</h1>
          <p>
            Structured content pipeline active ({moduleRecord.status} v{moduleRecord.version}) from
            {" "}
            {contentSource === "api" ? `API (${moduleRecord.source_file})` : moduleRecord.source_file}.
          </p>
        </>
      ) : (
        <>
          <h1>Learning Module</h1>
          <p>Structured content is unavailable.</p>
        </>
      )}
      <RequestBanner state={moduleLoadState} />
      <AccessStateNotice
        statusCode={moduleLoadStatusCode}
        contextLabel="this module"
        signInUrl={signInUrl}
      />
      <RequestBanner state={completionRequestState} />

      <section className="module-toolbar">
        <div className="module-nav-wrap">
          {sectionNav.map((section) => (
            <a
              key={section.id}
              className={`section-pill ${activeSectionId === section.id ? "is-active" : ""}`}
              href={`#${section.id}`}
              aria-current={activeSectionId === section.id ? "true" : undefined}
              onClick={(event) => {
                event.preventDefault();
                setActiveSectionId(section.id);
                window.history.pushState(null, "", `#${section.id}`);
                scrollToSectionWithOffset(section.id, "smooth");
              }}
            >
              {section.title}
            </a>
          ))}
        </div>
        <button
          type="button"
          className={`completion-toggle ${isComplete ? "is-complete" : ""}`}
          aria-pressed={isComplete}
          disabled={isModuleLoading || Boolean(moduleLoadError) || isCompleting || isComplete}
          onClick={markComplete}
        >
          {isComplete ? "Completed" : isCompleting ? "Marking..." : "Mark Complete"}
        </button>
      </section>

      <div className="workspace-cards">
        <article className="console-card">
          <h2>Launch Lab</h2>
          <div className="module-link-list">
            <Link className="route-link" to="/learning/lab/payroll-site-unreachable">
              Networking: payroll unreachable
            </Link>
            <Link className="route-link" to="/learning/lab/vpn-auth-loop-remote">
              Troubleshooting: VPN auth loop
            </Link>
          </div>
        </article>
        <article className="console-card">
          <h2>Progress</h2>
          <p>{isComplete ? "Module complete and ready for lab practice." : "In progress."}</p>
        </article>
        <article className="console-card">
          <h2>Switch Module</h2>
          <div className="module-link-list">
            {moduleCatalog.map((entry) => (
              <Link
                key={entry.id}
                className={`route-link ${moduleRecord?.id === entry.id ? "is-active" : ""}`}
                to={`/learning/module/${entry.id}`}
              >
                {entry.title}
              </Link>
            ))}
          </div>
        </article>
      </div>

      <section className="module-sections">
        <article className="module-block">
          <h2>{moduleRecord?.title ?? "Module"}</h2>
          {lessonSections.map((section) => (
            <section key={section.id} id={section.id} className="lesson-section">
              <h3>{section.heading}</h3>
              {parseSectionMarkdown(section.body_markdown).map((block, index) => {
                if (block.type === "subheading") {
                  return <h4 key={`${section.id}-${index}`}>{block.text}</h4>;
                }

                if (block.type === "bullets") {
                  return (
                    <ul key={`${section.id}-${index}`}>
                      {block.items.map((item, itemIndex) => (
                        <li key={`${section.id}-${index}-${itemIndex}`}>{item}</li>
                      ))}
                    </ul>
                  );
                }

                if (block.type === "ordered") {
                  return (
                    <ol key={`${section.id}-${index}`}>
                      {block.items.map((item, itemIndex) => (
                        <li key={`${section.id}-${index}-o-${itemIndex}`}>{item}</li>
                      ))}
                    </ol>
                  );
                }

                return <p key={`${section.id}-${index}`}>{block.text}</p>;
              })}
            </section>
          ))}
        </article>
      </section>
    </>
  );
}

export default LearningModulePage;
