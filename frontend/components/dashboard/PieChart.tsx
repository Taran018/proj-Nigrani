'use client';

import React, { useState } from 'react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { motion, useReducedMotion } from 'framer-motion';
import { SpendingByCategory } from '../../lib/types';
import { useTheme } from '../../context/ThemeContext';
import { DOSSIER_EASE } from './DossierMotion';

interface SpendingPieChartProps {
  data: SpendingByCategory[];
}

// Restrained, dignified palette for financial sector allocations
const COLORS = [
  '#355C48', // Forest Green
  '#A98245', // Muted Gold
  '#72756D', // Warm Grey
  '#B6534B', // Terracotta
  '#5C6B5E', // Muted Sage
  '#C89D5A', // Warm Ochre
  '#39765B', // Deep Emerald
  '#8C9184', // Neutral Olive Grey
  '#252820', // Charcoal
  '#B27B36', // Warm Bronze
];

const CustomLegend = ({ payload = [], theme }: any) => {
  const textColor = theme === 'dark' ? '#95988F' : '#72756D';
  return (
    <div className="mt-3 grid grid-cols-2 gap-x-3 gap-y-1.5 max-h-24 overflow-y-auto px-1">
      {payload.map((entry: any, index: number) => (
        <motion.div
          key={`item-${index}`}
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: Math.min(index * 0.05, 0.35), ease: DOSSIER_EASE }}
          className="flex items-center gap-1.5"
        >
          <span
            className="w-2 h-2 rounded-full flex-shrink-0"
            style={{ backgroundColor: entry.color }}
          />
          <span
            style={{ color: textColor, fontSize: '11px', fontWeight: 500 }}
            className="truncate"
            title={entry.value}
          >
            {entry.value}
          </span>
        </motion.div>
      ))}
    </div>
  );
};

const CustomTooltip = ({ active, payload }: any) => {
  const { theme } = useTheme();
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    const value = payload[0].value;
    const cardBg = theme === 'dark' ? '#252820' : '#FFFFFF';
    const labelColor = theme === 'dark' ? '#95988F' : '#72756D';
    const border = theme === 'dark' ? '1px solid #3E4239' : '1px solid #E4E1D8';
    const valueColor = theme === 'dark' ? '#D6AD68' : '#355C48';

    return (
      <div
        style={{
          backgroundColor: cardBg,
          border,
          padding: '10px 14px',
          borderRadius: '6px',
          boxShadow: '0 4px 16px rgba(37, 40, 32, 0.08)',
        }}
      >
        <p style={{ color: labelColor, marginBottom: '4px', fontSize: '11px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
          {data.category}
        </p>
        <p style={{ color: valueColor, fontWeight: 700, fontSize: '14px', fontFamily: 'monospace' }}>
          {new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            maximumFractionDigits: 0,
          }).format(value)}
        </p>
        {data.percentage != null && (
          <p style={{ color: labelColor, fontSize: '11px', marginTop: '2px', fontWeight: 500 }}>
            {data.percentage.toFixed(1)}% of total expenditure
          </p>
        )}
      </div>
    );
  }
  return null;
};

export const SpendingPieChart: React.FC<SpendingPieChartProps> = ({ data }) => {
  const { theme } = useTheme();
  const shouldReduceMotion = useReducedMotion();
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  if (!data || data.length === 0) {
    return (
      <div className="flex items-center justify-center h-72 text-sm text-[var(--text-muted)] border border-dashed border-[var(--border)] rounded-lg">
        No sector allocation data available.
      </div>
    );
  }

  return (
    <div className="w-full h-72">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="44%"
            labelLine={false}
            outerRadius={85}
            innerRadius={50}
            paddingAngle={2}
            dataKey="amount"
            nameKey="category"
            isAnimationActive={!shouldReduceMotion}
            animationBegin={80}
            animationDuration={750}
            animationEasing="ease-out"
            onMouseEnter={(_, idx) => setHoveredIndex(idx)}
            onMouseLeave={() => setHoveredIndex(null)}
          >
            {data.map((entry, index) => (
              <Cell
                key={`cell-${index}`}
                fill={COLORS[index % COLORS.length]}
                fillOpacity={hoveredIndex === null || hoveredIndex === index ? 1 : 0.45}
                style={{ transition: 'fill-opacity 150ms ease' }}
              />
            ))}
          </Pie>
          <Tooltip
            cursor={{ fill: 'transparent' }}
            content={<CustomTooltip />}
            isAnimationActive={false}
            offset={15}
          />
          <Legend content={<CustomLegend theme={theme} />} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
};

export default SpendingPieChart;
