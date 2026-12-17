import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { weekdayLabel } from "../utils/dates.js";
import "./WorkloadChart.css";

export default function WorkloadChart({ days }) {
  const data = days.map((day) => ({
    label: weekdayLabel(day.date),
    hours: day.hours,
  }));

  return (
    <div className="chart-box">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          margin={{ top: 8, right: 8, bottom: 0, left: -16 }}
        >
          <CartesianGrid
            stroke="var(--border)"
            strokeDasharray="3 3"
            vertical={false}
          />
          <XAxis
            dataKey="label"
            tick={{ fill: "var(--muted)" }}
            stroke="var(--border)"
          />
          <YAxis
            tick={{ fill: "var(--muted)" }}
            stroke="var(--border)"
            allowDecimals
          />
          <Tooltip
            formatter={(value) => [`${value} h`, "Studied"]}
            contentStyle={{
              background: "var(--surface)",
              border: "1px solid var(--border)",
              color: "var(--text)",
            }}
            cursor={{ fill: "var(--bg)" }}
          />
          <Bar dataKey="hours" fill="var(--primary)" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
