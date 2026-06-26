// components/kpi/CycleSelector.tsx
import React from 'react';
import type { AppraisalCycle } from '../types/kpiActualUpdateTypes';
import { Calendar } from 'lucide-react';

interface CycleSelectorProps {
  cycles: AppraisalCycle[];
  selectedCycleId: number | null;
  onSelect: (cycleId: number) => void;
  isLoading?: boolean;
}

const CycleSelector: React.FC<CycleSelectorProps> = ({
  cycles,
  selectedCycleId,
  onSelect,
  isLoading = false,
}) => {
  if (isLoading) {
    return (
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Appraisal Cycle
        </label>
        <div className="w-full border border-gray-300 rounded-lg px-3 py-2 bg-gray-50">
          <span className="text-gray-400">Loading cycles...</span>
        </div>
      </div>
    );
  }

  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">
        <Calendar size={16} className="inline mr-1" />
        Appraisal Cycle
      </label>
      <select
        className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-indigo-500 focus:border-indigo-500"
        value={selectedCycleId || ''}
        onChange={(e) => onSelect(Number(e.target.value))}
      >
        <option value="">-- Select Cycle --</option>
        {cycles.map(cycle => (
          <option key={cycle.id} value={cycle.id}>
            {cycle.name} ({cycle.startDate} to {cycle.endDate})
          </option>
        ))}
      </select>
    </div>
  );
};

export default CycleSelector;