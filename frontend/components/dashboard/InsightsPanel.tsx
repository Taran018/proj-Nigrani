import React from 'react';
import { AIInsight } from '@/lib/types';
import ForensicInvestigator from './ForensicInvestigator';

interface InsightsPanelProps {
  data: AIInsight[];
  onInsightClick: (insight: AIInsight) => void;
}

export const InsightsPanel: React.FC<InsightsPanelProps> = ({ data, onInsightClick }) => {
  return (
    <ForensicInvestigator
      insights={data}
      contractors={[]}
      totalExpenditure={0}
      onInsightClick={onInsightClick}
    />
  );
};

export default InsightsPanel;