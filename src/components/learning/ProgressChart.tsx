import { useTranslation } from "../../hooks/progress";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

type Activity = { name: string; correct: number; incorrect: number };
type ExamScore = { name: string; score: number };

export default function ProgressChart({
  activity,
  history,
}: {
  activity?: Activity[];
  history?: ExamScore[];
}) {
  const t = useTranslation();
  const axes = [
    <CartesianGrid
      key="grid"
      vertical={false}
      stroke="var(--border)"
      strokeDasharray="3 4"
    />,
    <XAxis
      key="x"
      dataKey="name"
      axisLine={false}
      tickLine={false}
      tickMargin={10}
      minTickGap={20}
      tick={{ fill: "var(--muted)", fontSize: 11 }}
    />,
    <YAxis
      key="y"
      domain={history ? [0, 100] : [0, "auto"]}
      allowDecimals={false}
      axisLine={false}
      tickLine={false}
      width={34}
      tick={{ fill: "var(--muted)", fontSize: 11 }}
      tickFormatter={(value) => (history ? `${value}%` : String(value))}
    />,
    <Tooltip
      key="tip"
      contentStyle={{
        background: "var(--surface)",
        borderColor: "var(--border)",
        borderRadius: 10,
        color: "var(--text)",
        boxShadow: "var(--shadow)",
      }}
      itemStyle={{ color: "var(--text)" }}
      cursor={{ fill: "var(--accent-soft)" }}
    />,
  ];
  return (
    <div className="progress-chart">
      <ResponsiveContainer width="100%" height={210}>
        {history ? (
          <LineChart
            data={history}
            margin={{ left: 0, right: 12, top: 8, bottom: 4 }}
            accessibilityLayer
          >
            {axes}
            <ReferenceLine y={85} stroke="var(--muted)" strokeDasharray="4 4" />
            <Line
              name={t("Score (%)")}
              dataKey="score"
              type="monotone"
              stroke="var(--accent-fill)"
              strokeWidth={3}
              dot={{
                r: 4,
                fill: "var(--accent-fill)",
                stroke: "var(--surface)",
              }}
              isAnimationActive={false}
            />
          </LineChart>
        ) : (
          <BarChart
            data={activity}
            margin={{ left: 0, right: 6, top: 8, bottom: 4 }}
            accessibilityLayer
          >
            {axes}
            <Bar
              name={t("Correct")}
              dataKey="correct"
              stackId="answers"
              fill="var(--chart-correct)"
              maxBarSize={28}
              isAnimationActive={false}
              radius={[3, 3, 0, 0]}
            />
            <Bar
              name={t("Incorrect")}
              dataKey="incorrect"
              stackId="answers"
              fill="var(--chart-incorrect)"
              maxBarSize={28}
              isAnimationActive={false}
              radius={[3, 3, 0, 0]}
            />
          </BarChart>
        )}
      </ResponsiveContainer>
    </div>
  );
}
