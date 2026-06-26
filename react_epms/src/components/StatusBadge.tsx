// components/StatusBadge.tsx
import React from 'react';

interface StatusBadgeProps {
  status: string;  // ✅ string အဖြစ် ပြောင်းထားပါ
}

const StatusBadge: React.FC<StatusBadgeProps> = ({ status }) => {
  // Normalize status to uppercase for comparison
  const normalizedStatus = status?.toUpperCase() || 'UNKNOWN';
  
  const config: Record<string, { color: string; dot: string; label: string }> = {
    ACTIVE: {
      color: 'bg-green-100 text-green-800',
      dot: 'bg-green-500',
      label: 'Active'
    },
    INACTIVE: {
      color: 'bg-yellow-100 text-yellow-800',
      dot: 'bg-yellow-500',
      label: 'Inactive'
    },
    DRAFT: {
      color: 'bg-gray-100 text-gray-800',
      dot: 'bg-gray-500',
      label: 'Draft'
    },
    ARCHIVED: {
      color: 'bg-red-100 text-red-800',
      dot: 'bg-red-500',
      label: 'Archived'
    },
    LOCKED: {
      color: 'bg-purple-100 text-purple-800',
      dot: 'bg-purple-500',
      label: 'Locked'
    },
  };

  const { color, dot, label } = config[normalizedStatus] || {
    color: 'bg-gray-100 text-gray-800',
    dot: 'bg-gray-500',
    label: status || 'Unknown'
  };

  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${color}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${dot} mr-1.5`}></span>
      {label}
    </span>
  );
};

export default StatusBadge;