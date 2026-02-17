function assertObject(value, label) {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new Error(`${label} must be an object.`);
  }
}

function assertNonEmptyString(value, label) {
  if (typeof value !== "string" || value.trim().length === 0) {
    throw new Error(`${label} must be a non-empty string.`);
  }
}

function assertArray(value, label) {
  if (!Array.isArray(value)) {
    throw new Error(`${label} must be an array.`);
  }
}

function assertStringArray(value, label) {
  assertArray(value, label);
  value.forEach((item, index) => {
    if (typeof item !== "string") {
      throw new Error(`${label}[${index}] must be a string.`);
    }
  });
}

function assertModulesListShape(payload) {
  assertArray(payload, "Modules list response");
  payload.forEach((module, index) => {
    assertObject(module, `Modules list item ${index}`);
    assertNonEmptyString(module.id, `Modules list item ${index}.id`);
    assertNonEmptyString(module.slug, `Modules list item ${index}.slug`);
    assertNonEmptyString(module.title, `Modules list item ${index}.title`);
  });
}

function assertModuleShape(payload) {
  assertObject(payload, "Module response");
  assertNonEmptyString(payload.id, "Module response.id");
  assertNonEmptyString(payload.slug, "Module response.slug");
  assertNonEmptyString(payload.title, "Module response.title");
  assertArray(payload.sections, "Module response.sections");

  payload.sections.forEach((section, index) => {
    assertObject(section, `Module section ${index}`);
    assertNonEmptyString(section.id, `Module section ${index}.id`);
    if (!Number.isInteger(section.order_index) || section.order_index < 1) {
      throw new Error(`Module section ${index}.order_index must be a positive integer.`);
    }
    assertNonEmptyString(section.heading, `Module section ${index}.heading`);
    assertNonEmptyString(section.section_type, `Module section ${index}.section_type`);
    if (typeof section.body_markdown !== "string") {
      throw new Error(`Module section ${index}.body_markdown must be a string.`);
    }
  });
}

function assertLabScenarioShape(payload) {
  assertObject(payload, "Lab response");
  assertNonEmptyString(payload.id, "Lab response.id");
  assertNonEmptyString(payload.slug, "Lab response.slug");
  assertNonEmptyString(payload.title, "Lab response.title");
  assertObject(payload.case_file, "Lab case_file");
  assertObject(payload.branching, "Lab branching");
  assertObject(payload.tool_outputs, "Lab tool_outputs");

  assertNonEmptyString(payload.case_file.severity, "Lab case_file.severity");
  assertNonEmptyString(payload.case_file.requester, "Lab case_file.requester");
  assertNonEmptyString(payload.case_file.ticket, "Lab case_file.ticket");
  assertNonEmptyString(payload.case_file.user_quote, "Lab case_file.user_quote");
  assertStringArray(payload.case_file.constraints, "Lab case_file.constraints");
  assertNonEmptyString(payload.case_file.known_good, "Lab case_file.known_good");
  assertNonEmptyString(payload.case_file.verification, "Lab case_file.verification");

  assertNonEmptyString(payload.branching.prompt, "Lab branching.prompt");
  assertArray(payload.branching.options, "Lab branching.options");
  payload.branching.options.forEach((option, index) => {
    assertObject(option, `Lab branching option ${index}`);
    assertNonEmptyString(option.id, `Lab branching option ${index}.id`);
    assertNonEmptyString(option.label, `Lab branching option ${index}.label`);
    assertNonEmptyString(option.rationale, `Lab branching option ${index}.rationale`);
    assertNonEmptyString(option.outcome, `Lab branching option ${index}.outcome`);
    assertNonEmptyString(
      option.recommended_tool,
      `Lab branching option ${index}.recommended_tool`
    );
  });

  const toolEntries = Object.entries(payload.tool_outputs);
  if (toolEntries.length === 0) {
    throw new Error("Lab tool_outputs must include at least one tool.");
  }
  toolEntries.forEach(([tool, lines]) => {
    if (!tool || typeof tool !== "string") {
      throw new Error("Lab tool_outputs key must be a non-empty string.");
    }
    assertStringArray(lines, `Lab tool_outputs.${tool}`);
  });
}

function assertLatestAttemptShape(payload) {
  assertObject(payload, "Latest attempt response");
  assertNonEmptyString(
    payload.attempt_id ?? payload.id ?? "",
    "Latest attempt response.attempt_id"
  );

  if (
    payload.diagnosis_text !== undefined &&
    payload.diagnosis_text !== null &&
    typeof payload.diagnosis_text !== "string"
  ) {
    throw new Error("Latest attempt response.diagnosis_text must be string or null.");
  }

  if (
    payload.fix_text !== undefined &&
    payload.fix_text !== null &&
    typeof payload.fix_text !== "string"
  ) {
    throw new Error("Latest attempt response.fix_text must be string or null.");
  }

  const evidenceRows = payload.evidence ?? payload.evidence_items ?? [];
  if (!Array.isArray(evidenceRows)) {
    throw new Error("Latest attempt response evidence must be an array.");
  }
  evidenceRows.forEach((row, index) => {
    assertObject(row, `Latest attempt evidence ${index}`);
    assertNonEmptyString(row.id ?? `row-${index}`, `Latest attempt evidence ${index}.id`);
    assertNonEmptyString(
      row.content_text ?? row.text ?? "",
      `Latest attempt evidence ${index}.content_text`
    );
  });
}

export {
  assertLabScenarioShape,
  assertLatestAttemptShape,
  assertModuleShape,
  assertModulesListShape
};
