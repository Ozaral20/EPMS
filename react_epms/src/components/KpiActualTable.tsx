// // components/kpi/KpiActualTable.tsx
// import React from 'react';
// import type { EmployeeKpi } from '../types/kpiActualUpdateTypes';

// interface KpiActualTableProps {
//   kpis: EmployeeKpi[];
//   kpiValues: Map<number, number>;
//   isLoading: boolean;
//   onActualChange: (detailId: number, value: number) => void;
// }

// const KpiActualTable: React.FC<KpiActualTableProps> = ({
//   kpis,
//   kpiValues,
//   isLoading,
//   onActualChange,
// }) => {
//   const getScoreColor = (score: number) => {
//     if (score >= 86) return 'text-purple-600';
//     if (score >= 71) return 'text-green-600';
//     if (score >= 60) return 'text-yellow-600';
//     if (score >= 40) return 'text-orange-600';
//     return 'text-red-600';
//   };

//   if (isLoading) {
//     return (
//       <div className="bg-white rounded-lg shadow overflow-hidden">
//         <div className="flex justify-center items-center h-64">
//           <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
//         </div>
//       </div>
//     );
//   }

//   if (!kpis || kpis.length === 0) {
//     return (
//       <div className="bg-white rounded-lg shadow overflow-hidden">
//         <div className="text-center py-12 text-gray-500">
//           No KPI data found for this employee and cycle combination.
//         </div>
//       </div>
//     );
//   }

//   const calculateTotalScore = () => {
//     return kpis.reduce((sum, kpi) => {
//       const actual = kpiValues.get(kpi.detailId) ?? kpi.actualValue;
//       const score = kpi.targetValue > 0 ? Math.min(100, (actual / kpi.targetValue) * 100) : 0;
//       return sum + (score * kpi.weightPercent) / 100;
//     }, 0);
//   };

//   const totalScore = calculateTotalScore();

//   return (
//     <div className="bg-white rounded-lg shadow overflow-hidden">
//       <div className="overflow-x-auto">
//         <table className="w-full text-left">
//           <thead className="bg-gray-50">
//             <tr>
//               <th className="px-4 py-3 text-sm font-medium text-gray-500">KPI</th>
//               <th className="px-4 py-3 text-sm font-medium text-gray-500">Category</th>
//               <th className="px-4 py-3 text-sm font-medium text-gray-500">Target</th>
//               <th className="px-4 py-3 text-sm font-medium text-gray-500">Unit</th>
//               <th className="px-4 py-3 text-sm font-medium text-gray-500">Actual</th>
//               <th className="px-4 py-3 text-sm font-medium text-gray-500">Weight %</th>
//               <th className="px-4 py-3 text-sm font-medium text-gray-500">Score %</th>
//               <th className="px-4 py-3 text-sm font-medium text-gray-500">Weighted Score</th>
//             </tr>
//           </thead>
//           <tbody className="divide-y divide-gray-200">
//             {kpis.map((kpi) => {
//               const actual = kpiValues.get(kpi.detailId) ?? kpi.actualValue;
//               const scorePercent = kpi.targetValue > 0 
//                 ? Math.min(100, (actual / kpi.targetValue) * 100) 
//                 : 0;
//               const weightedScore = (scorePercent * kpi.weightPercent) / 100;
              
//               return (
//                 <tr key={kpi.detailId} className="hover:bg-gray-50">
//                   <td className="px-4 py-3 font-medium text-gray-900">{kpi.kpiName}</td>
//                   <td className="px-4 py-3 text-gray-600">{kpi.categoryName}</td>
//                   <td className="px-4 py-3 text-gray-600">{kpi.targetValue}</td>
//                   <td className="px-4 py-3 text-gray-600">{kpi.unitName}</td>
//                   <td className="px-4 py-3">
//                     <input
//                       type="number"
//                       step="0.01"
//                       value={actual}
//                       onChange={(e) => onActualChange(kpi.detailId, parseFloat(e.target.value) || 0)}
//                       className="w-24 px-2 py-1 border border-gray-300 rounded focus:ring-indigo-500 focus:border-indigo-500"
//                     />
//                   </td>
//                   <td className="px-4 py-3 text-gray-600">{kpi.weightPercent}%</td>
//                   <td className={`px-4 py-3 font-medium ${getScoreColor(scorePercent)}`}>
//                     {scorePercent.toFixed(1)}%
//                   </td>
//                   <td className="px-4 py-3 text-gray-600">{weightedScore.toFixed(2)}</td>
//                 </tr>
//               );
//             })}
//           </tbody>
//           <tfoot className="bg-gray-50 border-t">
//             <tr>
//               <td colSpan={7} className="px-4 py-3 text-right font-medium">Total Score: </td>
//               <td className="px-4 py-3 font-bold text-indigo-600">{totalScore.toFixed(2)}%</td>
//             </tr>
//           </tfoot>
//         </table>
//       </div>
//     </div>
//   );
// };

// export default KpiActualTable;