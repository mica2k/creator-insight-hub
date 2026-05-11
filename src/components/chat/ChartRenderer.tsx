import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from "recharts";

type ChartSpec = {
  type: "bar" | "line" | "pie";
  title: string;
  xKey: string;
  yKey: string;
  data: Array<Record<string, string | number>>;
};

const COLORS = ["#2196F3", "#00BCD4", "#4CAF50", "#FF9800", "#9C27B0", "#F44336"];

export function ChartRenderer({ spec }: { spec: ChartSpec }) {
  return (
    <div className="my-3 rounded-lg border border-border bg-card p-4">
      <div className="text-sm font-semibold text-foreground mb-3">{spec.title}</div>
      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          {spec.type === "bar" ? (
            <BarChart data={spec.data}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey={spec.xKey} stroke="hsl(var(--muted-foreground))" fontSize={11} />
              <YAxis stroke="hsl(var(--muted-foreground))" fontSize={11} />
              <Tooltip />
              <Bar dataKey={spec.yKey} fill="#2196F3" radius={[4, 4, 0, 0]} />
            </BarChart>
          ) : spec.type === "line" ? (
            <LineChart data={spec.data}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey={spec.xKey} stroke="hsl(var(--muted-foreground))" fontSize={11} />
              <YAxis stroke="hsl(var(--muted-foreground))" fontSize={11} />
              <Tooltip />
              <Line type="monotone" dataKey={spec.yKey} stroke="#2196F3" strokeWidth={2} dot={{ r: 3 }} />
            </LineChart>
          ) : (
            <PieChart>
              <Pie data={spec.data} dataKey={spec.yKey} nameKey={spec.xKey} cx="50%" cy="50%" outerRadius={80} label>
                {spec.data.map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          )}
        </ResponsiveContainer>
      </div>
    </div>
  );
}