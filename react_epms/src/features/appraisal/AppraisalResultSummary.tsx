// // src/features/appraisal/AppraisalResultSummary.tsx
// import React from "react";
// import { useNavigate } from "react-router-dom";
// import { BarChart3, User, PenTool, Star, Eye } from "lucide-react";

// interface ResultSummaryProps {
//   resultSummary:
//     | {
//         responseId: number;
//         employeeName?: string;
//         selfAssessmentScore?: number;
//         appraisalScore?: number;
//         scorePercentage?: number;
//         totalPoints?: number;
//         maxPoints?: number;
//         performanceLevel?: string;
//         performanceLabel?: string;
//         performanceDescription?: string;
//         managerComments?: string;
//       }
//     | null
//     | undefined;
// }

// const getLevelFromScore = (score: number): string => {
//   if (score >= 86) return "Outstanding";
//   if (score >= 71) return "Good";
//   if (score >= 60) return "Meet Requirement";
//   if (score >= 40) return "Needs Improvement";
//   return "Unsatisfactory";
// };

// const AppraisalResultSummary: React.FC<ResultSummaryProps> = ({
//   resultSummary,
// }) => {
//   const navigate = useNavigate();

//   if (!resultSummary) return null;

//   return (
//     <div className="mb-6 p-5 bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-xl shadow-sm">
//       <div className="flex items-center gap-2 mb-4">
//         <BarChart3 className="w-5 h-5 text-blue-600" />
//         <h3 className="font-semibold text-blue-800">📊 Result Summary</h3>
//       </div>

//       {/* Score Comparison */}
//       <div className="grid grid-cols-2 gap-4 mb-4">
//         {/* Self Assessment Score */}
//         <div className="bg-white rounded-xl p-4 border border-purple-100 shadow-sm">
//           <div className="flex items-center gap-2 mb-2">
//             <div className="w-8 h-8 rounded-full bg-purple-100 flex items-center justify-center">
//               <User className="w-4 h-4 text-purple-600" />
//             </div>
//             <p className="text-xs text-purple-500 font-medium uppercase tracking-wider">
//               Self Assessment
//             </p>
//           </div>
//           <p className="text-3xl font-bold text-purple-700 mb-2">
//             {resultSummary.selfAssessmentScore != null
//               ? `${resultSummary.selfAssessmentScore}%`
//               : "N/A"}
//           </p>
//           <div className="w-full bg-purple-100 rounded-full h-2 mb-1">
//             <div
//               className="bg-purple-500 h-2 rounded-full transition-all"
//               style={{ width: `${resultSummary.selfAssessmentScore || 0}%` }}
//             ></div>
//           </div>
//           {resultSummary.selfAssessmentScore != null && (
//             <p className="text-xs text-purple-600 font-medium">
//               {getLevelFromScore(resultSummary.selfAssessmentScore)}
//             </p>
//           )}
//         </div>

//         {/* Manager Appraisal Score */}
//         <div className="bg-white rounded-xl p-4 border border-blue-100 shadow-sm">
//           <div className="flex items-center gap-2 mb-2">
//             <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center">
//               <PenTool className="w-4 h-4 text-blue-600" />
//             </div>
//             <p className="text-xs text-blue-500 font-medium uppercase tracking-wider">
//               Manager Appraisal
//             </p>
//           </div>
//           <p className="text-3xl font-bold text-blue-700 mb-2">
//             {resultSummary.scorePercentage != null
//               ? `${resultSummary.scorePercentage}%`
//               : "N/A"}
//           </p>
//           <div className="w-full bg-blue-100 rounded-full h-2 mb-1">
//             <div
//               className="bg-blue-500 h-2 rounded-full transition-all"
//               style={{ width: `${resultSummary.scorePercentage || 0}%` }}
//             ></div>
//           </div>
//           {resultSummary.performanceLevel && (
//             <p className="text-xs text-blue-600 font-medium">
//               {resultSummary.performanceLevel}
//             </p>
//           )}
//         </div>
//       </div>

//       {/* Score Gap Analysis */}
//       {resultSummary.selfAssessmentScore != null &&
//         resultSummary.scorePercentage != null && (
//           <div className="bg-white rounded-lg p-3 border border-amber-100 mb-3">
//             <div className="flex items-center justify-between">
//               <p className="text-sm text-gray-500">Self vs Manager Gap</p>
//               <span
//                 className={`text-sm font-bold ${Math.abs(resultSummary.selfAssessmentScore - resultSummary.scorePercentage) > 20 ? "text-red-600" : "text-amber-600"}`}
//               >
//                 {Math.abs(
//                   resultSummary.selfAssessmentScore -
//                     resultSummary.scorePercentage,
//                 )}
//                 %
//                 {resultSummary.selfAssessmentScore >
//                 resultSummary.scorePercentage
//                   ? " (Self higher)"
//                   : " (Manager higher)"}
//               </span>
//             </div>
//             {Math.abs(
//               resultSummary.selfAssessmentScore - resultSummary.scorePercentage,
//             ) > 20 && (
//               <p className="text-xs text-red-500 mt-1">
//                 ⚠️ Significant gap between self and manager assessment
//               </p>
//             )}
//           </div>
//         )}

//       {/* Total Points */}
//       <div className="bg-white rounded-lg p-3 border border-gray-100 mb-3">
//         <div className="flex justify-between items-center">
//           <p className="text-sm text-gray-500">Total Points</p>
//           <p className="text-lg font-bold text-gray-800">
//             {resultSummary.totalPoints || 0} / {resultSummary.maxPoints || 0}
//             <span className="text-sm font-normal text-gray-500 ml-1">
//               ({resultSummary.scorePercentage || 0}%)
//             </span>
//           </p>
//         </div>
//         <div className="w-full bg-gray-200 rounded-full h-2.5 mt-2">
//           <div
//             className="bg-blue-600 h-2.5 rounded-full transition-all"
//             style={{ width: `${resultSummary.scorePercentage || 0}%` }}
//           ></div>
//         </div>
//       </div>

//       {/* Final Performance Level */}
//       {resultSummary.performanceLevel && (
//         <div className="bg-white rounded-xl p-4 border border-green-100 mb-3 shadow-sm">
//           <div className="flex items-center gap-2 mb-2">
//             <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center">
//               <Star className="w-4 h-4 text-green-600" />
//             </div>
//             <p className="text-xs text-green-500 font-medium uppercase tracking-wider">
//               Final Performance Level
//             </p>
//           </div>
//           <p className="text-2xl font-bold text-green-700">
//             {resultSummary.performanceLabel || resultSummary.performanceLevel}
//           </p>
//           {resultSummary.performanceDescription && (
//             <p className="text-xs text-gray-500 mt-1">
//               {resultSummary.performanceDescription}
//             </p>
//           )}
//         </div>
//       )}

//       {/* Manager Comment Preview */}
//       {resultSummary.managerComments && (
//         <div className="bg-white rounded-lg p-3 border border-gray-100 mb-3">
//           <p className="text-xs text-gray-400 font-medium mb-1">
//             💬 Manager's Feedback
//           </p>
//           <p className="text-sm text-gray-700 line-clamp-2 italic">
//             "{resultSummary.managerComments}"
//           </p>
//         </div>
//       )}

//       {/* View Detailed Result Button */}
//       <button
//         onClick={() =>
//           navigate(`/appraisal-results/${resultSummary.responseId}`)
//         }
//         className="w-full py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center gap-2 text-sm font-medium"
//       >
//         <Eye className="w-4 h-4" /> View Detailed Result
//       </button>
//     </div>
//   );
// };

// export default AppraisalResultSummary;
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  BarChart3,
  User,
  PenTool,
  Eye,
  TrendingUp,
  Target,
  MessageSquare,
  ChevronRight,
  AlertCircle,
  Trophy,
  ThumbsUp,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Star,
} from "lucide-react";

interface ResultSummaryProps {
  resultSummary:
    | {
        responseId: number;
        employeeName?: string;
        selfAssessmentScore?: number;
        appraisalScore?: number;
        scorePercentage?: number;
        totalPoints?: number;
        maxPoints?: number;
        performanceLevel?: string;
        performanceLabel?: string;
        performanceDescription?: string;
        managerComments?: string;
      }
    | null
    | undefined;
}

const getLevelFromScore = (score: number): string => {
  if (score >= 86) return "Outstanding";
  if (score >= 71) return "Good";
  if (score >= 60) return "Meet Requirement";
  if (score >= 40) return "Needs Improvement";
  return "Unsatisfactory";
};

const getPerformanceLevelStyle = (level: string) => {
  switch (level) {
    case "Outstanding":
      return {
        icon: Trophy,
        iconColor: "text-amber-600",
        bg: "bg-amber-100",
        border: "border-amber-200",
        gradient: "from-amber-50 to-yellow-50",
        text: "text-amber-800",
        subtext: "text-amber-600",
      };
    case "Good":
      return {
        icon: ThumbsUp,
        iconColor: "text-green-600",
        bg: "bg-green-100",
        border: "border-green-200",
        gradient: "from-green-50 to-emerald-50",
        text: "text-green-800",
        subtext: "text-green-600",
      };
    case "Meet Requirement":
      return {
        icon: CheckCircle2,
        iconColor: "text-blue-600",
        bg: "bg-blue-100",
        border: "border-blue-200",
        gradient: "from-blue-50 to-sky-50",
        text: "text-blue-800",
        subtext: "text-blue-600",
      };
    case "Needs Improvement":
      return {
        icon: AlertTriangle,
        iconColor: "text-orange-600",
        bg: "bg-orange-100",
        border: "border-orange-200",
        gradient: "from-orange-50 to-amber-50",
        text: "text-orange-800",
        subtext: "text-orange-600",
      };
    case "Unsatisfactory":
      return {
        icon: XCircle,
        iconColor: "text-red-600",
        bg: "bg-red-100",
        border: "border-red-200",
        gradient: "from-red-50 to-rose-50",
        text: "text-red-800",
        subtext: "text-red-600",
      };
    default:
      return {
        icon: Star,
        iconColor: "text-gray-600",
        bg: "bg-gray-100",
        border: "border-gray-200",
        gradient: "from-gray-50 to-gray-100",
        text: "text-gray-800",
        subtext: "text-gray-600",
      };
  }
};

const AnimatedProgressBar: React.FC<{
  value: number;
  color: string;
  bgColor: string;
}> = ({ value, color, bgColor }) => {
  const [width, setWidth] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => setWidth(value), 200);
    return () => clearTimeout(timer);
  }, [value]);

  return (
    <div className={`w-full ${bgColor} rounded-full h-2.5 overflow-hidden`}>
      <div
        className={`${color} h-2.5 rounded-full transition-all duration-1500 ease-out`}
        style={{ width: `${width}%` }}
      ></div>
    </div>
  );
};

const AnimatedCounter: React.FC<{ value: number; suffix?: string }> = ({
  value,
  suffix = "%",
}) => {
  const [count, setCount] = useState(0);

  useEffect(() => {
    const duration = 1500;
    let startTime: number;
    let animationFrame: number;

    const animate = (timestamp: number) => {
      if (!startTime) startTime = timestamp;
      const progress = Math.min((timestamp - startTime) / duration, 1);
      const easeOut = 1 - Math.pow(1 - progress, 3);
      setCount(Math.round(value * easeOut));

      if (progress < 1) {
        animationFrame = requestAnimationFrame(animate);
      }
    };

    animationFrame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animationFrame);
  }, [value]);

  return (
    <>
      {count}
      {suffix}
    </>
  );
};

const AppraisalResultSummary: React.FC<ResultSummaryProps> = ({
  resultSummary,
}) => {
  const navigate = useNavigate();
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setIsVisible(true), 200);
    return () => clearTimeout(timer);
  }, []);

  if (!resultSummary) return null;

  const gap =
    resultSummary.selfAssessmentScore != null &&
    resultSummary.scorePercentage != null
      ? Math.abs(
          resultSummary.selfAssessmentScore - resultSummary.scorePercentage,
        ).toFixed(2)
      : null;
  const isSignificantGap = gap != null && Number(gap) > 20;

  return (
    <div
      className={`mb-6 transition-all duration-500 ${isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"}`}
    >
      <div className="p-5 bg-gradient-to-br from-blue-50 via-white to-indigo-50 border border-blue-200 rounded-2xl shadow-lg">
        {/* Header */}
        <div className="flex items-center gap-3 mb-5 pb-4 border-b border-blue-100">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-md">
            <BarChart3 className="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 className="font-bold text-gray-800 text-lg">Result Summary</h3>
            <p className="text-xs text-gray-500">
              Performance evaluation overview
            </p>
          </div>
        </div>

        {/* Score Comparison Cards */}
        <div className="grid grid-cols-2 gap-4 mb-4">
          {/* Self Assessment */}
          <div className="bg-white rounded-xl p-4 border border-purple-100 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-8 h-8 rounded-lg bg-purple-100 flex items-center justify-center">
                <User className="w-4 h-4 text-purple-600" />
              </div>
              <p className="text-xs text-purple-500 font-semibold uppercase tracking-wider">
                Self Assessment
              </p>
            </div>
            {resultSummary.selfAssessmentScore != null ? (
              <>
                <p className="text-3xl font-bold text-purple-700 mb-2">
                  <AnimatedCounter value={resultSummary.selfAssessmentScore} />
                </p>
                <AnimatedProgressBar
                  value={resultSummary.selfAssessmentScore}
                  color="bg-gradient-to-r from-purple-400 to-purple-600"
                  bgColor="bg-purple-100"
                />
                <p className="text-xs text-purple-600 font-medium mt-2 flex items-center gap-1">
                  <TrendingUp className="w-3 h-3" />
                  {getLevelFromScore(resultSummary.selfAssessmentScore)}
                </p>
              </>
            ) : (
              <div className="text-center py-3">
                <p className="text-2xl font-bold text-gray-300">N/A</p>
                <p className="text-xs text-gray-400 mt-1">Not submitted yet</p>
              </div>
            )}
          </div>

          {/* Manager Appraisal */}
          <div className="bg-white rounded-xl p-4 border border-blue-100 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-8 h-8 rounded-lg bg-blue-100 flex items-center justify-center">
                <PenTool className="w-4 h-4 text-blue-600" />
              </div>
              <p className="text-xs text-blue-500 font-semibold uppercase tracking-wider">
                Manager Appraisal
              </p>
            </div>
            {resultSummary.scorePercentage != null ? (
              <>
                <p className="text-3xl font-bold text-blue-700 mb-2">
                  <AnimatedCounter value={resultSummary.scorePercentage} />
                </p>
                <AnimatedProgressBar
                  value={resultSummary.scorePercentage}
                  color="bg-gradient-to-r from-blue-400 to-blue-600"
                  bgColor="bg-blue-100"
                />
                {resultSummary.performanceLevel && (
                  <p className="text-xs text-blue-600 font-medium mt-2 flex items-center gap-1">
                    <Target className="w-3 h-3" />
                    {resultSummary.performanceLevel}
                  </p>
                )}
              </>
            ) : (
              <div className="text-center py-3">
                <p className="text-2xl font-bold text-gray-300">N/A</p>
                <p className="text-xs text-gray-400 mt-1">Pending evaluation</p>
              </div>
            )}
          </div>
        </div>

        {/* Gap Analysis */}
        {gap != null && (
          <div
            className="bg-white rounded-xl p-4 border mb-4 shadow-sm"
            style={{ borderColor: isSignificantGap ? "#fecaca" : "#fde68a" }}
          >
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <div
                  className={`w-8 h-8 rounded-lg flex items-center justify-center ${isSignificantGap ? "bg-red-100" : "bg-amber-100"}`}
                >
                  <TrendingUp
                    className={`w-4 h-4 ${isSignificantGap ? "text-red-600" : "text-amber-600"}`}
                  />
                </div>
                <p className="text-sm font-medium text-gray-700">
                  Self vs Manager Gap
                </p>
              </div>
              <span
                className={`text-sm font-bold px-3 py-1 rounded-full ${isSignificantGap ? "bg-red-50 text-red-600" : "bg-amber-50 text-amber-600"}`}
              >
                {gap}%
                {resultSummary.selfAssessmentScore != null &&
                  resultSummary.scorePercentage != null &&
                  (resultSummary.selfAssessmentScore >
                  resultSummary.scorePercentage
                    ? " (Self ↑)"
                    : " (Manager ↑)")}
              </span>
            </div>
            {isSignificantGap && (
              <div className="flex items-center gap-2 mt-2 p-2 bg-red-50 rounded-lg">
                <AlertCircle className="w-4 h-4 text-red-500 flex-shrink-0" />
                <p className="text-xs text-red-600">
                  Significant gap detected. A discussion is recommended.
                </p>
              </div>
            )}
          </div>
        )}

        {/* Total Points */}
        <div className="bg-white rounded-xl p-4 border border-gray-100 mb-4 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-indigo-100 flex items-center justify-center">
                <Target className="w-4 h-4 text-indigo-600" />
              </div>
              <p className="text-sm font-medium text-gray-700">Total Points</p>
            </div>
            <p className="text-lg font-bold text-gray-800">
              <span className="text-indigo-600">
                {resultSummary.totalPoints || 0}
              </span>
              <span className="text-gray-400"> / </span>
              <span className="text-gray-600">
                {resultSummary.maxPoints || 0}
              </span>
              <span className="text-sm font-normal text-gray-500 ml-2 px-2 py-1 bg-gray-100 rounded-full">
                {resultSummary.scorePercentage || 0}%
              </span>
            </p>
          </div>
          <AnimatedProgressBar
            value={resultSummary.scorePercentage || 0}
            color="bg-gradient-to-r from-indigo-400 to-blue-600"
            bgColor="bg-gray-200"
          />
        </div>

        {/* Final Performance Level - Dynamic Icon */}
        {resultSummary.performanceLevel &&
          (() => {
            const levelStyle = getPerformanceLevelStyle(
              resultSummary.performanceLevel,
            );
            const LevelIcon = levelStyle.icon;

            return (
              <div
                className={`bg-gradient-to-br ${levelStyle.gradient} rounded-xl p-4 border ${levelStyle.border} mb-4 shadow-sm`}
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`w-12 h-12 rounded-xl ${levelStyle.bg} flex items-center justify-center shadow-md`}
                  >
                    <LevelIcon className={`w-6 h-6 ${levelStyle.iconColor}`} />
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 font-semibold uppercase tracking-wider">
                      Performance Level
                    </p>
                    <p className={`text-xl font-bold ${levelStyle.text}`}>
                      {resultSummary.performanceLevel}
                    </p>
                    {resultSummary.performanceDescription && (
                      <p className={`text-xs ${levelStyle.subtext} mt-0.5`}>
                        {resultSummary.performanceDescription}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            );
          })()}

        {/* Manager Comment */}
        {resultSummary.managerComments && (
          <div className="bg-white rounded-xl p-4 border border-gray-100 mb-4 shadow-sm">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-8 h-8 rounded-lg bg-pink-100 flex items-center justify-center">
                <MessageSquare className="w-4 h-4 text-pink-600" />
              </div>
              <p className="text-xs text-gray-500 font-semibold uppercase tracking-wider">
                Manager's Feedback
              </p>
            </div>
            <p className="text-sm text-gray-700 italic leading-relaxed">
              "{resultSummary.managerComments}"
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default AppraisalResultSummary;
