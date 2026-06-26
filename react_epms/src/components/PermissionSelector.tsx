// // components/PermissionSelector.tsx
// import React, { useState, useEffect } from "react";
// import { ChevronDown, ChevronRight, Check, X } from "lucide-react";
// import type { Permission } from "../features/permission/permissionTypes";
// import type { PermissionAssignment } from "../features/permission/permissionTypes";

// interface PermissionSelectorProps {
//   permissions: Permission[];
//   selectedPermissions: PermissionAssignment[];
//   onPermissionChange: (permissions: PermissionAssignment[]) => void;
// }

// const PermissionSelector: React.FC<PermissionSelectorProps> = ({
//   permissions,
//   selectedPermissions,
//   onPermissionChange,
// }) => {
//   const [expandedModules, setExpandedModules] = useState<Set<string>>(
//     new Set(),
//   );

//   // Group permissions by module
//   const groupedPermissions = permissions.reduce(
//     (acc, permission) => {
//       if (!acc[permission.module]) {
//         acc[permission.module] = [];
//       }
//       acc[permission.module].push(permission);
//       return acc;
//     },
//     {} as Record<string, Permission[]>,
//   );

//   const isPermissionSelected = (permissionId: number): boolean => {
//     return selectedPermissions.some(
//       (p) => p.permissionId === permissionId && p.action === "GRANT",
//     );
//   };

//   const isModuleFullySelected = (modulePermissions: Permission[]): boolean => {
//     return modulePermissions.every((p) => isPermissionSelected(p.id));
//   };

//   const isModulePartiallySelected = (
//     modulePermissions: Permission[],
//   ): boolean => {
//     const selectedCount = modulePermissions.filter((p) =>
//       isPermissionSelected(p.id),
//     ).length;
//     return selectedCount > 0 && selectedCount < modulePermissions.length;
//   };

//   const togglePermission = (permission: Permission) => {
//     const isSelected = isPermissionSelected(permission.id);
//     let newSelected: PermissionAssignment[];

//     if (isSelected) {
//       newSelected = selectedPermissions.filter(
//         (p) => p.permissionId !== permission.id,
//       );
//     } else {
//       newSelected = [
//         ...selectedPermissions,
//         { permissionId: permission.id, action: "GRANT" },
//       ];
//     }

//     onPermissionChange(newSelected);
//   };

//   const toggleModule = (modulePermissions: Permission[]) => {
//     const isFullySelected = isModuleFullySelected(modulePermissions);
//     let newSelected = [...selectedPermissions];

//     if (isFullySelected) {
//       // Remove all permissions in this module
//       newSelected = newSelected.filter(
//         (p) => !modulePermissions.some((mp) => mp.id === p.permissionId),
//       );
//     } else {
//       // Add all permissions in this module
//       modulePermissions.forEach((permission) => {
//         if (!newSelected.some((p) => p.permissionId === permission.id)) {
//           newSelected.push({ permissionId: permission.id, action: "GRANT" });
//         }
//       });
//     }

//     onPermissionChange(newSelected);
//   };

//   const toggleModuleExpand = (moduleName: string) => {
//     const newExpanded = new Set(expandedModules);
//     if (newExpanded.has(moduleName)) {
//       newExpanded.delete(moduleName);
//     } else {
//       newExpanded.add(moduleName);
//     }
//     setExpandedModules(newExpanded);
//   };

//   return (
//     <div className="border border-gray-200 rounded-lg overflow-hidden">
//       <div className="bg-gray-50 px-4 py-3 border-b">
//         <h3 className="font-medium text-gray-700">Permission Assignment</h3>
//         <p className="text-xs text-gray-500 mt-1">
//           Select permissions that this employee will have
//         </p>
//       </div>

//       <div className="max-h-96 overflow-y-auto p-2">
//         {Object.entries(groupedPermissions).map(
//           ([moduleName, modulePermissions]) => (
//             <div
//               key={moduleName}
//               className="mb-2 border border-gray-100 rounded-lg"
//             >
//               {/* Module Header */}
//               <div
//                 className={`flex items-center justify-between p-3 cursor-pointer hover:bg-gray-50 rounded-lg
//                                 ${isModuleFullySelected(modulePermissions) ? "bg-green-50" : ""}
//                                 ${isModulePartiallySelected(modulePermissions) ? "bg-blue-50" : ""}
//                             `}
//                 onClick={() => toggleModuleExpand(moduleName)}
//               >
//                 <div className="flex items-center space-x-3">
//                   <button type="button" className="text-gray-500">
//                     {expandedModules.has(moduleName) ? (
//                       <ChevronDown className="w-4 h-4" />
//                     ) : (
//                       <ChevronRight className="w-4 h-4" />
//                     )}
//                   </button>
//                   <span className="font-medium text-gray-800">
//                     {moduleName}
//                   </span>
//                   {isModuleFullySelected(modulePermissions) && (
//                     <span className="text-xs text-green-600 bg-green-100 px-2 py-0.5 rounded-full">
//                       All
//                     </span>
//                   )}
//                   {isModulePartiallySelected(modulePermissions) && (
//                     <span className="text-xs text-blue-600 bg-blue-100 px-2 py-0.5 rounded-full">
//                       {
//                         modulePermissions.filter((p) =>
//                           isPermissionSelected(p.id),
//                         ).length
//                       }
//                       /{modulePermissions.length}
//                     </span>
//                   )}
//                 </div>

//                 <button
//                   type="button"
//                   onClick={(e) => {
//                     e.stopPropagation();
//                     toggleModule(modulePermissions);
//                   }}
//                   className={`px-3 py-1 text-sm rounded-md transition-colors
//                                     ${
//                                       isModuleFullySelected(modulePermissions)
//                                         ? "bg-red-100 text-red-600 hover:bg-red-200"
//                                         : "bg-green-100 text-green-600 hover:bg-green-200"
//                                     }
//                                 `}
//                 >
//                   {isModuleFullySelected(modulePermissions)
//                     ? "Deselect All"
//                     : "Select All"}
//                 </button>
//               </div>

//               {/* Module Permissions (expanded) */}
//               {expandedModules.has(moduleName) && (
//                 <div className="pl-8 pr-3 pb-2 space-y-1">
//                   {modulePermissions.map((permission) => (
//                     <label
//                       key={permission.id}
//                       className="flex items-center justify-between py-2 px-2 hover:bg-gray-50 rounded-lg cursor-pointer"
//                     >
//                       <div className="flex-1">
//                         <div className="flex items-center space-x-3">
//                           <input
//                             type="checkbox"
//                             checked={isPermissionSelected(permission.id)}
//                             onChange={() => togglePermission(permission)}
//                             className="w-4 h-4 text-[#044f76] rounded border-gray-300 focus:ring-[#044f76]"
//                           />
//                           <div>
//                             <span className="text-sm font-medium text-gray-700">
//                               {permission.action}
//                             </span>
//                             <span className="text-xs text-gray-400 ml-2">
//                               ({permission.dataScope})
//                             </span>
//                             {permission.description && (
//                               <p className="text-xs text-gray-500 mt-0.5">
//                                 {permission.description}
//                               </p>
//                             )}
//                           </div>
//                         </div>
//                       </div>
//                     </label>
//                   ))}
//                 </div>
//               )}
//             </div>
//           ),
//         )}
//       </div>

//       {/* Summary */}
//       <div className="bg-gray-50 px-4 py-2 border-t text-sm text-gray-600">
//         Selected: {selectedPermissions.length} permissions
//       </div>
//     </div>
//   );
// };

// export default PermissionSelector;



// components/PermissionSelector.tsx
import React, { useState, useEffect } from "react";
import { ChevronDown, ChevronRight, Check, X, Shield, Users, Building2, Briefcase,User, Settings, FileText, Calendar, MessageSquare, TrendingUp, Lock } from "lucide-react";
import type { Permission } from "../features/permission/permissionTypes";
import type { PermissionAssignment } from "../features/permission/permissionTypes";

interface PermissionSelectorProps {
  permissions: Permission[];
  selectedPermissions: PermissionAssignment[];
  onPermissionChange: (permissions: PermissionAssignment[]) => void;
}

// Icon mapping for modules
const getModuleIcon = (moduleName: string) => {
  const moduleLower = moduleName.toLowerCase();
  if (moduleLower.includes('kpi')) return <TrendingUp size={16} className="text-blue-500" />;
  if (moduleLower.includes('appraisal')) return <FileText size={16} className="text-green-500" />;
  if (moduleLower.includes('feedback')) return <MessageSquare size={16} className="text-purple-500" />;
  if (moduleLower.includes('pip') || moduleLower.includes('performance')) return <TrendingUp size={16} className="text-orange-500" />;
  if (moduleLower.includes('user') || moduleLower.includes('employee')) return <Users size={16} className="text-gray-500" />;
  if (moduleLower.includes('department')) return <Building2 size={16} className="text-indigo-500" />;
  if (moduleLower.includes('position')) return <Briefcase size={16} className="text-amber-500" />;
  if (moduleLower.includes('reporting')) return <Users size={16} className="text-cyan-500" />;
  if (moduleLower.includes('setting') || moduleLower.includes('config')) return <Settings size={16} className="text-gray-500" />;
  if (moduleLower.includes('cycle')) return <Calendar size={16} className="text-pink-500" />;
  return <Shield size={16} className="text-gray-400" />;
};

// Get color classes based on module
const getModuleColors = (moduleName: string, isFullySelected: boolean, isPartiallySelected: boolean) => {
  const moduleLower = moduleName.toLowerCase();
  
  if (isFullySelected) {
    return 'bg-green-50 border-green-200';
  }
  if (isPartiallySelected) {
    return 'bg-blue-50 border-blue-200';
  }
  
  if (moduleLower.includes('kpi')) return 'hover:bg-blue-50';
  if (moduleLower.includes('appraisal')) return 'hover:bg-green-50';
  if (moduleLower.includes('feedback')) return 'hover:bg-purple-50';
  return 'hover:bg-gray-50';
};

// Get badge colors
const getBadgeColors = (type: 'all' | 'partial') => {
  if (type === 'all') {
    return 'bg-green-100 text-green-700';
  }
  return 'bg-blue-100 text-blue-700';
};

const PermissionSelector: React.FC<PermissionSelectorProps> = ({
  permissions,
  selectedPermissions,
  onPermissionChange,
}) => {
  const [expandedModules, setExpandedModules] = useState<Set<string>>(
    new Set(),
  );
  const [searchTerm, setSearchTerm] = useState("");

  // Group permissions by module
  const groupedPermissions = permissions.reduce(
    (acc, permission) => {
      if (!acc[permission.module]) {
        acc[permission.module] = [];
      }
      acc[permission.module].push(permission);
      return acc;
    },
    {} as Record<string, Permission[]>,
  );

  // Filter permissions by search term
  const filteredGroupedPermissions = Object.entries(groupedPermissions).reduce(
    (acc, [moduleName, modulePermissions]) => {
      const filteredPermissions = modulePermissions.filter(
        (p) =>
          searchTerm === "" ||
          p.action.toLowerCase().includes(searchTerm.toLowerCase()) ||
          p.module.toLowerCase().includes(searchTerm.toLowerCase()) ||
          (p.description && p.description.toLowerCase().includes(searchTerm.toLowerCase()))
      );
      if (filteredPermissions.length > 0) {
        acc[moduleName] = filteredPermissions;
      }
      return acc;
    },
    {} as Record<string, Permission[]>,
  );

  const isPermissionSelected = (permissionId: number): boolean => {
    return selectedPermissions.some(
      (p) => p.permissionId === permissionId && p.action === "GRANT",
    );
  };

  const isModuleFullySelected = (modulePermissions: Permission[]): boolean => {
    return modulePermissions.length > 0 && modulePermissions.every((p) => isPermissionSelected(p.id));
  };

  const isModulePartiallySelected = (
    modulePermissions: Permission[],
  ): boolean => {
    const selectedCount = modulePermissions.filter((p) =>
      isPermissionSelected(p.id),
    ).length;
    return selectedCount > 0 && selectedCount < modulePermissions.length;
  };

  const togglePermission = (permission: Permission) => {
    const isSelected = isPermissionSelected(permission.id);
    let newSelected: PermissionAssignment[];

    if (isSelected) {
      newSelected = selectedPermissions.filter(
        (p) => p.permissionId !== permission.id,
      );
    } else {
      newSelected = [
        ...selectedPermissions,
        { permissionId: permission.id, action: "GRANT" },
      ];
    }

    onPermissionChange(newSelected);
  };

  const toggleModule = (modulePermissions: Permission[]) => {
    const isFullySelected = isModuleFullySelected(modulePermissions);
    let newSelected = [...selectedPermissions];

    if (isFullySelected) {
      // Remove all permissions in this module
      newSelected = newSelected.filter(
        (p) => !modulePermissions.some((mp) => mp.id === p.permissionId),
      );
    } else {
      // Add all permissions in this module
      modulePermissions.forEach((permission) => {
        if (!newSelected.some((p) => p.permissionId === permission.id)) {
          newSelected.push({ permissionId: permission.id, action: "GRANT" });
        }
      });
    }

    onPermissionChange(newSelected);
  };

  const toggleModuleExpand = (moduleName: string) => {
    const newExpanded = new Set(expandedModules);
    if (newExpanded.has(moduleName)) {
      newExpanded.delete(moduleName);
    } else {
      newExpanded.add(moduleName);
    }
    setExpandedModules(newExpanded);
  };

  // Expand all modules that have selected permissions
  useEffect(() => {
    const modulesWithSelected = Object.keys(groupedPermissions).filter((moduleName) => {
      const modulePermissions = groupedPermissions[moduleName];
      return modulePermissions.some((p) => isPermissionSelected(p.id));
    });
    setExpandedModules(new Set(modulesWithSelected));
  }, []);

  const totalModules = Object.keys(filteredGroupedPermissions).length;
  const totalSelected = selectedPermissions.length;

  return (
    <div className="border border-gray-200 rounded-lg overflow-hidden bg-white">
      <div className="bg-gray-50 px-4 py-3 border-b">
        <h3 className="font-medium text-gray-700">Permission Assignment</h3>
        <p className="text-xs text-gray-500 mt-1">
          Select permissions that this employee will have
        </p>
        
        {/* Search Input */}
        <div className="mt-3">
          <input
            type="text"
            placeholder="Search permissions..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded-lg focus:ring-1 focus:ring-[#044f76] focus:border-[#044f76] outline-none"
          />
        </div>
      </div>

      <div className="max-h-96 overflow-y-auto p-2">
        {totalModules === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <Shield size={32} className="mx-auto mb-2 text-gray-300" />
            <p className="text-sm">No permissions found</p>
            {searchTerm && <p className="text-xs mt-1">Try a different search term</p>}
          </div>
        ) : (
          Object.entries(filteredGroupedPermissions).map(
            ([moduleName, modulePermissions]) => {
              const isFullySelected = isModuleFullySelected(modulePermissions);
              const isPartiallySelected = isModulePartiallySelected(modulePermissions);
              const moduleColors = getModuleColors(moduleName, isFullySelected, isPartiallySelected);
              const selectedCount = modulePermissions.filter((p) => isPermissionSelected(p.id)).length;
              
              return (
                <div
                  key={moduleName}
                  className={`mb-2 border rounded-lg overflow-hidden transition-colors ${moduleColors}`}
                >
                  {/* Module Header */}
                  <div
                    className={`flex items-center justify-between p-3 cursor-pointer hover:bg-opacity-50 transition-colors
                      ${isFullySelected ? "bg-green-50" : ""}
                      ${isPartiallySelected ? "bg-blue-50" : ""}
                    `}
                    onClick={() => toggleModuleExpand(moduleName)}
                  >
                    <div className="flex items-center space-x-3">
                      <button type="button" className="text-gray-500">
                        {expandedModules.has(moduleName) ? (
                          <ChevronDown className="w-4 h-4" />
                        ) : (
                          <ChevronRight className="w-4 h-4" />
                        )}
                      </button>
                      <div className="flex items-center space-x-2">
                        {getModuleIcon(moduleName)}
                        <span className="font-medium text-gray-800">
                          {moduleName}
                        </span>
                      </div>
                      {isFullySelected && (
                        <span className={`text-xs px-2 py-0.5 rounded-full ${getBadgeColors('all')}`}>
                          All
                        </span>
                      )}
                      {isPartiallySelected && (
                        <span className={`text-xs px-2 py-0.5 rounded-full ${getBadgeColors('partial')}`}>
                          {selectedCount}/{modulePermissions.length}
                        </span>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleModule(modulePermissions);
                      }}
                      className={`px-3 py-1 text-sm rounded-md transition-colors
                        ${isFullySelected
                          ? "bg-red-100 text-red-600 hover:bg-red-200"
                          : "bg-green-100 text-green-600 hover:bg-green-200"
                        }
                      `}
                    >
                      {isFullySelected ? "Deselect All" : "Select All"}
                    </button>
                  </div>

                  {/* Module Permissions (expanded) */}
                  {expandedModules.has(moduleName) && (
                    <div className="pl-10 pr-3 pb-2 space-y-1 bg-white">
                      {modulePermissions.map((permission) => (
                        <label
                          key={permission.id}
                          className="flex items-center justify-between py-2 px-2 hover:bg-gray-50 rounded-lg cursor-pointer group"
                        >
                          <div className="flex-1">
                            <div className="flex items-center space-x-3">
                              <input
                                type="checkbox"
                                checked={isPermissionSelected(permission.id)}
                                onChange={() => togglePermission(permission)}
                                className="w-4 h-4 text-[#044f76] rounded border-gray-300 focus:ring-[#044f76]"
                              />
                              <div>
                                <div className="flex items-center flex-wrap gap-2">
                                  <span className="text-sm font-medium text-gray-700">
                                    {permission.action}
                                  </span>
                                  <span className="text-xs px-2 py-0.5 rounded-full bg-gray-100 text-gray-600">
                                    {permission.dataScope}
                                  </span>
                                </div>
                                {permission.description && (
                                  <p className="text-xs text-gray-500 mt-0.5">
                                    {permission.description}
                                  </p>
                                )}
                              </div>
                            </div>
                          </div>
                          {isPermissionSelected(permission.id) && (
                            <Check size={14} className="text-green-500 opacity-0 group-hover:opacity-100 transition-opacity" />
                          )}
                        </label>
                      ))}
                    </div>
                  )}
                </div>
              );
            }
          )
        )}
      </div>

      {/* Summary */}
      <div className="bg-gray-50 px-4 py-2 border-t flex justify-between items-center text-sm">
        <span className="text-gray-600">
          Selected: <span className="font-semibold text-gray-800">{totalSelected}</span> permissions
        </span>
        <span className="text-gray-400 text-xs">
          {totalModules} modules
        </span>
      </div>
    </div>
  );
};

export default PermissionSelector;