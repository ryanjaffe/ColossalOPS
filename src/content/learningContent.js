import networkingPrimitives from "./generated/networking-primitives.json";
import servicesCore from "./generated/services-core.json";

const generatedModules = [networkingPrimitives, servicesCore];

const byModuleId = new Map(generatedModules.map((entry) => [entry.module.id, entry]));

const moduleSummaries = generatedModules
  .map((entry) => ({
    id: entry.module.id,
    slug: entry.module.slug,
    title: entry.module.title,
    tier: entry.module.tier,
    status: entry.module.status,
    version: entry.module.version
  }))
  .sort((a, b) => a.title.localeCompare(b.title));

function getDefaultModuleId() {
  return generatedModules[0]?.module?.id ?? "networking-primitives";
}

function getAllModuleSummaries() {
  return moduleSummaries;
}

function getLearningModuleById(moduleId) {
  return byModuleId.get(moduleId) ?? null;
}

export { getAllModuleSummaries, getDefaultModuleId, getLearningModuleById };
