'use client';

import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip } from 'recharts';

interface SalaryRangeChartProps {
  data?: Array<{ percentile: string; salary: number }>;
}

export function SalaryRangeChart({
  data = [
    { percentile: '10th', salary: 9.0 },
    { percentile: '25th', salary: 12.0 },
    { percentile: '50th', salary: 15.0 },
    { percentile: '75th', salary: 19.5 },
    { percentile: '90th', salary: 24.0 },
  ],
}: SalaryRangeChartProps) {
  return (
    <div className="w-full h-64 bg-white p-4 rounded-card border border-surface-border shadow-subtle">
      <div className="flex items-center justify-between mb-4">
        <h4 className="text-xs font-semibold text-navy">Market Salary Percentile Curve (INR Lakhs / yr)</h4>
        <span className="text-[11px] font-mono text-navy-muted">Source: Verified RAG Corpus</span>
      </div>
      <ResponsiveContainer width="100%" height="80%">
        <AreaChart data={data}>
          <defs>
            <linearGradient id="salaryGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#2563EB" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#2563EB" stopOpacity={0.0} />
            </linearGradient>
          </defs>
          <XAxis dataKey="percentile" stroke="#94A3B8" fontSize={11} />
          <YAxis stroke="#94A3B8" fontSize={11} tickFormatter={(val) => `₹${val}L`} />
          <Tooltip
            formatter={(value: number) => [`₹${value} Lakhs / yr`, 'Estimated Salary']}
            contentStyle={{ backgroundColor: '#0F172A', color: '#FFFFFF', borderRadius: '8px', fontSize: '12px' }}
          />
          <Area type="monotone" dataKey="salary" stroke="#2563EB" strokeWidth={2} fillOpacity={1} fill="url(#salaryGradient)" />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
