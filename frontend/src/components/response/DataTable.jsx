import SafeCellRenderer from "../../utils/SafeCellRenderer";
import { formatNumber, humanize, splitTitle } from "../../utils/format";

// `title` is passed for grouped label/value tables so the generic
// headers can be replaced with the real dimension and measure names.
export default function DataTable({ rows, title }) {
  if (!rows?.length) return null;

  const keys = Object.keys(rows[0]);
  const named = title ? splitTitle(title) : null;

  const headerFor = (key) => {
    if (named && key === "label") return named.dimension;
    if (named && key === "value") return named.measure;
    return humanize(key);
  };

  const numericCols = new Set(
    keys.filter((k) => rows.every((r) => r[k] == null || typeof r[k] === "number"))
  );

  return (
    <div className="ds-table-wrap">
      <table className="ds-table">
        <thead>
          <tr>
            {keys.map((k) => (
              <th key={k} className={numericCols.has(k) ? "num" : ""}>
                {headerFor(k)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i}>
              {keys.map((k) => (
                <td key={k} className={numericCols.has(k) ? "num" : ""}>
                  {typeof row[k] === "number"
                    ? formatNumber(row[k])
                    : SafeCellRenderer.renderCell(row[k])}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
