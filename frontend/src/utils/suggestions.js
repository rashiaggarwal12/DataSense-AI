// Builds starter questions from a dataset schema.
//
// The backend's query engine is deterministic: open-ended prompts
// ("what trends stand out?") don't parse. These templates mirror the
// query shapes the engine supports, filled in with real column names.

const NUMERIC = /^(int|float|uint)/i;
const ID_LIKE = /(^|[\s_])(id|uuid|phone|zip|pin|code|number)$/i;

function isNumeric(col) {
  return NUMERIC.test(col.dtype);
}

function label(col) {
  return col.normalized_name || col.name.replace(/_/g, " ");
}

export function classifyColumns(columns = [], rowCount = 0) {
  const measures = columns.filter(
    (c) =>
      isNumeric(c) &&
      !ID_LIKE.test(label(c)) &&
      !(rowCount && /^u?int/i.test(c.dtype) && c.unique_count >= rowCount)
  );

  const dimensions = columns
    .filter(
      (c) =>
        !isNumeric(c) &&
        !/datetime/i.test(c.dtype) &&
        c.unique_count >= 2 &&
        c.unique_count <= 25
    )
    .sort((a, b) => a.unique_count - b.unique_count);

  return { measures, dimensions };
}

export function buildStarterSuggestions(columns, rowCount) {
  const { measures, dimensions } = classifyColumns(columns, rowCount);
  const out = ["describe this dataset"];

  const m = measures[0];
  // Prefer a dimension with a handful of values: reads well as a chart.
  const d =
    dimensions.find((c) => c.unique_count >= 3) ?? dimensions[0];

  if (m) out.push(`average ${label(m)}`);
  if (m && d) out.push(`average ${label(m)} by ${label(d)}`);
  if (m && d && d.unique_count > 3) out.push(`top 3 ${label(d)} by average ${label(m)}`);

  const sample = d?.sample_values?.find(
    (v) => typeof v === "string" && v.length < 30
  );
  if (d && sample) {
    out.push(`show rows where ${label(d)} is ${sample.toLowerCase()}`);
  }

  if (out.length < 4) out.push("show 10 rows");
  return out.slice(0, 5);
}

// Follow-ups offered under the latest answer.
export function buildFollowUps(response, mode) {
  if (!response || response.error || mode !== "analytics") return [];

  const table = response.table;
  const isGrouped =
    Array.isArray(table) &&
    table.length > 1 &&
    "label" in table[0] &&
    "value" in table[0];

  if (isGrouped) {
    const top = [...table].sort((a, b) => b.value - a.value)[0];
    return [
      `why is ${String(top.label).toLowerCase()} the highest?`,
      "explain this result",
    ];
  }

  if (response.type === "kpi") {
    return ["explain this result", "what does this tell us?"];
  }

  return [];
}
