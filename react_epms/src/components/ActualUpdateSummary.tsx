// components/kpi/ActualUpdateSummary.tsx
import React from 'react';
import { Save, RotateCcw, Download } from 'lucide-react';

interface ActualUpdateSummaryProps {
  totalScore: number;
  rating: {
    label: string;
    color: string;
    rating: number;
  };
  hasChanges: boolean;
  isSaving: boolean;
  onSave: () => void;
  onReset: () => void;
  onExport: () => void;
}

const ActualUpdateSummary: React.FC<ActualUpdateSummaryProps> = ({
  totalScore,
  rating,
  hasChanges,
  isSaving,
  onSave,
  onReset,
  onExport,
}) => {
  const getRatingColorClass = () => {
    switch (rating.color) {
      case 'purple': return 'bg-purple-100 text-purple-800';
      case 'green': return 'bg-green-100 text-green-800';
      case 'yellow': return 'bg-yellow-100 text-yellow-800';
      case 'orange': return 'bg-orange-100 text-orange-800';
      case 'red': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="bg-white rounded-lg shadow p-4">
      <div className="flex flex-col md:flex-row justify-between items-center gap-4">
        {/* Score Display */}
        <div className="text-center md:text-left">
          <div className="text-3xl font-bold text-indigo-600">{totalScore.toFixed(1)}%</div>
          <div className="text-sm text-gray-500">Total Score</div>
        </div>

        {/* Rating Badge */}
        <div className={`px-4 py-2 rounded-full ${getRatingColorClass()}`}>
          <span className="font-medium">
            {rating.label} (Rating: {rating.rating}/5)
          </span>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-3">
          <button
            onClick={onReset}
            disabled={!hasChanges}
            className="flex items-center gap-2 px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 disabled:opacity-50 transition"
          >
            <RotateCcw size={16} />
            Reset
          </button>
          <button
            onClick={onSave}
            disabled={isSaving || !hasChanges}
            className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50 transition"
          >
            <Save size={16} />
            {isSaving ? 'Saving...' : 'Save Changes'}
          </button>
          <button
            onClick={onExport}
            className="flex items-center gap-2 px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition"
          >
            <Download size={16} />
            Export PDF
          </button>
        </div>
      </div>
    </div>
  );
};

export default ActualUpdateSummary;