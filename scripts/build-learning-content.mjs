import fs from "node:fs/promises";
import path from "node:path";

const BUILD_JOBS = [
  {
    inputPath: path.resolve(
      "PLANNING DOCUMENTS/Learning Hub Feature - Planning Documents/4 - Networking Tier Lesson.md"
    ),
    outputPath: path.resolve("src/content/generated/networking-primitives.json"),
    module: {
      id: "networking-primitives",
      slug: "networking-primitives",
      title: "Networking Primitives",
      tier: "networking",
      status: "published",
      version: 1,
      source_file: "4 - Networking Tier Lesson.md"
    }
  },
  {
    inputPath: path.resolve(
      "PLANNING DOCUMENTS/Learning Hub Feature - Planning Documents/5 - Services Tier.md"
    ),
    outputPath: path.resolve("src/content/generated/services-core.json"),
    module: {
      id: "services-core",
      slug: "services-core",
      title: "Services Core",
      tier: "services",
      status: "published",
      version: 1,
      source_file: "5 - Services Tier.md"
    }
  }
];

function toId(value) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function normalizeHeading(text) {
  return text
    .replace(/\*\*/g, "")
    .replace(/_/g, "")
    .replace(/`/g, "")
    .trim();
}

function inferSectionType(heading) {
  const value = heading.toLowerCase();
  if (value.includes("checkpoint")) {
    return "checkpoint";
  }
  if (value.includes("rule of thumb") || value.includes("fast checks")) {
    return "callout";
  }
  return "explanation";
}

function parseLesson(markdownText, moduleDefaults) {
  const lines = markdownText.split("\n");

  const module = { ...moduleDefaults };

  const lessonSections = [];
  let currentSection = null;
  let orderIndex = 1;

  for (const rawLine of lines) {
    const line = rawLine.trimEnd();
    const trimmed = line.trim();

    if (trimmed.startsWith("# Module") && module.title === moduleDefaults.title) {
      module.title = normalizeHeading(trimmed.replace(/^#\s*/, ""));
      continue;
    }

    if (trimmed.startsWith("### ")) {
      if (currentSection) {
        lessonSections.push(currentSection);
      }

      const heading = normalizeHeading(trimmed.slice(4));
      currentSection = {
        id: `${module.id}-s${String(orderIndex).padStart(2, "0")}-${toId(heading)}`,
        module_id: module.id,
        order_index: orderIndex,
        heading,
        section_type: inferSectionType(heading),
        body_markdown: ""
      };
      orderIndex += 1;
      continue;
    }

    if (!currentSection) {
      continue;
    }

    if (!currentSection.body_markdown) {
      currentSection.body_markdown = line;
    } else {
      currentSection.body_markdown += `\n${line}`;
    }
  }

  if (currentSection) {
    lessonSections.push(currentSection);
  }

  return { module, lessonSections };
}

async function run() {
  for (const job of BUILD_JOBS) {
    const source = await fs.readFile(job.inputPath, "utf8");
    const structured = parseLesson(source, job.module);
    await fs.mkdir(path.dirname(job.outputPath), { recursive: true });
    await fs.writeFile(job.outputPath, `${JSON.stringify(structured, null, 2)}\n`, "utf8");
    console.log(`Wrote ${job.outputPath}`);
    console.log(`Sections: ${structured.lessonSections.length}`);
  }
}

run().catch((error) => {
  console.error(error);
  process.exit(1);
});
