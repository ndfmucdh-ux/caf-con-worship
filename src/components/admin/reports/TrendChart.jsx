import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';

export default function TrendChart({ data, series, format = (v) => v, locale }) {
  return <div className="h-64 w-full"><ResponsiveContainer>
    <AreaChart data={data} margin={{ left: 0, right: 8, top: 8 }}>
      <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
      <XAxis dataKey="week" tick={{ fontSize: 11 }} tickFormatter={(w) => new Date(`${w}T00:00`).toLocaleDateString(locale, { month: 'short', day: 'numeric' })} />
      <YAxis tick={{ fontSize: 11 }} tickFormatter={format} width={56} allowDecimals={false} />
      <Tooltip formatter={(v) => format(v)} labelFormatter={(w) => new Date(`${w}T00:00`).toLocaleDateString(locale)} />
      {series.map(([key, name, color]) => <Area key={key} type="monotone" dataKey={key} name={name} stroke={color} fill={color} fillOpacity={0.15} />)}
    </AreaChart>
  </ResponsiveContainer></div>;
}