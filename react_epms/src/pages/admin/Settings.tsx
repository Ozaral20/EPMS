// // src/pages/admin/Settings.tsx
// import React, { useState, useEffect } from "react";
// import { useLocation } from "react-router-dom";
// import { useSelector } from "react-redux";
// import type { RootState } from "../../app/store";
// import { 
//   Building2, 
//   Briefcase, 
//   Unlock, 
//   Key, 
//   Cog,
//   Calculator,
//   Bell,
//   Gauge,
//   Lock,
//   Palette,
//   SettingsIcon
// } from "lucide-react";

// // Components
// import AccountUnlock from "./AccountUnlock";
// import PasswordResetManagement from "./PasswordResetManagement";
// import FormulaManagement from "./FormulaManagement";
// import ScheduledNotificationManagement from "./ScheduledNotificationManagement";
// import RatingScaleManagement from "./RatingScaleManagement";
// import ChangePassword from "./ChangePassword";
// import ThemeSettings from "../../components/ThemeSettings"; // ✅ Added

// const Settings: React.FC = () => {
//   const location = useLocation();
//   const user = useSelector((state: RootState) => state.auth.user);
  
 
//   const userPermissions = user?.permissions || [];
  
//   // Handle navigation state
//   useEffect(() => {
//     if (location.state && (location.state as any).activeTab) {
//       const tab = (location.state as any).activeTab;
//       const validTabs = ["unlock", "password-reset", "formula", "scheduled", "rating-scale", "change-password", "theme"];
//       if (validTabs.includes(tab)) {
//         setActiveTab(tab);
//       }
//     }
//   }, [location]);

//   // Check if user is Admin
//   const isAdmin = (): boolean => {
//     if (!user) return false;
//     if (user.role === "ADMIN" || (user.role as any)?.role === "ADMIN") return true;
//     return userPermissions.includes("ROLE_ADMIN") || userPermissions.includes("ADMIN");
//   };

  

//   const canViewUnlock = (): boolean => {
//     if (!user) return false;
//     if (isAdmin()) return true;
//     return userPermissions.includes("UserManagement:UNLOCK") || userPermissions.includes("UserManagement:ADMIN");
//   };

//   const canViewPasswordReset = (): boolean => {
//     if (!user) return false;
//     if (isAdmin()) return true;
//     return userPermissions.includes("UserManagement:RESET_PASSWORD") || userPermissions.includes("UserManagement:ADMIN");
//   };

//   const canViewFormulaConfig = (): boolean => {
//     if (!user) return false;
//     if (isAdmin()) return true;
//     return userPermissions.includes("Formula:READ") || 
//            userPermissions.includes("Formula:CREATE") ||
//            userPermissions.includes("Formula:UPDATE") ||
//            userPermissions.includes("Formula:DELETE") ||
//            userPermissions.includes("Formula:MANAGE");
//   };

//   const canViewScheduledNotifications = (): boolean => {
//     if (!user) return false;
//     return true;
//   };

//   const canViewRatingScale = (): boolean => {
//     if (!user) return false;
//     if (isAdmin()) return true;
//     return userPermissions.includes("Rating:READ") ||
//            userPermissions.includes("Rating:CREATE") ||
//            userPermissions.includes("Rating:UPDATE") ||
//            userPermissions.includes("Rating:DELETE");
//   };

//   const canChangePassword = (): boolean => !!user;
//   const canManageFormulas = (): boolean => {
//     if (!user) return false;
//     if (isAdmin()) return true;
//     return userPermissions.includes("Formula:CREATE") || 
//            userPermissions.includes("Formula:UPDATE") ||
//            userPermissions.includes("Formula:DELETE") ||
//            userPermissions.includes("Formula:MANAGE");
//   };

//   const canManageTemplates = (): boolean => {
//     if (!user) return false;
//     if (isAdmin()) return true;
//     return userPermissions.includes("ScheduledNotification:CREATE") ||
//            userPermissions.includes("ScheduledNotification:MANAGE") ||
//            userPermissions.includes("Notification:MANAGE");
//   };

//   const canCreatePersonalReminders = (): boolean => !!user;
  
//   // ✅ Theme is visible to all authenticated users
//   const canViewTheme = (): boolean => !!user;

//   // Define tabs with their properties
//   const tabs = [
    
//     { 
//       id: "unlock", 
//       label: "Account Unlock", 
//       icon: <Unlock className="w-4 h-4" />,
//       visible: canViewUnlock(),
//       description: "Unlock user accounts"
//     },
//     { 
//       id: "password-reset", 
//       label: "Password Reset", 
//       icon: <Key className="w-4 h-4" />,
//       visible: canViewPasswordReset(),
//       description: "Reset user passwords"
//     },
//     { 
//       id: "change-password", 
//       label: "Change Password", 
//       icon: <Lock className="w-4 h-4" />,
//       visible: canChangePassword(),
//       description: "Update your password"
//     },
//     { 
//       id: "formula", 
//       label: "Formula Config", 
//       icon: <Calculator className="w-4 h-4" />,
//       visible: canViewFormulaConfig(),
//       description: "Configure scoring formulas"
//     },
//     { 
//       id: "rating-scale", 
//       label: "Rating Scales", 
//       icon: <Gauge className="w-4 h-4" />,
//       visible: canViewRatingScale(),
//       description: "Manage rating scales"
//     },
//     { 
//       id: "scheduled", 
//       label: "Notifications", 
//       icon: <Bell className="w-4 h-4" />,
//       visible: canViewScheduledNotifications(),
//       description: "Manage reminders and schedules"
//     },
//     { 
//       id: "theme",  // ✅ Added Theme tab
//       label: "Theme", 
//       icon: <Palette className="w-4 h-4" />,
//       visible: canViewTheme(),
//       description: "Customize your theme"
//     }
//   ];

//   const visibleTabs = tabs.filter(tab => tab.visible);
  
//   // Set default active tab to first visible tab
//   useEffect(() => {
//     if (visibleTabs.length > 0 && !visibleTabs.find(t => t.id === activeTab)) {
//       setActiveTab(visibleTabs[0].id);
//     }
//   }, [visibleTabs]);

//   if (visibleTabs.length === 0) {
//     return (
//       <div className="p-6">
//         <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-12 text-center">
//           <div className="w-20 h-20 bg-gray-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
//             <Cog className="w-10 h-10 text-gray-300" />
//           </div>
//           <h2 className="text-xl font-semibold text-gray-700 mb-2">Access Denied</h2>
//           <p className="text-gray-500">You don't have permission to view any settings.</p>
//         </div>
//       </div>
//     );
//   }

//   return (
//     <div className="p-6 max-w-7xl mx-auto">
//       {/* Page Header */}
//       <div className="mb-8">
//         <div className="flex items-center gap-4">
//           <div className="relative">
//             <div className="absolute inset-0 bg-[#044f76]/20 rounded-2xl blur-xl opacity-60"></div>
//             <div className="relative p-3 bg-gradient-to-br from-[#044f76] to-[#066a9e] rounded-2xl shadow-lg">
//               <SettingsIcon className="w-7 h-7 text-white" />
//             </div>
//           </div>
//           <div>
//             <h1 className="text-2xl font-bold text-gray-800">System Settings</h1>
//             <p className="text-gray-500 text-sm mt-0.5">
//               Configure and manage your system preferences
//             </p>
//           </div>
//         </div>
//       </div>

//       {/* Modern Tab Navigation */}
//       <div className="mb-6">
//         <div className="flex flex-wrap gap-2">
//           {visibleTabs.map((tab) => (
//             <button
//               key={tab.id}
//               onClick={() => setActiveTab(tab.id)}
//               className={`
//                 group relative px-5 py-2.5 rounded-xl text-sm font-medium transition-all duration-200
//                 flex items-center gap-2
//                 ${activeTab === tab.id 
//                   ? "bg-[#044f76] text-white shadow-md shadow-[#044f76]/20" 
//                   : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
//                 }
//               `}
//             >
//               <span className={activeTab === tab.id ? "text-white" : "text-gray-500 group-hover:text-gray-700"}>
//                 {tab.icon}
//               </span>
//               <span>{tab.label}</span>
//               {activeTab === tab.id && (
//                 <span className="absolute bottom-0 left-1/2 transform -translate-x-1/2 w-6 h-0.5 bg-white/50 rounded-full -mb-0.5"></span>
//               )}
//             </button>
//           ))}
//         </div>
//       </div>

//       {/* Tab Content - Card Style */}
//       <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
//         <div className="p-6">
          
//           {activeTab === "unlock" && canViewUnlock() && <AccountUnlock />}
//           {activeTab === "password-reset" && canViewPasswordReset() && <PasswordResetManagement />}
//           {activeTab === "change-password" && canChangePassword() && <ChangePassword />}
//           {activeTab === "formula" && canViewFormulaConfig() && <FormulaManagement canManage={canManageFormulas()} />}
//           {activeTab === "rating-scale" && canViewRatingScale() && <RatingScaleManagement />}
//           {activeTab === "scheduled" && canViewScheduledNotifications() && (
//             <ScheduledNotificationManagement 
//               canManageTemplates={canManageTemplates()}
//               canCreatePersonal={canCreatePersonalReminders()}
//             />
//           )}
//           {activeTab === "theme" && <ThemeSettings />} {/* ✅ Added Theme tab content */}
//         </div>
//       </div>

//       {/* Footer Info */}
//       <div className="mt-6 text-center">
//         <p className="text-xs text-gray-400">
//           Settings are configured based on your role and permissions
//         </p>
//       </div>
//     </div>
//   );
// };

// export default Settings;

// src/pages/admin/Settings.tsx
import React, { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import { useSelector } from "react-redux";
import type { RootState } from "../../app/store";
import { 
  Unlock, 
  Key, 
  Cog,
  Calculator,
  Bell,
  Gauge,
  Lock,
  Palette,
  SettingsIcon
} from "lucide-react";

// Components
import AccountUnlock from "./AccountUnlock";
import PasswordResetManagement from "./PasswordResetManagement";
import FormulaManagement from "./FormulaManagement";
import ScheduledNotificationManagement from "./ScheduledNotificationManagement";
import RatingScaleManagement from "./RatingScaleManagement";
import ChangePassword from "./ChangePassword";
import ThemeSettings from "../../components/ThemeSettings";

const Settings: React.FC = () => {
  const location = useLocation();
  const user = useSelector((state: RootState) => state.auth.user);
  
  const [activeTab, setActiveTab] = useState<string>("unlock"); // ✅ Added missing state
  
  const userPermissions = user?.permissions || [];
  
  // Handle navigation state
  useEffect(() => {
    if (location.state && (location.state as any).activeTab) {
      const tab = (location.state as any).activeTab;
      const validTabs = ["unlock", "password-reset", "formula", "scheduled", "rating-scale", "change-password", "theme"];
      if (validTabs.includes(tab)) {
        setActiveTab(tab);
      }
    }
  }, [location]);

  // Check if user is Admin
  const isAdmin = (): boolean => {
    if (!user) return false;
    if (user.role === "ADMIN" || (user.role as any)?.role === "ADMIN") return true;
    return userPermissions.includes("ROLE_ADMIN") || userPermissions.includes("ADMIN");
  };

  const canViewUnlock = (): boolean => {
    if (!user) return false;
    if (isAdmin()) return true;
    return userPermissions.includes("UserManagement:UNLOCK") || userPermissions.includes("UserManagement:ADMIN");
  };

  const canViewPasswordReset = (): boolean => {
    if (!user) return false;
    if (isAdmin()) return true;
    return userPermissions.includes("UserManagement:RESET_PASSWORD") || userPermissions.includes("UserManagement:ADMIN");
  };

  const canViewFormulaConfig = (): boolean => {
    if (!user) return false;
    if (isAdmin()) return true;
    return userPermissions.includes("Formula:READ") || 
           userPermissions.includes("Formula:CREATE") ||
           userPermissions.includes("Formula:UPDATE") ||
           userPermissions.includes("Formula:DELETE") ||
           userPermissions.includes("Formula:MANAGE");
  };

  const canViewScheduledNotifications = (): boolean => {
    if (!user) return false;
    return true;
  };

  const canViewRatingScale = (): boolean => {
    if (!user) return false;
    if (isAdmin()) return true;
    return userPermissions.includes("Rating:READ") ||
           userPermissions.includes("Rating:CREATE") ||
           userPermissions.includes("Rating:UPDATE") ||
           userPermissions.includes("Rating:DELETE");
  };

  const canChangePassword = (): boolean => !!user;
  
  const canManageFormulas = (): boolean => {
    if (!user) return false;
    if (isAdmin()) return true;
    return userPermissions.includes("Formula:CREATE") || 
           userPermissions.includes("Formula:UPDATE") ||
           userPermissions.includes("Formula:DELETE") ||
           userPermissions.includes("Formula:MANAGE");
  };

  const canManageTemplates = (): boolean => {
    if (!user) return false;
    if (isAdmin()) return true;
    return userPermissions.includes("ScheduledNotification:CREATE") ||
           userPermissions.includes("ScheduledNotification:MANAGE") ||
           userPermissions.includes("Notification:MANAGE");
  };

  const canCreatePersonalReminders = (): boolean => !!user;
  
  // Theme is visible to all authenticated users
  const canViewTheme = (): boolean => !!user;

  // Define tabs with their properties
  const tabs = [
    { 
      id: "unlock", 
      label: "Account Unlock", 
      icon: <Unlock className="w-4 h-4" />,
      visible: canViewUnlock(),
      description: "Unlock user accounts"
    },
    { 
      id: "password-reset", 
      label: "Password Reset", 
      icon: <Key className="w-4 h-4" />,
      visible: canViewPasswordReset(),
      description: "Reset user passwords"
    },
    { 
      id: "change-password", 
      label: "Change Password", 
      icon: <Lock className="w-4 h-4" />,
      visible: canChangePassword(),
      description: "Update your password"
    },
    { 
      id: "formula", 
      label: "Formula Config", 
      icon: <Calculator className="w-4 h-4" />,
      visible: canViewFormulaConfig(),
      description: "Configure scoring formulas"
    },
    { 
      id: "rating-scale", 
      label: "Rating Scales", 
      icon: <Gauge className="w-4 h-4" />,
      visible: canViewRatingScale(),
      description: "Manage rating scales"
    },
    { 
      id: "scheduled", 
      label: "Notifications", 
      icon: <Bell className="w-4 h-4" />,
      visible: canViewScheduledNotifications(),
      description: "Manage reminders and schedules"
    },
    { 
      id: "theme",
      label: "Theme", 
      icon: <Palette className="w-4 h-4" />,
      visible: canViewTheme(),
      description: "Customize your theme"
    }
  ];

  const visibleTabs = tabs.filter(tab => tab.visible);
  
  // Set default active tab to first visible tab
  useEffect(() => {
    if (visibleTabs.length > 0 && !visibleTabs.find(t => t.id === activeTab)) {
      setActiveTab(visibleTabs[0].id);
    }
  }, [visibleTabs, activeTab]); // ✅ Added activeTab to dependencies

  if (visibleTabs.length === 0) {
    return (
      <div className="p-6">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-12 text-center">
          <div className="w-20 h-20 bg-gray-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Cog className="w-10 h-10 text-gray-300" />
          </div>
          <h2 className="text-xl font-semibold text-gray-700 mb-2">Access Denied</h2>
          <p className="text-gray-500">You don't have permission to view any settings.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Page Header */}
      <div className="mb-8">
        <div className="flex items-center gap-4">
          <div className="relative">
            <div className="absolute inset-0 bg-[#044f76]/20 rounded-2xl blur-xl opacity-60"></div>
            <div className="relative p-3 bg-gradient-to-br from-[#044f76] to-[#066a9e] rounded-2xl shadow-lg">
              <SettingsIcon className="w-7 h-7 text-white" />
            </div>
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-800">System Settings</h1>
            <p className="text-gray-500 text-sm mt-0.5">
              Configure and manage your system preferences
            </p>
          </div>
        </div>
      </div>

      {/* Modern Tab Navigation */}
      <div className="mb-6">
        <div className="flex flex-wrap gap-2">
          {visibleTabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`
                group relative px-5 py-2.5 rounded-xl text-sm font-medium transition-all duration-200
                flex items-center gap-2
                ${activeTab === tab.id 
                  ? "bg-[#044f76] text-white shadow-md shadow-[#044f76]/20" 
                  : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
                }
              `}
            >
              <span className={activeTab === tab.id ? "text-white" : "text-gray-500 group-hover:text-gray-700"}>
                {tab.icon}
              </span>
              <span>{tab.label}</span>
              {activeTab === tab.id && (
                <span className="absolute bottom-0 left-1/2 transform -translate-x-1/2 w-6 h-0.5 bg-white/50 rounded-full -mb-0.5"></span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Tab Content - Card Style */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="p-6">
          {activeTab === "unlock" && canViewUnlock() && <AccountUnlock />}
          {activeTab === "password-reset" && canViewPasswordReset() && <PasswordResetManagement />}
          {activeTab === "change-password" && canChangePassword() && <ChangePassword />}
          {activeTab === "formula" && canViewFormulaConfig() && <FormulaManagement canManage={canManageFormulas()} />}
          {activeTab === "rating-scale" && canViewRatingScale() && <RatingScaleManagement />}
          {activeTab === "scheduled" && canViewScheduledNotifications() && (
            <ScheduledNotificationManagement 
              canManageTemplates={canManageTemplates()}
              canCreatePersonal={canCreatePersonalReminders()}
            />
          )}
          {activeTab === "theme" && <ThemeSettings />}
        </div>
      </div>

      {/* Footer Info */}
      <div className="mt-6 text-center">
        <p className="text-xs text-gray-400">
          Settings are configured based on your role and permissions
        </p>
      </div>
    </div>
  );
};

export default Settings;