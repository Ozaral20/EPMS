import React, { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import { useNavigate, useSearchParams } from "react-router-dom";
import type { RootState } from "../../app/store";
import MyPerformanceTab from "./MyPerformanceTab";
import TeamPerformanceTab from "./TeamPerformanceTab";
import AllPerformanceTab from "./AllPerformanceTab";
import { ArrowLeft, User, Users, Building2, Trophy } from "lucide-react";

// ✅ Define Tab type without LucideIcon
interface Tab {
  id: string;
  label: string;
  icon: React.ElementType; // ✅ Use React.ElementType instead
  component: React.ReactNode;
}

const PerformancePage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { user } = useSelector((state: RootState) => state.auth);
  const userRole =
    typeof user?.role === "string" ? user.role : user?.role?.role || "";
  const isAdmin = userRole === "ADMIN";

  // Get dataScopes from backend
  const dataScopes = (user as any)?.dataScopes || {};
  const appraisalDataScope = dataScopes["Appraisal"] || "";

  // Determine which tabs to show
  let canViewOwn = true;
  let canViewTeam = false;
  let canViewAll = false;

  if (isAdmin) {
    canViewOwn = false;
    // canViewTeam = true;
    canViewAll = true;
  } else if (appraisalDataScope === "ALL") {
    canViewTeam = true;
    canViewAll = true;
  } else if (appraisalDataScope === "DEPARTMENT") {
    canViewTeam = true;
    canViewAll = false;
  } else if (appraisalDataScope === "TEAM") {
    canViewTeam = true;
    canViewAll = false;
  } else if (appraisalDataScope === "OWN") {
    canViewTeam = false;
    canViewAll = false;

  }

  // ✅ Define tabs with explicit type
  const tabs: Tab[] = [];
  if (canViewOwn) {
    tabs.push({
      id: "my",
      label: "My Performance",
      icon: User,
      component: <MyPerformanceTab />,
    });
  }
  if (canViewTeam) {
    tabs.push({
      id: "team",
      label: "Team Performance",
      icon: Users,
      component: <TeamPerformanceTab />,
    });
  }
  if (canViewAll) {
    tabs.push({
      id: "all",
      label: "All Performance",
      icon: Building2,
      component: <AllPerformanceTab />,
    });
  }

  // Get tab index from URL parameter
  const getTabIndexFromParam = (): number => {
    const tabParam = searchParams.get("tab");
    if (tabParam === "team") {
      const index = tabs.findIndex((t) => t.id === "team");
      return index !== -1 ? index : 0;
    }
    if (tabParam === "all") {
      const index = tabs.findIndex((t) => t.id === "all");
      return index !== -1 ? index : 0;
    }
    if (tabParam === "my") {
      const index = tabs.findIndex((t) => t.id === "my");
      return index !== -1 ? index : 0;
    }
    return 0;
  };

  const [activeTab, setActiveTab] = useState<number>(getTabIndexFromParam);

  // Update URL when tab changes
  const handleTabChange = (tabId: string, index: number) => {
    setActiveTab(index);
    setSearchParams({ tab: tabId });
  };

  // Sync URL when activeTab changes
  useEffect(() => {
    if (tabs.length > 0) {
      const currentTabId = tabs[activeTab]?.id;
      if (currentTabId && searchParams.get("tab") !== currentTabId) {
        setSearchParams({ tab: currentTabId });
      }
    }
  }, [activeTab, tabs, searchParams, setSearchParams]);

  // Debug
  useEffect(() => {
    console.log("🔍 User Role:", userRole);
    console.log("🔍 Data Scopes:", dataScopes);
    console.log("🔍 Appraisal Data Scope:", appraisalDataScope);
    if (tabs.length > 0) {
      console.log("🔍 Current tab:", tabs[activeTab]?.id);
    }
    console.log("🔍 URL tab param:", searchParams.get("tab"));
  }, [userRole, dataScopes, appraisalDataScope, activeTab, tabs, searchParams]);

  // If no permission, show access denied
  if (tabs.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-10 text-center max-w-md">
          <div className="w-20 h-20 rounded-full bg-red-100 flex items-center justify-center mx-auto mb-6">
            <Trophy className="w-10 h-10 text-red-500" />
          </div>
          <h2 className="text-xl font-bold text-gray-800 mb-2">
            Access Denied
          </h2>
          <p className="text-gray-500">
            You don't have permission to view performance results.
          </p>
          <button
            onClick={() => navigate("/appraisal/pending")}
            className="mt-6 px-6 py-2.5 bg-[#044f76] text-white rounded-lg hover:bg-[#033a58] transition-colors"
          >
            Back to Appraisals
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4">
        {/* Header with Back Button */}
        <div className="mb-6">
          <button
            onClick={() => navigate("/appraisal/pending")}
            className="flex items-center gap-2 text-gray-600 hover:text-[#044f76] transition-colors"
          >
            <ArrowLeft className="w-5 h-5" /> Back to Appraisals
          </button>
        </div>

        {/* Page Title */}
        <div className="mb-6">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-gradient-to-br from-amber-500 to-amber-600 rounded-2xl shadow-lg">
              <Trophy className="w-7 h-7 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-800">
                Performance Results
              </h1>
              <p className="text-gray-500 mt-0.5">
                View self-assessment and appraisal results
              </p>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          <div className="border-b border-gray-200 px-4">
            <nav className="flex gap-1">
              {tabs.map((tab, idx) => (
                <button
                  key={tab.id}
                  onClick={() => handleTabChange(tab.id, idx)}
                  className={`flex items-center gap-2 px-5 py-3 text-sm font-medium transition-all border-b-2 ${
                    activeTab === idx
                      ? "border-amber-500 text-amber-600"
                      : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                  }`}
                >
                  <tab.icon className="w-4 h-4" />
                  {tab.label}
                </button>
              ))}
            </nav>
          </div>
          <div className="p-5">{tabs[activeTab]?.component}</div>
        </div>

        <div className="text-center text-xs text-gray-400 py-6">
          Powered by ACE Data Systems Ltd.
        </div>
      </div>
    </div>
  );
};

export default PerformancePage;
