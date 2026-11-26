import { useState } from "react";
import SparkleAvatar from "./SparkleAvatar";
import DataTable from "../response/DataTable";
import { Icon } from "../ui/Icons";

const PREVIEW_COUNT = 8;

function typeOf(col) {
  if (/^(int|float|uint)/i.test(col.dtype)) return { label: "123", cls: "num" };
  if (col.dtype === "bool") return { label: "T/F", cls: "bool" };
  if (/datetime/i.test(col.dtype)) return { label: "date", cls: "date" };
  return { label: "Abc", cls: "text" };
}

export default function WelcomeCard({ dataset }) {
  const [expanded, setExpanded] = useState(false);
  const columns = dataset.schema ?? [];
  const preview = dataset.preview ?? [];
  const shown = expanded ? columns : columns.slice(0, PREVIEW_COUNT);

  return (
    <div className="ds-assistant-row">
      <SparkleAvatar size="sm" />

      <div className="ds-assistant-body">
        <div className="ds-welcome-card">
          <div className="ds-welcome-title">
            <em>{dataset.name}</em> is ready
          </div>

          <div className="ds-welcome-stats">
            <div className="ds-stat">
              <div className="ds-stat-value">
                {Number(dataset.rows).toLocaleString()}
              </div>
              <div className="ds-stat-label">rows</div>
            </div>
            <div className="ds-stat">
              <div className="ds-stat-value">{dataset.columns}</div>
              <div className="ds-stat-label">columns</div>
            </div>
          </div>

          {columns.length > 0 && (
            <section className="ds-welcome-section">
              <div className="ds-section-label">Columns</div>
              <div className="ds-col-list">
                {shown.map((c) => {
                  const t = typeOf(c);
                  return (
                    <span
                      key={c.name}
                      className="ds-col-chip"
                      title={`${c.unique_count.toLocaleString()} unique values`}
                    >
                      <span className={`ds-col-type ${t.cls}`}>{t.label}</span>
                      {c.normalized_name || c.name}
                    </span>
                  );
                })}
                {columns.length > PREVIEW_COUNT && (
                  <button
                    className="ds-col-more"
                    onClick={() => setExpanded((v) => !v)}
                  >
                    {expanded
                      ? "Show less"
                      : `+${columns.length - PREVIEW_COUNT} more`}
                  </button>
                )}
              </div>
            </section>
          )}

          {preview.length > 0 && (
            <section className="ds-welcome-section ds-preview">
              <div className="ds-section-label">
                <Icon.Table />
                Preview
                <span className="ds-section-hint">
                  first {preview.length} of {Number(dataset.rows).toLocaleString()} rows
                  {dataset.columns > 6 && " · scroll sideways for more columns"}
                </span>
              </div>
              <DataTable rows={preview} />
            </section>
          )}

          <div className="ds-welcome-sub">
            Ask about averages, totals, counts, rankings or filtered rows.
            Refer to columns by name. Once you have a result, ask{" "}
            <em>why</em> to get an AI explanation.
          </div>
        </div>
      </div>
    </div>
  );
}
