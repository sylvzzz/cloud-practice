import { useTranslation } from "../../hooks/progress";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

type Datum = { name: string; score: number };

export default function ProgressChart({
  data,
  history = false,
}: {
  data: Datum[];
  history?: boolean;
}) {
  const t = useTranslation();
  const axes = [
    <CartesianGrid
      key="grid"
      vertical={false}
      strokeDasharray="3 3"
      stroke="var(--border)"
    />,
    <XAxis
      key="x"
      dataKey="name"
      tick={{ fill: "var(--muted)", fontSize: 12 }}
    />,
    <YAxis
      key="y"
      domain={[0, 100]}
      tick={{ fill: "var(--muted)", fontSize: 12 }}
    />,
    <Tooltip
      key="tip"
      contentStyle={{
        background: "var(--surface)",
        borderColor: "var(--border)",
        borderRadius: 12,
        color: "var(--text)",
      }}
      itemStyle={{ color: "var(--text)" }}
      cursor={{ fill: "var(--accent-soft)" }}
    />,
  ];
  return (
    <ResponsiveContainer width="100%" height={220}>
      {history ? (
        <LineChart data={data}>
          {axes}
          <Line
            name={t("Score (%)")}
            dataKey="score"
            stroke="var(--accent-fill)"
            strokeWidth={2}
            isAnimationActive={false}
          />
        </LineChart>
      ) : (
        <BarChart data={data}>
          {axes}
          <Bar
            name={t("Accuracy (%)")}
            dataKey="score"
            fill="var(--accent-fill)"
            radius={[6, 6, 0, 0]}
            isAnimationActive={false}
          />
        </BarChart>
      )}
    </ResponsiveContainer>
  );
}
