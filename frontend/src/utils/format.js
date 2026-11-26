const nf = new Intl.NumberFormat(undefined, { maximumFractionDigits: 2 });
const compact = new Intl.NumberFormat(undefined, {
  notation: "compact",
  maximumFractionDigits: 1,
});

export function formatNumber(value) {
  return Number.isFinite(value) ? nf.format(value) : "—";
}

export function formatCompact(value) {
  return Number.isFinite(value) ? compact.format(value) : "";
}

// "Average Transaction Amount by City" -> { measure, dimension }
export function splitTitle(title = "") {
  const i = title.lastIndexOf(" by ");
  if (i === -1) return { measure: title || "Value", dimension: "Group" };
  return { measure: title.slice(0, i), dimension: title.slice(i + 4) };
}

export function humanize(key) {
  return String(key)
    .replace(/_/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
}
