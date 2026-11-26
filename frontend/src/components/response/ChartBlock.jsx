import { useId } from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  LabelList,
} from "recharts";
import { formatNumber, formatCompact, splitTitle } from "../../utils/format";

const INK_MUTED = "#6B7280";
const GRID = "#EEEAFB";
const ROW_H = 34;
const MAX_BARS = 20;

function ChartTooltip({ active, payload, measure }) {
  if (!active || !payload?.length) return null;
  const { name, value } = payload[0].payload;
  return (
    <div className="custom-tooltip">
      <div className="custom-tooltip-label">{name}</div>
      <div className="custom-tooltip-value">
        <span className="custom-tooltip-swatch" />
        {measure}: <strong>{formatNumber(value)}</strong>
      </div>
    </div>
  );
}

export default function ChartBlock({ rows, title }) {
  const gradId = `bar-grad-${useId().replace(/:/g, "")}`;
  const data = rows
    .map((r) => ({ name: String(r.label), value: Number(r.value) }))
    .filter((r) => Number.isFinite(r.value))
    .slice(0, MAX_BARS);

  if (data.length < 2) return null;

  const { measure } = splitTitle(title);
  const maxIdx = data.reduce((m, d, i) => (d.value > data[m].value ? i : m), 0);
  const longest = Math.max(...data.map((d) => d.name.length));
  const labelWidth = Math.min(170, Math.max(60, longest * 8 + 14));

  return (
    <div className="ds-chart-area" role="img" aria-label={`Bar chart: ${title}`}>
      <ResponsiveContainer width="100%" height={data.length * ROW_H + 36}>
        <BarChart
          data={data}
          layout="vertical"
          margin={{ top: 4, right: 56, bottom: 4, left: 0 }}
          barCategoryGap={6}
        >
          <defs>
            {/* Stop colours come from theme tokens, so the gradient follows light/dark mode. */}
            <linearGradient id={gradId} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" style={{ stopColor: "var(--chart-bar)" }} />
              <stop offset="100%" style={{ stopColor: "var(--chart-bar-end)" }} />
            </linearGradient>
          </defs>
          <CartesianGrid horizontal={false} stroke={GRID} />
          <XAxis
            type="number"
            tickFormatter={formatCompact}
            tick={{ fontSize: 11, fill: INK_MUTED }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            type="category"
            dataKey="name"
            width={labelWidth}
            tick={{ fontSize: 12, fill: "#374151" }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip
            cursor={{ fill: "rgba(124,58,237,0.06)" }}
            content={<ChartTooltip measure={measure} />}
          />
          <Bar
            dataKey="value"
            fill={`url(#${gradId})`}
            radius={[0, 4, 4, 0]}
            maxBarSize={22}
            isAnimationActive={false} // CSS handles the staggered grow-in
          >
            {data.map((d, i) => (
              <Cell
                key={d.name}
                fill={`url(#${gradId})`}
                fillOpacity={i === maxIdx ? 1 : 0.78}
                className={i === maxIdx ? "ds-bar-top" : undefined}
              />
            ))}
            <LabelList
              dataKey="value"
              position="right"
              content={({ x, y, width, height, value, index }) =>
                index === maxIdx ? (
                  <text
                    x={x + width + 6}
                    y={y + height / 2}
                    dominantBaseline="central"
                    fontSize={11}
                    fontWeight={600}
                    className="ds-chart-value"
                  >
                    {formatCompact(value)}
                  </text>
                ) : null
              }
            />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
