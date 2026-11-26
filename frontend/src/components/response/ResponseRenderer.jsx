import ChartBlock from "./ChartBlock";
import DataTable from "./DataTable";
import InsightBlock from "./InsightBlock";
import { Icon } from "../ui/Icons";
import { formatNumber } from "../../utils/format";
import SafeCellRenderer from "../../utils/SafeCellRenderer";
import { useCountUp } from "../../utils/motion";

function KpiValue({ value, animate }) {
  const n = useCountUp(value, animate);
  // Integer results (counts) stay whole numbers while counting.
  return formatNumber(Number.isInteger(value) ? Math.round(n) : n);
}

const FRIENDLY_ERRORS = {
  "No matching column found.":
    "I couldn't match that to a column in this dataset. Try naming a column directly, e.g. “average <column> by <column>”.",
};

function SourceBadge({ mode }) {
  if (mode === "analytics") {
    return (
      <span className="ds-badge computed" title="Computed deterministically with Python and pandas">
        <Icon.Check /> Computed with pandas
      </span>
    );
  }
  return (
    <span className="ds-badge ai" title="Written by Gemini from verified results and dataset metadata">
      <Icon.Sparkle size={13} /> AI interpretation
    </span>
  );
}

function isGrouped(table) {
  return (
    Array.isArray(table) &&
    table.length > 0 &&
    Object.keys(table[0]).length === 2 &&
    "label" in table[0] &&
    "value" in table[0]
  );
}

export default function ResponseRenderer({ response, mode, animate = true }) {
  if (!response || response.error) {
    const msg = response?.error ?? "No response received.";
    return (
      <div className="ds-error-card" role="alert">
        <Icon.Alert />
        <div>{FRIENDLY_ERRORS[msg] ?? msg}</div>
      </div>
    );
  }

  const { type, title, insight, table, metadata, chart, value } = response;

  return (
    <div className={`ds-response-card${animate ? "" : " ds-static"}`}>
      <div className="ds-response-head">
        <div className="ds-response-title">{title || "Result"}</div>
        <SourceBadge mode={mode} />
      </div>

      <div className="ds-response-body">
        {type === "kpi" && (
          <div className="ds-kpi">
            {typeof value === "number"
              ? <KpiValue value={value} animate={animate} />
              : SafeCellRenderer.renderCell(value)}
          </div>
        )}

        {insight && (
          <InsightBlock
            text={insight}
            label={type === "insight" ? null : "Key insight"}
            animate={animate}
          />
        )}

        {type === "structured" && (
          <>
            {chart && isGrouped(table) && table.length > 1 && (
              <ChartBlock rows={table} title={title} />
            )}

            {metadata && (
              <div className="ds-table-meta">
                <Icon.Table />
                {metadata.truncated ? (
                  <>
                    Showing <strong>{metadata.returned_rows}</strong> of{" "}
                    <strong>
                      {Number(metadata.total_matching_rows).toLocaleString()}
                    </strong>{" "}
                    matching rows
                  </>
                ) : (
                  <>
                    <strong>{metadata.returned_rows}</strong> matching rows
                  </>
                )}
              </div>
            )}

            <DataTable rows={table} title={isGrouped(table) ? title : null} />
          </>
        )}

        {!["kpi", "structured", "insight", "ai"].includes(type) && (
          <pre className="ds-raw">
            {response.message ?? JSON.stringify(response, null, 2).slice(0, 400)}
          </pre>
        )}
      </div>
    </div>
  );
}
