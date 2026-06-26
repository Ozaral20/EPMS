import React, { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import type { RootState } from "../../app/store";
import {
  X,
  GitBranch,
  CheckCircle,
  Clock,
  Layers,
  FileText,
  Calendar,
  User,
  AlertCircle,
  RotateCcw,
  History,
  ChevronDown,
  ChevronRight,
  ArrowRight,
  Star,
  Calculator,
  Eye,
  EyeOff,
  Plus,
  Minus,
  ListChecks,
  FileSearch,
  Target,
  Shield,
  Sparkles,
  Info,
  BookOpen,
  FileBadge,
} from "lucide-react";
import type { AppraisalFormTemplate } from "./appraisalTypes";
import Toast from "../../components/Toast";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  formId: number;
  formName: string;
  onVersionSwitched?: () => void;
}

const AppraisalFormVersionHistory: React.FC<Props> = ({
  isOpen,
  onClose,
  formId,
  formName,
  onVersionSwitched,
}) => {
  const token = useSelector(
    (state: RootState) =>
      (state.auth as any)?.token ||
      (state.auth as any)?.accessToken ||
      localStorage.getItem("token") ||
      "",
  );

  const [toast, setToast] = useState<{
    message: string;
    type: "success" | "error";
  } | null>(null);
  const [confirmSwitchId, setConfirmSwitchId] = useState<number | null>(null);
  const [expandedVersionId, setExpandedVersionId] = useState<number | null>(
    null,
  );
  const [versions, setVersions] = useState<AppraisalFormTemplate[] | null>(
    null,
  );
  const [isLoading, setIsLoading] = useState(false);
  const [isError, setIsError] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [showAllDetails, setShowAllDetails] = useState(false);

  // ✅ Preview state (like SelfAssessment)
  const [previewVersion, setPreviewVersion] =
    useState<AppraisalFormTemplate | null>(null);

  const BASE = "http://localhost:8080";

  const fetchVersions = async () => {
    if (!token) {
      setIsError(true);
      setErrorMessage("No token found.");
      return;
    }
    setIsLoading(true);
    setIsError(false);
    try {
      const res = await fetch(
        `${BASE}/api/v1/appraisal/forms/${formId}/versions`,
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      setVersions(data);
      if (data?.length > 0) setExpandedVersionId(data[0].id);
    } catch (e: any) {
      setIsError(true);
      setErrorMessage(e.message);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen && formId) fetchVersions();
  }, [isOpen, formId, token]);

  const handleSwitch = async (versionId: number) => {
    try {
      const res = await fetch(
        `${BASE}/api/v1/appraisal/forms/${versionId}/activate-version`,
        {
          method: "PUT",
          headers: { Authorization: `Bearer ${token}` },
        },
      );
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      setToast({ message: "Version switched!", type: "success" });
      setConfirmSwitchId(null);
      fetchVersions();
      onVersionSwitched?.();
    } catch (e: any) {
      setToast({ message: e.message, type: "error" });
    }
  };

  const getVersionStats = (v: AppraisalFormTemplate) => {
    const sectionsCount = v.sections?.length || 0;
    const criteriaCount =
      v.sections?.reduce((acc, s) => acc + (s.criteria?.length || 0), 0) || 0;
    const ratingLevels = getRatingLevelsCount(v.ratingScale);
    return { sectionsCount, criteriaCount, ratingLevels };
  };

  const getRatingLevelsCount = (scale: any): number => {
    if (!scale || typeof scale !== "object") return 0;
    return Object.keys(scale).filter(
      (k) =>
        !isNaN(Number(k)) &&
        Number(k) > 0 &&
        !["maxRating", "minRating", "type", "name", "levels"].includes(k),
    ).length;
  };

  const formatDate = (d?: string) => {
    if (!d) return "N/A";
    try {
      return new Date(d).toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      });
    } catch {
      return "N/A";
    }
  };

  const showPreviewPanel = previewVersion !== null;

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}

      <div
        className={`bg-white rounded-2xl shadow-2xl flex flex-col transition-all duration-300 ${showPreviewPanel ? "max-w-7xl w-full" : "max-w-3xl w-full"}`}
        style={{ maxHeight: "90vh" }}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b bg-gradient-to-r from-blue-50 to-white rounded-t-2xl flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-100 rounded-xl">
              <History className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-gray-800">
                Version History
              </h2>
              <p className="text-sm text-gray-500">
                {formName} • {versions?.length || 0} version(s)
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowAllDetails(!showAllDetails)}
              className="p-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100"
              title={showAllDetails ? "Collapse all" : "Expand all"}
            >
              {showAllDetails ? (
                <EyeOff className="w-4 h-4" />
              ) : (
                <Eye className="w-4 h-4" />
              )}
            </button>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-200 rounded-lg"
            >
              <X className="w-5 h-5 text-gray-500" />
            </button>
          </div>
        </div>

        {/* Body - Two Panels */}
        <div className="flex flex-1 overflow-hidden">
          {/* LEFT PANEL - Version List */}
          <div
            className={`${showPreviewPanel ? "w-1/2 border-r" : "w-full"} overflow-y-auto p-5 transition-all duration-300`}
          >
            {isLoading && (
              <div className="flex justify-center py-16">
                <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#044f76]" />
              </div>
            )}
            {isError && (
              <div className="bg-red-50 border border-red-200 rounded-xl p-6 text-center">
                <AlertCircle className="w-10 h-10 text-red-400 mx-auto mb-2" />
                <p className="text-red-600 text-sm">{errorMessage}</p>
                <button
                  onClick={fetchVersions}
                  className="mt-3 px-4 py-1.5 bg-red-600 text-white rounded-lg text-sm"
                >
                  Retry
                </button>
              </div>
            )}
            {!isLoading && !isError && versions?.length === 0 && (
              <div className="text-center py-16 text-gray-400">
                <GitBranch className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                <p>No versions found</p>
              </div>
            )}
            {!isLoading && !isError && versions && versions.length > 0 && (
              <div className="relative">
                <div className="absolute left-[23px] top-2 bottom-2 w-0.5 bg-gradient-to-b from-blue-300 via-gray-200 to-gray-200" />
                <div className="space-y-3">
                  {versions.map((v, i) => {
                    const stats = getVersionStats(v);
                    const previousVersion = versions[i + 1];
                    const isExpanded =
                      expandedVersionId === v.id || showAllDetails;
                    return (
                      <div key={v.id} className="relative pl-14">
                        <div
                          className={`absolute left-[14px] top-3 w-[19px] h-[19px] rounded-full border-2 flex items-center justify-center z-10 ${v.isActive ? "border-green-500 bg-green-100" : "border-gray-300 bg-white"}`}
                        >
                          {v.isActive ? (
                            <CheckCircle className="w-3 h-3 text-green-600" />
                          ) : (
                            <div className="w-2 h-2 rounded-full bg-gray-400" />
                          )}
                        </div>
                        <div
                          className={`border rounded-xl transition-all ${v.isActive ? "border-green-300 bg-gradient-to-r from-green-50/60 to-white shadow-sm" : "border-gray-200 bg-white hover:border-gray-300"} ${isExpanded ? "ring-1 ring-[#044f76]/20" : ""}`}
                        >
                          <button
                            onClick={() =>
                              setExpandedVersionId(isExpanded ? null : v.id)
                            }
                            className="w-full text-left p-4"
                          >
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-2">
                                <span
                                  className={`text-lg font-bold ${v.isActive ? "text-green-700" : "text-gray-700"}`}
                                >
                                  v{v.version}
                                </span>
                                {v.isActive && (
                                  <span className="px-2 py-0.5 text-xs rounded-full bg-green-100 text-green-700 flex items-center gap-1">
                                    <CheckCircle className="w-3 h-3" /> Active
                                  </span>
                                )}
                                {i === 0 && !v.isActive && (
                                  <span className="px-2 py-0.5 text-xs rounded-full bg-blue-100 text-blue-700 flex items-center gap-1">
                                    <Clock className="w-3 h-3" /> Latest
                                  </span>
                                )}
                              </div>
                              <div className="flex items-center gap-3 text-xs text-gray-400">
                                <span className="flex items-center gap-1">
                                  <Layers className="w-3 h-3" />
                                  {stats.sectionsCount} sec
                                </span>
                                <span className="flex items-center gap-1">
                                  <FileText className="w-3 h-3" />
                                  {stats.criteriaCount} crit
                                </span>
                                <span className="flex items-center gap-1">
                                  <Star className="w-3 h-3" />
                                  {stats.ratingLevels} lvl
                                </span>
                                {isExpanded ? (
                                  <ChevronDown className="w-4 h-4" />
                                ) : (
                                  <ChevronRight className="w-4 h-4" />
                                )}
                              </div>
                            </div>
                            <div className="flex items-center gap-4 mt-1.5 text-xs text-gray-400">
                              <span className="flex items-center gap-1">
                                <Calendar className="w-3 h-3" />
                                {formatDate(v.createdAt)}
                              </span>
                              <span className="flex items-center gap-1">
                                <User className="w-3 h-3" />
                                {v.createdByAdminName || "System"}
                              </span>
                            </div>
                          </button>
                          {isExpanded && (
                            <div className="px-4 pb-4 border-t pt-3 space-y-3">
                              {/* Quick Stats */}
                              <div className="grid grid-cols-3 gap-2">
                                <div className="bg-blue-50 rounded-lg p-2 text-center">
                                  <p className="text-lg font-bold text-blue-700">
                                    {stats.sectionsCount}
                                  </p>
                                  <p className="text-[10px] text-blue-500">
                                    Sections
                                  </p>
                                </div>
                                <div className="bg-green-50 rounded-lg p-2 text-center">
                                  <p className="text-lg font-bold text-green-700">
                                    {stats.criteriaCount}
                                  </p>
                                  <p className="text-[10px] text-green-500">
                                    Criteria
                                  </p>
                                </div>
                                <div className="bg-amber-50 rounded-lg p-2 text-center">
                                  <p className="text-lg font-bold text-amber-700">
                                    {stats.ratingLevels}
                                  </p>
                                  <p className="text-[10px] text-amber-500">
                                    Rating Lvls
                                  </p>
                                </div>
                              </div>

                              {/* All Sections & Criteria */}
                              <div>
                                <p className="text-xs font-medium text-gray-500 mb-2 flex items-center gap-1">
                                  <ListChecks className="w-3 h-3" /> All
                                  Sections & Criteria:
                                </p>
                                <div className="space-y-1 max-h-48 overflow-y-auto bg-gray-50 rounded-lg p-2">
                                  {v.sections?.map((section, sIdx) => (
                                    <div
                                      key={sIdx}
                                      className="bg-white rounded-lg p-2 border"
                                    >
                                      <p className="text-xs font-medium text-gray-700">
                                        {sIdx + 1}. {section.sectionName}{" "}
                                        <span className="text-gray-400">
                                          ({section.criteria?.length || 0})
                                        </span>
                                      </p>
                                      <div className="ml-4 mt-1 space-y-0.5">
                                        {section.criteria
                                          ?.slice(0, 3)
                                          .map((c, cIdx) => (
                                            <p
                                              key={cIdx}
                                              className="text-[11px] text-gray-500"
                                            >
                                              • {c.criteriaName}
                                            </p>
                                          ))}
                                        {(section.criteria?.length || 0) >
                                          3 && (
                                          <p className="text-[11px] text-gray-400">
                                            +{" "}
                                            {(section.criteria?.length || 0) -
                                              3}{" "}
                                            more
                                          </p>
                                        )}
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              </div>

                              {/* Rating Scale */}
                              {v.ratingScale &&
                                Object.keys(v.ratingScale).filter(
                                  (k) => !isNaN(Number(k)),
                                ).length > 0 && (
                                  <div>
                                    <p className="text-xs font-medium text-gray-500 mb-1 flex items-center gap-1">
                                      <Star className="w-3 h-3" /> Rating Scale:
                                    </p>
                                    <div className="flex flex-wrap gap-1">
                                      {Object.entries(v.ratingScale)
                                        .filter(
                                          ([k, val]) =>
                                            !isNaN(Number(k)) &&
                                            typeof val === "string",
                                        )
                                        .sort(
                                          ([a], [b]) => Number(b) - Number(a),
                                        )
                                        .map(([key, value]) => (
                                          <span
                                            key={key}
                                            className="px-2 py-0.5 text-[10px] rounded-md bg-gray-100 text-gray-700 font-medium"
                                          >
                                            {key}: {value as string}
                                          </span>
                                        ))}
                                    </div>
                                  </div>
                                )}

                              {/* Formula */}
                              <div>
                                <p className="text-xs font-medium text-gray-500 mb-1 flex items-center gap-1">
                                  <Calculator className="w-3 h-3" /> Formula:
                                </p>
                                <span className="px-2 py-0.5 text-xs rounded-md bg-purple-50 text-purple-700 font-medium">
                                  {v.formulaConfigName || "Default"}
                                </span>
                              </div>

                              {/* Changes from previous */}
                              {previousVersion && (
                                <div className="bg-blue-50 border border-blue-100 rounded-lg p-2">
                                  <p className="text-xs font-semibold text-blue-700 mb-1 flex items-center gap-1">
                                    <ArrowRight className="w-3 h-3" /> Changes
                                    from v{previousVersion.version}:
                                  </p>
                                  <div className="flex flex-wrap gap-1">
                                    {stats.sectionsCount !==
                                      (previousVersion.sections?.length ||
                                        0) && (
                                      <span className="px-1.5 py-0.5 text-[10px] bg-blue-100 text-blue-700 rounded-full">
                                        Sec:{" "}
                                        {previousVersion.sections?.length || 0}→
                                        {stats.sectionsCount}
                                      </span>
                                    )}
                                    {stats.criteriaCount !==
                                      (previousVersion.sections?.reduce(
                                        (acc: number, s: any) =>
                                          acc + (s.criteria?.length || 0),
                                        0,
                                      ) || 0) && (
                                      <span className="px-1.5 py-0.5 text-[10px] bg-blue-100 text-blue-700 rounded-full">
                                        Crit:{" "}
                                        {previousVersion.sections?.reduce(
                                          (acc: number, s: any) =>
                                            acc + (s.criteria?.length || 0),
                                          0,
                                        ) || 0}
                                        →{stats.criteriaCount}
                                      </span>
                                    )}
                                  </div>
                                </div>
                              )}

                              {/* Version Info */}
                              <div className="grid grid-cols-2 gap-2 text-xs text-gray-400 bg-gray-50 rounded-lg p-2">
                                <span>ID: {v.id}</span>
                                <span>Created: {formatDate(v.createdAt)}</span>
                                <span>
                                  By: {v.createdByAdminName || "System"}
                                </span>
                                <span>
                                  Status: {v.isActive ? "Active" : "Inactive"}
                                </span>
                              </div>

                              {/* Actions */}
                              <div className="flex gap-2 pt-2 border-t">
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setPreviewVersion(v);
                                  }}
                                  className={`flex-1 px-3 py-2 text-sm border border-[#044f76] text-[#044f76] rounded-lg hover:bg-[#044f76]/5 flex items-center justify-center gap-1.5 ${previewVersion?.id === v.id ? "bg-[#044f76]/10" : ""}`}
                                >
                                  <FileSearch className="w-4 h-4" /> Preview
                                </button>
                                {!v.isActive && (
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setConfirmSwitchId(v.id);
                                    }}
                                    className="flex-1 px-3 py-2 text-sm bg-[#044f76] text-white rounded-lg hover:bg-[#033a58] flex items-center justify-center gap-1.5"
                                  >
                                    <RotateCcw className="w-4 h-4" /> Switch
                                  </button>
                                )}
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* RIGHT PANEL - Preview */}
          {showPreviewPanel && previewVersion && (
            <div className="w-1/2 overflow-y-auto bg-gray-50">
              <div className="sticky top-0 bg-white border-b px-4 py-3 flex items-center justify-between z-10">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 bg-purple-100 rounded-lg">
                    <FileSearch className="w-4 h-4 text-purple-600" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-gray-800">
                      Form Preview
                    </p>
                    <p className="text-xs text-gray-400">
                      v{previewVersion.version} • {previewVersion.name}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setPreviewVersion(null)}
                  className="p-1.5 hover:bg-gray-100 rounded-lg"
                >
                  <X className="w-4 h-4 text-gray-400" />
                </button>
              </div>
              <div className="p-4 space-y-4">
                {/* Form Header */}
                <div className="bg-white rounded-xl border p-4 shadow-sm">
                  <div className="flex items-center gap-2 mb-3">
                    <div className="p-1.5 bg-gradient-to-br from-[#044f76] to-[#066a9e] rounded-lg">
                      <Target className="w-4 h-4 text-white" />
                    </div>
                    <h3 className="font-semibold text-gray-800 text-sm">
                      {previewVersion.name}
                    </h3>
                  </div>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-3 gap-2">
                  {[
                    {
                      l: "Sections",
                      v: previewVersion.sections?.length || 0,
                      c: "blue",
                      icon: Layers,
                    },
                    {
                      l: "Criteria",
                      v:
                        previewVersion.sections?.reduce(
                          (acc, s) => acc + (s.criteria?.length || 0),
                          0,
                        ) || 0,
                      c: "green",
                      icon: FileText,
                    },
                    {
                      l: "Rating Levels",
                      v: getRatingLevelsCount(previewVersion.ratingScale),
                      c: "amber",
                      icon: Star,
                    },
                  ].map((s, i) => (
                    <div
                      key={i}
                      className="bg-white rounded-lg border p-3 text-center shadow-sm"
                    >
                      <div
                        className={`p-1.5 bg-${s.c}-100 rounded-full w-8 h-8 mx-auto mb-1 flex items-center justify-center`}
                      >
                        <s.icon className={`w-4 h-4 text-${s.c}-600`} />
                      </div>
                      <p className="text-lg font-bold text-gray-800">{s.v}</p>
                      <p className="text-[10px] text-gray-500">{s.l}</p>
                    </div>
                  ))}
                </div>

                {/* Rating Scale */}
                {previewVersion.ratingScale &&
                  Object.keys(previewVersion.ratingScale).filter(
                    (k) => !isNaN(Number(k)),
                  ).length > 0 && (
                    <div className="bg-white rounded-xl border p-4 shadow-sm">
                      <h3 className="text-xs font-semibold text-gray-700 mb-3 flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5 text-amber-500" />{" "}
                        Rating Scale
                      </h3>
                      <div className="flex flex-wrap gap-1.5">
                        {Object.entries(previewVersion.ratingScale)
                          .filter(
                            ([k, val]) =>
                              !isNaN(Number(k)) &&
                              Number(k) > 0 &&
                              typeof val === "string",
                          )
                          .sort(([a], [b]) => Number(b) - Number(a))
                          .map(([key, value], idx, arr) => (
                            <span
                              key={key}
                              className={`px-2.5 py-1.5 text-xs rounded-lg font-medium ${idx === 0 ? "bg-green-100 text-green-700" : idx === arr.length - 1 ? "bg-red-100 text-red-700" : "bg-gray-100 text-gray-700"}`}
                            >
                              {key}: {value as string}
                            </span>
                          ))}
                      </div>
                    </div>
                  )}

                {/* All Sections & Criteria */}
                <div className="bg-white rounded-xl border p-4 shadow-sm">
                  <h3 className="text-xs font-semibold text-gray-700 mb-3 flex items-center gap-1.5">
                    <Layers className="w-3.5 h-3.5 text-blue-500" /> Sections &
                    Criteria
                  </h3>
                  <div className="space-y-1.5 max-h-[50vh] overflow-y-auto">
                    {previewVersion.sections?.map((section, sIdx) => (
                      <div key={sIdx} className="border rounded-lg p-2">
                        <p className="text-xs font-medium text-gray-800">
                          {sIdx + 1}. {section.sectionName}{" "}
                          <span className="text-gray-400">
                            ({section.criteria?.length || 0})
                          </span>
                        </p>
                        <div className="ml-4 mt-1 space-y-0.5">
                          {section.criteria?.map((c, cIdx) => (
                            <p
                              key={cIdx}
                              className="text-[11px] text-gray-600 flex items-start gap-1.5"
                            >
                              <span className="w-4 h-4 bg-blue-100 text-blue-700 rounded-full flex items-center justify-center text-[9px] font-bold flex-shrink-0 mt-0.5">
                                {cIdx + 1}
                              </span>
                              {c.criteriaName}
                            </p>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Formula */}
                {previewVersion.formulaConfigName && (
                  <div className="bg-white rounded-xl border p-4 shadow-sm">
                    <h3 className="text-xs font-semibold text-gray-700 mb-2 flex items-center gap-1.5">
                      <Calculator className="w-3.5 h-3.5 text-purple-500" />{" "}
                      Formula
                    </h3>
                    <span className="px-2 py-1 text-xs rounded-md bg-purple-50 text-purple-700 font-medium">
                      {previewVersion.formulaConfigName}
                    </span>
                  </div>
                )}

                {/* Version Info */}
                <div className="bg-white rounded-xl border p-4 shadow-sm">
                  <h3 className="text-xs font-semibold text-gray-700 mb-2 flex items-center gap-1.5">
                    <Info className="w-3.5 h-3.5 text-gray-500" /> Version Info
                  </h3>
                  <div className="grid grid-cols-2 gap-2 text-xs text-gray-500">
                    <span>
                      Version:{" "}
                      <strong className="text-gray-700">
                        v{previewVersion.version}
                      </strong>
                    </span>
                    <span>
                      Status:{" "}
                      <strong
                        className={
                          previewVersion.isActive
                            ? "text-green-600"
                            : "text-gray-600"
                        }
                      >
                        {previewVersion.isActive ? "Active" : "Inactive"}
                      </strong>
                    </span>
                    <span>Created: {formatDate(previewVersion.createdAt)}</span>
                    <span>
                      By: {previewVersion.createdByAdminName || "System"}
                    </span>
                  </div>
                </div>

                {!previewVersion.isActive && (
                  <button
                    onClick={() => {
                      setConfirmSwitchId(previewVersion.id);
                    }}
                    className="w-full px-4 py-2.5 text-sm bg-[#044f76] text-white rounded-lg hover:bg-[#033a58] flex items-center justify-center gap-2 font-medium shadow-sm"
                  >
                    <RotateCcw className="w-4 h-4" /> Switch to Version{" "}
                    {previewVersion.version}
                  </button>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="border-t p-4 flex justify-end bg-gray-50 rounded-b-2xl flex-shrink-0">
          <button
            onClick={onClose}
            className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-white text-sm"
          >
            Close
          </button>
        </div>
      </div>

      {/* Switch Confirmation Modal */}
      {confirmSwitchId && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6">
            <div className="flex items-center gap-3 mb-4">
              <AlertCircle className="w-5 h-5 text-amber-600" />
              <h3 className="text-lg font-semibold">Switch Active Version?</h3>
            </div>
            <p className="text-gray-600 mb-4">
              The current active version will become inactive.
            </p>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setConfirmSwitchId(null)}
                className="px-4 py-2 border rounded-lg"
              >
                Cancel
              </button>
              <button
                onClick={() => handleSwitch(confirmSwitchId)}
                className="px-4 py-2 bg-[#044f76] text-white rounded-lg"
              >
                Confirm Switch
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AppraisalFormVersionHistory;
