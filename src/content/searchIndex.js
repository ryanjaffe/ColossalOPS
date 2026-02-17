import { getAllDocs } from "./docsContent";
import { getAllModuleSummaries, getLearningModuleById } from "./learningContent";
import { getAllRunbooks } from "./runbooksContent";

const LAB_SEARCH_CATALOG = [
  {
    id: "payroll-site-unreachable",
    title: "User can't reach payroll site",
    tier: "Networking",
    moduleId: "networking-primitives",
    summary: "Payroll portal times out on corp network while hotspot access still works.",
    tags: ["dns", "timeout", "https", "resolver", "networking"]
  },
  {
    id: "vpn-auth-loop-remote",
    title: "Remote user stuck in VPN auth loop",
    tier: "Troubleshooting",
    moduleId: "services-core",
    summary: "VPN connects, then repeatedly prompts for sign-in and drops the session.",
    tags: ["vpn", "authentication", "mfa", "token", "remote access"]
  }
];

function normalizeText(value) {
  return String(value ?? "")
    .toLowerCase()
    .replace(/[^\w\s-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function cleanMarkdown(markdown) {
  return String(markdown ?? "")
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/^#{1,6}\s+/gm, "")
    .replace(/[*_~>-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function makeSnippet(text, maxLength = 180) {
  const plain = cleanMarkdown(text);
  if (plain.length <= maxLength) {
    return plain;
  }
  return `${plain.slice(0, maxLength - 1).trim()}...`;
}

function buildSearchDocuments() {
  const moduleEntries = getAllModuleSummaries();
  const docs = [];

  moduleEntries.forEach((moduleEntry) => {
    const bundle = getLearningModuleById(moduleEntry.id);
    const sectionText = (bundle?.lessonSections ?? [])
      .map((section) => `${section.heading} ${section.body_markdown}`)
      .join(" ");

    docs.push({
      id: `module:${moduleEntry.id}`,
      type: "module",
      title: moduleEntry.title,
      subtitle: `Learning module (${moduleEntry.tier})`,
      route: `/learning/module/${moduleEntry.id}`,
      searchableText: normalizeText(`${moduleEntry.title} ${moduleEntry.tier} ${sectionText}`),
      snippet: makeSnippet(sectionText || moduleEntry.title),
      tags: [moduleEntry.tier, "learning", "module"]
    });

    (bundle?.lessonSections ?? []).forEach((section) => {
      const sectionTextValue = `${section.heading} ${section.body_markdown}`;
      docs.push({
        id: `module-section:${section.id}`,
        type: "module-section",
        title: section.heading,
        subtitle: `Section in ${moduleEntry.title}`,
        route: `/learning/module/${moduleEntry.id}#${section.id}`,
        searchableText: normalizeText(sectionTextValue),
        snippet: makeSnippet(section.body_markdown),
        tags: [moduleEntry.tier, "section", "lesson"]
      });
    });
  });

  LAB_SEARCH_CATALOG.forEach((lab) => {
    docs.push({
      id: `lab:${lab.id}`,
      type: "lab",
      title: lab.title,
      subtitle: `${lab.tier} lab`,
      route: `/learning/lab/${lab.id}`,
      searchableText: normalizeText(`${lab.title} ${lab.summary} ${lab.tags.join(" ")}`),
      snippet: makeSnippet(lab.summary),
      tags: [...lab.tags, "lab", lab.tier]
    });
  });

  getAllDocs().forEach((doc) => {
    docs.push({
      id: `doc:${doc.id}`,
      type: "doc",
      title: doc.title,
      subtitle: `Doc (${doc.category})`,
      route: `/docs/${doc.id}`,
      searchableText: normalizeText(`${doc.title} ${doc.summary} ${doc.tags.join(" ")} ${doc.body.join(" ")}`),
      snippet: makeSnippet(doc.summary),
      tags: [...doc.tags, "docs", doc.category]
    });
  });

  getAllRunbooks().forEach((runbook) => {
    docs.push({
      id: `runbook:${runbook.id}`,
      type: "runbook",
      title: runbook.title,
      subtitle: `Runbook (${runbook.category})`,
      route: `/runbooks/${runbook.id}`,
      searchableText: normalizeText(
        `${runbook.title} ${runbook.summary} ${runbook.tags.join(" ")} ${runbook.steps.join(" ")}`
      ),
      snippet: makeSnippet(runbook.summary),
      tags: [...runbook.tags, "runbook", runbook.category]
    });
  });

  return docs;
}

const SEARCH_DOCUMENTS = buildSearchDocuments();

function scoreDocument(document, normalizedQuery, tokens) {
  let score = 0;
  const title = normalizeText(document.title);
  const subtitle = normalizeText(document.subtitle);
  const tags = normalizeText(document.tags.join(" "));
  const body = document.searchableText;

  if (title.includes(normalizedQuery)) {
    score += 8;
  } else if (subtitle.includes(normalizedQuery)) {
    score += 5;
  } else if (body.includes(normalizedQuery)) {
    score += 3;
  }

  tokens.forEach((token) => {
    if (!token) {
      return;
    }
    if (title.includes(token)) {
      score += 4;
      return;
    }
    if (tags.includes(token)) {
      score += 2;
      return;
    }
    if (body.includes(token)) {
      score += 1;
    }
  });

  return score;
}

function searchContent(query) {
  const normalizedQuery = normalizeText(query);
  if (!normalizedQuery) {
    return [];
  }

  const tokens = normalizedQuery.split(" ").filter(Boolean);

  return SEARCH_DOCUMENTS
    .map((document) => ({
      ...document,
      score: scoreDocument(document, normalizedQuery, tokens)
    }))
    .filter((document) => document.score > 0)
    .sort((a, b) => {
      if (b.score !== a.score) {
        return b.score - a.score;
      }
      return a.title.localeCompare(b.title);
    });
}

export { searchContent };
