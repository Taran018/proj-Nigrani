'use client';

import React, { useMemo, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, LabelList } from 'recharts';
import { useReducedMotion } from 'framer-motion';
import { TopContractor } from '@/lib/types';
import { formatCurrency } from '@/utils/formatters';
import { useTheme } from '@/context/ThemeContext';

interface ContractorsBarChartProps {
  data: TopContractor[];
  totalExpenditure?: number;
}

// Restrained palette aligned with government financial reporting
const COLORS = [
  '#355C48', // Forest Green
  '#A98245', // Muted Gold
  '#72756D', // Warm Grey
  '#5C6B5E', // Muted Sage
  '#B6534B', // Terracotta
  '#C89D5A', // Warm Ochre
  '#39765B', // Deep Emerald
  '#8C9184', // Neutral Olive Grey
  '#252820', // Charcoal
  '#B27B36', // Warm Bronze
];

interface TooltipProps {
  active?: boolean;
  payload?: Array<{ value: number }>;
  label?: string;
  totalExpenditure?: number;
}

const CustomTooltip = ({ active, payload, label, totalExpenditure }: TooltipProps) => {
  const { theme } = useTheme();
  if (active && payload && payload.length) {
    const cardBg = theme === 'dark' ? '#252820' : '#FFFFFF';
    const textColor = theme === 'dark' ? '#E8E3D8' : '#252820';
    const labelColor = theme === 'dark' ? '#95988F' : '#72756D';
    const border = theme === 'dark' ? '1px solid #3E4239' : '1px solid #E4E1D8';
    const valueColor = theme === 'dark' ? '#D6AD68' : '#355C48';
    const val = payload[0].value;
    const share = totalExpenditure && totalExpenditure > 0 ? ((val / totalExpenditure) * 100).toFixed(1) : null;

    return (
      <div
        style={{
          backgroundColor: cardBg,
          border,
          padding: '12px 16px',
          borderRadius: '6px',
          boxShadow: '0 4px 16px rgba(37, 40, 32, 0.08)',
        }}
      >
        <p style={{ color: labelColor, marginBottom: '4px', fontSize: '11px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
          Agency Allocation
        </p>
        <p style={{ color: textColor, fontWeight: 700, fontSize: '13px', marginBottom: '6px', maxWidth: '240px', lineHeight: 1.3 }}>
          {label}
        </p>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <p style={{ color: valueColor, fontWeight: 700, fontSize: '15px', fontFamily: 'monospace' }}>
            {formatCurrency(val)}
          </p>
          {share && (
            <span style={{ fontSize: '11px', color: valueColor, backgroundColor: theme === 'dark' ? '#2E3228' : '#EFEDE5', padding: '2px 6px', borderRadius: '4px', fontWeight: 600 }}>
              {share}% of total
            </span>
          )}
        </div>
      </div>
    );
  }
  return null;
};

interface YAxisTickProps {
  x?: number;
  y?: number;
  payload?: { value: string };
}

const CustomizedYAxisTick = (props: YAxisTickProps) => {
  const { x, y, payload } = props;
  const rawValue = payload?.value ?? '';
  const label = rawValue.length > 22 ? `${rawValue.slice(0, 22)}…` : rawValue;
  return (
    <g transform={`translate(${x},${y})`}>
      <text
        x={0}
        y={0}
        dy={4}
        textAnchor="end"
        fill="currentColor"
        fontSize={11}
        fontWeight={500}
      >
        {label}
      </text>
    </g>
  );
};

export const ContractorsBarChart: React.FC<ContractorsBarChartProps> = ({ data, totalExpenditure }) => {
  const { theme } = useTheme();
  const shouldReduceMotion = useReducedMotion();
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const tickColor = theme === 'dark' ? '#95988F' : '#72756D';
  const cursorFill = theme === 'dark' ? 'rgba(53, 92, 72, 0.08)' : 'rgba(53, 92, 72, 0.04)';

  const enrichedData = useMemo(
    () =>
      data.map((item) => ({
        ...item,
        shareLabel:
          totalExpenditure && totalExpenditure > 0
            ? `${((item.amount / totalExpenditure) * 100).toFixed(1)}%`
            : '',
      })),
    [data, totalExpenditure],
  );

  if (!data || data.length === 0) {
    return (
      <div className="flex items-center justify-center h-80 text-sm text-[var(--text-muted)] border border-dashed border-[var(--border)] rounded-lg">
        No contractor records found.
      </div>
    );
  }

  return (
    <div className="w-full h-80">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={enrichedData}
          layout="vertical"
          margin={{ top: 8, right: 44, left: 10, bottom: 8 }}
        >
          <XAxis type="number" hide />
          <YAxis
            type="category"
            dataKey="name"
            tickLine={false}
            axisLine={false}
            tick={<CustomizedYAxisTick />}
            stroke={tickColor}
            width={135}
          />
          <Tooltip
            cursor={{ fill: cursorFill }}
            content={<CustomTooltip totalExpenditure={totalExpenditure} />}
            wrapperStyle={{ zIndex: 20 }}
          />
          <Bar
            dataKey="amount"
            name="Amount Spent"
            barSize={14}
            radius={[0, 6, 6, 0]}
            isAnimationActive={!shouldReduceMotion}
            animationBegin={60}
            animationDuration={750}
            animationEasing="ease-out"
            onMouseEnter={(_, idx) => setHoveredIndex(idx)}
            onMouseLeave={() => setHoveredIndex(null)}
          >
            {enrichedData.map((entry, index) => (
              <Cell
                key={`cell-${index}`}
                fill={COLORS[index % COLORS.length]}
                fillOpacity={hoveredIndex === null || hoveredIndex === index ? 1 : 0.45}
                style={{ transition: 'fill-opacity 150ms ease' }}
              />
            ))}
            {totalExpenditure && totalExpenditure > 0 && (
              <LabelList
                dataKey="shareLabel"
                position="right"
                fill={tickColor}
                fontSize={10}
                fontWeight={600}
              />
            )}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

export default ContractorsBarChart;
