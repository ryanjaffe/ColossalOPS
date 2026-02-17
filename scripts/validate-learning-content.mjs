import fs from "node:fs/promises";
import path from "node:path";

const CONTENT_DIR = path.resolve("src/content/generated");

function isNonEmptyString(value) {
  return typeof value === "string" && value.trim().length > 0;
}

function isPositiveInteger(value) {
  return Number.isInteger(value) && value > 0;
}

function validateModule(module) {
  if (!module || typeof module !== "object") {
    throw new Error("`module` must be an object.");
  }

  const requiredStringFields = ["id", "slug", "title", "tier", "status", "source_file"];
  for (const field of requiredStringFields) {
    if (!isNonEmptyString(module[field])) {
      throw new Error(`module.${field} must be a non-empty string.`);
    }
  }

  if (!isPositiveInteger(module.version)) {
    throw new Error("module.version must be a positive integer.");
  }
}

function validateLessonSections(lessonSections, moduleId) {
  if (!Array.isArray(lessonSections) || lessonSections.length === 0) {
    throw new Error("`lessonSections` must be a non-empty array.");
  }

  const seenIds = new Set();
  const seenOrderIndexes = new Set();
  const validSectionTypes = new Set(["explanation", "checkpoint", "callout"]);

  lessonSections.forEach((section, index) => {
    const label = `lessonSections[${index}]`;
    if (!section || typeof section !== "object") {
      throw new Error(`${label} must be an object.`);
    }

    const requiredStringFields = ["id", "module_id", "heading", "section_type", "body_markdown"];
    for (const field of requiredStringFields) {
      if (!isNonEmptyString(section[field])) {
        throw new Error(`${label}.${field} must be a non-empty string.`);
      }
    }

    if (!isPositiveInteger(section.order_index)) {
      throw new Error(`${label}.order_index must be a positive integer.`);
    }

    if (section.module_id !== moduleId) {
      throw new Error(`${label}.module_id must match module.id.`);
    }

    if (!validSectionTypes.has(section.section_type)) {
      throw new Error(
        `${label}.section_type must be one of: ${Array.from(validSectionTypes).join(", ")}.`
      );
    }

    if (seenIds.has(section.id)) {
      throw new Error(`${label}.id must be unique. Duplicate: ${section.id}`);
    }
    seenIds.add(section.id);

    if (seenOrderIndexes.has(section.order_index)) {
      throw new Error(
        `${label}.order_index must be unique. Duplicate: ${section.order_index}`
      );
    }
    seenOrderIndexes.add(section.order_index);
  });

  const sorted = [...lessonSections].sort((a, b) => a.order_index - b.order_index);
  sorted.forEach((section, idx) => {
    const expected = idx + 1;
    if (section.order_index !== expected) {
      throw new Error(
        `lessonSections order_index must be contiguous starting at 1. Missing or out-of-order at ${expected}.`
      );
    }
  });
}

async function listJsonFiles(dirPath) {
  const entries = await fs.readdir(dirPath, { withFileTypes: true });
  const files = await Promise.all(
    entries.map(async (entry) => {
      const resolved = path.join(dirPath, entry.name);
      if (entry.isDirectory()) {
        return listJsonFiles(resolved);
      }
      if (entry.isFile() && entry.name.endsWith(".json")) {
        return [resolved];
      }
      return [];
    })
  );

  return files.flat().sort();
}

async function run() {
  const jsonFiles = await listJsonFiles(CONTENT_DIR);
  if (jsonFiles.length === 0) {
    throw new Error(`No generated JSON files found in ${CONTENT_DIR}.`);
  }

  const seenModuleIds = new Set();

  for (const filePath of jsonFiles) {
    const raw = await fs.readFile(filePath, "utf8");
    const parsed = JSON.parse(raw);

    if (!parsed || typeof parsed !== "object") {
      throw new Error(`${filePath}: generated content root must be an object.`);
    }

    validateModule(parsed.module);
    validateLessonSections(parsed.lessonSections, parsed.module.id);

    if (seenModuleIds.has(parsed.module.id)) {
      throw new Error(`Duplicate module.id across generated files: ${parsed.module.id}`);
    }
    seenModuleIds.add(parsed.module.id);

    console.log(
      `Validated ${filePath}: module '${parsed.module.id}' with ${parsed.lessonSections.length} sections.`
    );
  }

  console.log(`Validated ${jsonFiles.length} generated content file(s).`);
}

run().catch((error) => {
  console.error(error.message || error);
  process.exit(1);
});
