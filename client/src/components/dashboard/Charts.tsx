import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, PieChart, Pie, Cell, CartesianGrid } from 'recharts';

// --- Race Distribution Chart ---

export function RaceDistributionChart({ data }: { data: Record<string, number> }) {
  // Transform object to array for Recharts
  const chartData = Object.entries(data).map(([name, value]) => ({
    name,
    value,
  })).sort((a, b) => b.value - a.value); // Sort descending

  return (
    <div className="h-[300px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={chartData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
          <XAxis 
            dataKey="name" 
            axisLine={false}
            tickLine={false}
            tick={{ fill: '#6B7280', fontSize: 12 }}
            dy={10}
            interval={0}
            angle={-20}
            textAnchor="end"
            height={60}
          />
          <YAxis 
            axisLine={false}
            tickLine={false}
            tick={{ fill: '#6B7280', fontSize: 12 }}
          />
          <Tooltip 
            cursor={{ fill: '#F3F4F6' }}
            contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
          />
          <Bar 
            dataKey="value" 
            fill="hsl(var(--primary))" 
            radius={[6, 6, 0, 0]}
            animationDuration={1500}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

// --- Education vs Wealth Chart ---

export function EducationWealthChart({ 
  percentAdvRich, 
  percentNonAdvRich 
}: { 
  percentAdvRich: number; 
  percentNonAdvRich: number 
}) {
  const data = [
    { name: 'Advanced Edu (>50K)', value: percentAdvRich, fill: 'hsl(var(--primary))' },
    { name: 'No Advanced Edu (>50K)', value: percentNonAdvRich, fill: 'hsl(var(--muted-foreground))' },
    { name: 'Others', value: 100 - (percentAdvRich + percentNonAdvRich), fill: '#E5E7EB' },
  ];

  return (
    <div className="h-[300px] w-full relative">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={60}
            outerRadius={80}
            paddingAngle={5}
            dataKey="value"
          >
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.fill} strokeWidth={0} />
            ))}
          </Pie>
          <Tooltip 
             contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
             formatter={(value: number) => [`${value.toFixed(1)}%`, 'Percentage']}
          />
        </PieChart>
      </ResponsiveContainer>
      {/* Center Text Overlay */}
      <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
        <span className="text-3xl font-bold font-display text-primary">{percentAdvRich.toFixed(1)}%</span>
        <span className="text-xs text-muted-foreground font-medium">Advanced Rich</span>
      </div>
    </div>
  );
}
