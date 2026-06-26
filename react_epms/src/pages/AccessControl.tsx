// import { useState, useEffect, useMemo } from "react";
// import {
//     useGetAllPositionsQuery,
//     useGetPositionPermissionsQuery,
//     useUpdatePositionPermissionsMutation,
//     useGetAllPermissionsQuery,
//     useGetAllEmployeesQuery,
//     useGetEmployeePermissionsQuery,
//     useUpdateEmployeePermissionsMutation,
//     type Permission,
// } from "../services/accessControlApi";
// import Toast from "../components/Toast";
// import { 
//     Shield, Save, RefreshCw, Check, ChevronDown, ChevronRight, 
//     Search, Users, Briefcase, Filter, AlertTriangle, Plus, Minus, 
//     X, Info 
// } from "lucide-react";

// interface ToastMessage {
//     id: number;
//     type: 'success' | 'error' | 'info';
//     text: string;
// }

// type TabType = 'positions' | 'employees';
// type EmployeeStatusFilter = 'all' | 'active' | 'inactive';

// const AccessControl = () => {
//     const [activeTab, setActiveTab] = useState<TabType>('positions');
//     const [selectedPositionId, setSelectedPositionId] = useState<number | null>(null);
//     const [selectedEmployeeId, setSelectedEmployeeId] = useState<number | null>(null);
//     const [selectedPermissions, setSelectedPermissions] = useState<number[]>([]);
//     const [originalPermissions, setOriginalPermissions] = useState<number[]>([]);
//     const [positionSearchTerm, setPositionSearchTerm] = useState("");
//     const [employeeSearchTerm, setEmployeeSearchTerm] = useState("");
//     const [permissionSearchTerm, setPermissionSearchTerm] = useState("");
//     const [expandedModules, setExpandedModules] = useState<Set<string>>(new Set());
//     const [toasts, setToasts] = useState<ToastMessage[]>([]);
//     const [isSaving, setIsSaving] = useState(false);
//     const [showConfirmModal, setShowConfirmModal] = useState(false);
//     // NEW: employee status filter
//     const [employeeStatusFilter, setEmployeeStatusFilter] = useState<EmployeeStatusFilter>('all');

//     // UI Pagination for Positions (Show More)
//     const [positionDisplayCount, setPositionDisplayCount] = useState(10);

//     let toastIdRef = 0;

//     // Queries
//     const { data: allPositions, isLoading: positionsLoading } = useGetAllPositionsQuery();
//     const { data: allEmployees, isLoading: employeesLoading } = useGetAllEmployeesQuery();

//     const { data: positionPermissions, refetch: refetchPositionPermissions, isLoading: positionPermissionsLoading } = 
//         useGetPositionPermissionsQuery(selectedPositionId!, { skip: !selectedPositionId || activeTab !== 'positions' });
    
//     const { data: employeePermissionsData, refetch: refetchEmployeePermissions, isLoading: employeePermissionsLoading } = 
//         useGetEmployeePermissionsQuery(selectedEmployeeId!, { skip: !selectedEmployeeId || activeTab !== 'employees' });
    
//     const { data: allPermissions, isLoading: allPermissionsLoading } = useGetAllPermissionsQuery();
    
//     const [updatePositionPermissions, { isLoading: isUpdatingPosition }] = useUpdatePositionPermissionsMutation();
//     const [updateEmployeePermissions, { isLoading: isUpdatingEmployee }] = useUpdateEmployeePermissionsMutation();

//     const addToast = (type: 'success' | 'error' | 'info', text: string) => {
//         const id = toastIdRef++;
//         setToasts(prev => [...prev, { id, type, text }]);
//         setTimeout(() => removeToast(id), 3000);
//     };

//     const removeToast = (id: number) => {
//         setToasts(prev => prev.filter(toast => toast.id !== id));
//     };

//     useEffect(() => {
//         if (activeTab === 'positions' && positionPermissions?.permissions) {
//             const grantedIds = positionPermissions.permissions
//                 .filter(p => p.isGranted)
//                 .map(p => p.permissionId);
//             setSelectedPermissions(grantedIds);
//             setOriginalPermissions(grantedIds);
//         }
//     }, [positionPermissions, activeTab]);

//     useEffect(() => {
//         if (activeTab === 'employees' && employeePermissionsData?.permissions) {
//             const grantedIds = employeePermissionsData.permissions
//                 .filter(p => p.isGranted === true)
//                 .map(p => p.permissionId);
//             setSelectedPermissions(grantedIds);
//             setOriginalPermissions(grantedIds);
//         }
//     }, [employeePermissionsData, activeTab]);

//     // Reset position display count when search changes
//     useEffect(() => {
//         setPositionDisplayCount(10);
//     }, [positionSearchTerm]);

//     const getPermissionDetails = (permissionId: number) => {
//         return allPermissions?.find(p => p.id === permissionId);
//     };

//     const getAddedPermissions = () => {
//         return selectedPermissions.filter(id => !originalPermissions.includes(id));
//     };

//     const getRemovedPermissions = () => {
//         return originalPermissions.filter(id => !selectedPermissions.includes(id));
//     };

//     const permissionsByModule = allPermissions?.reduce((acc, permission) => {
//         if (!acc[permission.module]) {
//             acc[permission.module] = [];
//         }
//         acc[permission.module].push(permission);
//         return acc;
//     }, {} as Record<string, Permission[]>);

//     const filteredModules = () => {
//         if (!permissionSearchTerm) return permissionsByModule;
        
//         const filtered: Record<string, Permission[]> = {};
//         Object.entries(permissionsByModule || {}).forEach(([module, perms]) => {
//             const filteredPerms = perms.filter(p =>
//                 p.action.toLowerCase().includes(permissionSearchTerm.toLowerCase()) ||
//                 p.description?.toLowerCase().includes(permissionSearchTerm.toLowerCase()) ||
//                 module.toLowerCase().includes(permissionSearchTerm.toLowerCase())
//             );
//             if (filteredPerms.length > 0) {
//                 filtered[module] = filteredPerms;
//             }
//         });
//         return filtered;
//     };

//     const toggleModule = (module: string) => {
//         const newExpanded = new Set(expandedModules);
//         if (newExpanded.has(module)) {
//             newExpanded.delete(module);
//         } else {
//             newExpanded.add(module);
//         }
//         setExpandedModules(newExpanded);
//     };

//     const togglePermission = (permissionId: number) => {
//         setSelectedPermissions(prev =>
//             prev.includes(permissionId)
//                 ? prev.filter(id => id !== permissionId)
//                 : [...prev, permissionId]
//         );
//     };

//     const selectAllInModule = (module: string) => {
//         const modulePermissions = permissionsByModule?.[module] || [];
//         const modulePermissionIds = modulePermissions.map(p => p.id);
//         const allSelected = modulePermissionIds.every(id => selectedPermissions.includes(id));
        
//         if (allSelected) {
//             setSelectedPermissions(prev => prev.filter(id => !modulePermissionIds.includes(id)));
//         } else {
//             setSelectedPermissions(prev => [...new Set([...prev, ...modulePermissionIds])]);
//         }
//     };

//     const selectAllPermissions = () => {
//         if (selectedPermissions.length === totalPermissions) {
//             setSelectedPermissions([]);
//         } else {
//             setSelectedPermissions(allPermissions?.map(p => p.id) || []);
//         }
//     };

//     const hasChanges = () => {
//         if (selectedPermissions.length !== originalPermissions.length) return true;
//         const sortedSelected = [...selectedPermissions].sort();
//         const sortedOriginal = [...originalPermissions].sort();
//         return sortedSelected.some((id, index) => id !== sortedOriginal[index]);
//     };

//     const handleSaveClick = () => {
//         if (!hasChanges()) {
//             addToast('info', 'No changes to save');
//             return;
//         }
//         setShowConfirmModal(true);
//     };

//     const handleConfirmSave = async () => {
//         setShowConfirmModal(false);
//         setIsSaving(true);
        
//         if (activeTab === 'positions' && selectedPositionId) {
//             try {
//                 await updatePositionPermissions({
//                     positionId: selectedPositionId,
//                     permissionIds: selectedPermissions,
//                 }).unwrap();
//                 addToast('success', 'Position permissions updated successfully!');
//                 setOriginalPermissions([...selectedPermissions]);
//                 refetchPositionPermissions();
//             } catch (error: any) {
//                 addToast('error', error?.data?.message || 'Failed to update position permissions');
//             }
//         } else if (activeTab === 'employees' && selectedEmployeeId) {
//             try {
//                 await updateEmployeePermissions({
//                     employeeId: selectedEmployeeId,
//                     grantedPermissionIds: selectedPermissions,
//                     deniedPermissionIds: [],
//                 }).unwrap();
//                 addToast('success', 'Employee permissions updated successfully!');
//                 setOriginalPermissions([...selectedPermissions]);
//                 refetchEmployeePermissions();
//             } catch (error: any) {
//                 addToast('error', error?.data?.message || 'Failed to update employee permissions');
//             }
//         }
//         setIsSaving(false);
//     };

//     const handleCancelSave = () => {
//         setShowConfirmModal(false);
//     };

//     // Filter and sort positions client-side
//     const filteredPositions = useMemo(() => {
//         if (!allPositions) return [];
//         const filtered = positionSearchTerm 
//             ? allPositions.filter(p => 
//                 p.name.toLowerCase().includes(positionSearchTerm.toLowerCase()) || 
//                 (p.levelCode && p.levelCode.toLowerCase().includes(positionSearchTerm.toLowerCase()))
//               )
//             : allPositions;
//         return [...filtered].sort((a, b) => a.name.localeCompare(b.name));
//     }, [allPositions, positionSearchTerm]);

//     // Filter and sort employees client-side (now with status filter)
//     const filteredEmployees = useMemo(() => {
//         if (!allEmployees) return [];
//         let filtered = allEmployees;
        
//         // Apply search filter
//         if (employeeSearchTerm) {
//             filtered = filtered.filter(e => 
//                 e.staffName?.toLowerCase().includes(employeeSearchTerm.toLowerCase()) ||
//                 e.staffNo?.toLowerCase().includes(employeeSearchTerm.toLowerCase()) ||
//                 e.position?.name?.toLowerCase().includes(employeeSearchTerm.toLowerCase())
//             );
//         }
        
//         // Apply status filter
//         if (employeeStatusFilter !== 'all') {
//             const isActive = employeeStatusFilter === 'active';
//             filtered = filtered.filter(e => e.isActive === isActive);
//         }
        
//         return [...filtered].sort((a, b) => (a.staffName || '').localeCompare(b.staffName || ''));
//     }, [allEmployees, employeeSearchTerm, employeeStatusFilter]);

//     // Get displayed positions (with Show More)
//     const displayedPositions = useMemo(() => {
//         return filteredPositions.slice(0, positionDisplayCount);
//     }, [filteredPositions, positionDisplayCount]);

//     const hasMorePositions = filteredPositions.length > positionDisplayCount;

//     const selectedPosition = allPositions?.find(p => p.id === selectedPositionId);
//     const selectedEmployee = allEmployees?.find(e => e.id === selectedEmployeeId);
    
//     const isLoading = activeTab === 'positions' ? positionPermissionsLoading : employeePermissionsLoading;
//     const isUpdating = activeTab === 'positions' ? isUpdatingPosition : isUpdatingEmployee;

//     const totalPermissions = allPermissions?.length || 0;
//     const totalModules = Object.keys(permissionsByModule || {}).length;
//     const changesExist = hasChanges();
//     const addedPermissions = getAddedPermissions();
//     const removedPermissions = getRemovedPermissions();

//     const employeeCount = allEmployees?.length || 0;
//     const positionCount = allPositions?.length || 0;

//     return (
//         <div className="w-full min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
//             {toasts.map(toast => (
//                 <Toast key={toast.id} message={toast.text} type={toast.type} onClose={() => removeToast(toast.id)} />
//             ))}

//             {/* Confirmation Modal (unchanged) */}
//             {showConfirmModal && (
//                 <div 
//                     className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in"
//                     onClick={handleCancelSave}
//                 >
//                     <div 
//                         className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] flex flex-col shadow-2xl animate-scale-up overflow-hidden"
//                         onClick={(e) => e.stopPropagation()}
//                     >
//                         <div className="relative bg-gradient-to-r from-[#044f76] to-[#066699] px-6 py-4 flex-shrink-0">
//                             <button
//                                 onClick={handleCancelSave}
//                                 className="absolute right-4 top-4 p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors"
//                             >
//                                 <X className="w-5 h-5" />
//                             </button>
//                             <div className="flex items-center gap-4">
//                                 <div className="w-12 h-12 rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center">
//                                     <AlertTriangle className="w-6 h-6 text-white" />
//                                 </div>
//                                 <div>
//                                     <h3 className="text-xl font-bold text-white">Confirm Permission Changes</h3>
//                                     <p className="text-white/80 text-sm mt-0.5">
//                                         {activeTab === 'positions' ? selectedPosition?.name : selectedEmployee?.staffName}
//                                     </p>
//                                 </div>
//                             </div>
//                         </div>

//                         <div className="flex-1 overflow-y-auto px-6 py-5 min-h-0">
//                             {/* Modal content same as original – omitted for brevity */}
//                             <div className="grid grid-cols-3 gap-3 mb-5">
//                                 <div className="bg-gray-50 rounded-xl p-3 border border-gray-200">
//                                     <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">Current</p>
//                                     <p className="text-2xl font-bold text-gray-700">{originalPermissions.length}</p>
//                                     <p className="text-xs text-gray-400">permissions</p>
//                                 </div>
//                                 <div className="bg-gradient-to-br from-[#044f76]/5 to-[#066699]/5 rounded-xl p-3 border border-[#044f76]/20">
//                                     <p className="text-xs font-medium text-[#044f76] uppercase tracking-wider">New</p>
//                                     <p className="text-2xl font-bold text-[#044f76]">{selectedPermissions.length}</p>
//                                     <p className="text-xs text-[#044f76]/60">permissions</p>
//                                 </div>
//                                 <div className={`rounded-xl p-3 border ${
//                                     selectedPermissions.length > originalPermissions.length 
//                                         ? 'bg-green-50 border-green-200' 
//                                         : selectedPermissions.length < originalPermissions.length 
//                                             ? 'bg-red-50 border-red-200' 
//                                             : 'bg-gray-50 border-gray-200'
//                                 }`}>
//                                     <p className="text-xs font-medium uppercase tracking-wider text-gray-500">Change</p>
//                                     <p className={`text-2xl font-bold ${
//                                         selectedPermissions.length > originalPermissions.length 
//                                             ? 'text-green-600' 
//                                             : selectedPermissions.length < originalPermissions.length 
//                                                 ? 'text-red-600' 
//                                                 : 'text-gray-500'
//                                     }`}>
//                                         {selectedPermissions.length > originalPermissions.length ? `+${selectedPermissions.length - originalPermissions.length}` : 
//                                          selectedPermissions.length < originalPermissions.length ? `${selectedPermissions.length - originalPermissions.length}` : 
//                                          '0'}
//                                     </p>
//                                     <p className="text-xs text-gray-400">net change</p>
//                                 </div>
//                             </div>

//                             {addedPermissions.length > 0 && (
//                                 <div className="mb-4">
//                                     {/* ... unchanged ... */}
//                                 </div>
//                             )}

//                             {removedPermissions.length > 0 && (
//                                 <div className="mb-4">
//                                     {/* ... unchanged ... */}
//                                 </div>
//                             )}

//                             {addedPermissions.length === 0 && removedPermissions.length === 0 && (
//                                 <div className="text-center py-6">
//                                     <div className="w-14 h-14 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-3">
//                                         <Info className="w-7 h-7 text-gray-400" />
//                                     </div>
//                                     <p className="text-gray-500 font-medium">No permission changes detected</p>
//                                     <p className="text-sm text-gray-400 mt-1">The permission set remains unchanged</p>
//                                 </div>
//                             )}

//                             <div className="mt-4 pt-4 border-t border-gray-200 flex items-start gap-3">
//                                 <div className="w-7 h-7 rounded-lg bg-blue-50 flex items-center justify-center shrink-0">
//                                     <Shield className="w-3.5 h-3.5 text-blue-600" />
//                                 </div>
//                                 <p className="text-xs text-gray-500 leading-relaxed">
//                                     This action will be recorded in the audit log and cannot be undone automatically.
//                                     Please review all changes carefully before confirming.
//                                 </p>
//                             </div>
//                         </div>

//                         <div className="px-6 py-4 border-t border-gray-200 bg-gray-50/80 backdrop-blur-sm flex gap-3 flex-shrink-0">
//                             <button
//                                 onClick={handleCancelSave}
//                                 className="flex-1 px-4 py-2.5 border border-gray-300 rounded-xl text-gray-700 font-medium hover:bg-gray-100 transition-all duration-200 hover:shadow-sm"
//                             >
//                                 Cancel
//                             </button>
//                             <button
//                                 onClick={handleConfirmSave}
//                                 className="flex-1 px-4 py-2.5 rounded-xl text-white font-medium transition-all duration-200 hover:shadow-lg hover:scale-[1.02] active:scale-[0.98]"
//                                 style={{ background: 'linear-gradient(135deg, #044f76 0%, #066699 100%)' }}
//                             >
//                                 Confirm & Save Changes
//                             </button>
//                         </div>
//                     </div>
//                 </div>
//             )}

//             {/* Content */}
//             <div className="p-4 lg:p-6">
//                 {/* Header */}
//                 <div className="mb-6">
//                     <div className="flex items-center gap-4 mb-2">
//                         <div className="p-2.5 rounded-xl shadow-md bg-gradient-to-br from-[#044f76] to-[#066699]">
//                             <Shield className="w-6 h-6 text-white" />
//                         </div>
//                         <div>
//                             <h1 className="text-2xl lg:text-3xl font-bold bg-gradient-to-r from-[#044f76] to-[#066699] bg-clip-text text-transparent">
//                                 Access Control
//                             </h1>
//                             <p className="text-sm text-gray-500">Manage permissions for positions or individual employees</p>
//                         </div>
//                     </div>
//                 </div>

//                 {/* Tabs */}
//                 <div className="flex gap-1 mb-5 bg-white/60 backdrop-blur-sm rounded-xl p-1 shadow-sm border border-gray-200 max-w-md">
//                     <button
//                         onClick={() => {
//                             setActiveTab('positions');
//                             setSelectedPositionId(null);
//                             setSelectedEmployeeId(null);
//                             setSelectedPermissions([]);
//                             setOriginalPermissions([]);
//                             setPositionSearchTerm("");
//                         }}
//                         className={`flex-1 px-5 py-2.5 font-medium transition-all duration-200 flex items-center justify-center gap-2 rounded-lg text-sm
//                             ${activeTab === 'positions'
//                                 ? 'bg-white text-[#044f76] shadow-sm'
//                                 : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100/50'
//                             }`}
//                     >
//                         <Briefcase className="w-4 h-4" /> 
//                         Positions
//                         <span className={`text-xs px-1.5 py-0.5 rounded-full ${
//                             activeTab === 'positions' ? 'bg-[#044f76]/10 text-[#044f76]' : 'bg-gray-200 text-gray-600'
//                         }`}>
//                             {positionCount}
//                         </span>
//                     </button>
//                     <button
//                         onClick={() => {
//                             setActiveTab('employees');
//                             setSelectedPositionId(null);
//                             setSelectedEmployeeId(null);
//                             setSelectedPermissions([]);
//                             setOriginalPermissions([]);
//                             setEmployeeSearchTerm("");
//                             setEmployeeStatusFilter('all'); // reset status filter when switching tabs
//                         }}
//                         className={`flex-1 px-5 py-2.5 font-medium transition-all duration-200 flex items-center justify-center gap-2 rounded-lg text-sm
//                             ${activeTab === 'employees'
//                                 ? 'bg-white text-[#044f76] shadow-sm'
//                                 : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100/50'
//                             }`}
//                     >
//                         <Users className="w-4 h-4" /> 
//                         Employees
//                         <span className={`text-xs px-1.5 py-0.5 rounded-full ${
//                             activeTab === 'employees' ? 'bg-[#044f76]/10 text-[#044f76]' : 'bg-gray-200 text-gray-600'
//                         }`}>
//                             {employeeCount}
//                         </span>
//                     </button>
//                 </div>

//                 <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
//                     {/* Left Panel */}
//                     <div className="bg-white rounded-xl shadow-md border border-gray-200 overflow-hidden flex flex-col h-[calc(100vh-240px)] lg:h-[calc(100vh-220px)]">
//                         <div className="p-4 border-b border-gray-200 bg-gradient-to-r from-[#044f76] to-[#066699] flex-shrink-0">
//                             <h2 className="font-semibold text-white text-base">
//                                 {activeTab === 'positions' ? 'All Positions' : 'All Employees'}
//                             </h2>
//                             <p className="text-white/70 text-xs">
//                                 {activeTab === 'positions' 
//                                     ? `${filteredPositions.length} positions found` 
//                                     : `${filteredEmployees.length} employees found (${allEmployees?.length || 0} total)`
//                                 }
//                             </p>
//                         </div>
                        
//                         {/* Status filter (Employees only) */}
//                         {activeTab === 'employees' && (
//                             <div className="p-3 border-b border-gray-200 bg-gray-50/80 flex-shrink-0">
//                                 <div className="flex items-center gap-2">
//                                     <Filter className="w-4 h-4 text-gray-500" />
//                                     <span className="text-xs font-medium text-gray-600">Status:</span>
//                                     <div className="flex gap-1 bg-white rounded-lg p-0.5 border border-gray-200">
//                                         <button
//                                             onClick={() => setEmployeeStatusFilter('all')}
//                                             className={`px-3 py-1 text-xs rounded-md transition-all ${
//                                                 employeeStatusFilter === 'all'
//                                                     ? 'bg-[#044f76] text-white shadow-sm'
//                                                     : 'text-gray-600 hover:bg-gray-100'
//                                             }`}
//                                         >
//                                             All
//                                         </button>
//                                         <button
//                                             onClick={() => setEmployeeStatusFilter('active')}
//                                             className={`px-3 py-1 text-xs rounded-md transition-all ${
//                                                 employeeStatusFilter === 'active'
//                                                     ? 'bg-[#044f76] text-white shadow-sm'
//                                                     : 'text-gray-600 hover:bg-gray-100'
//                                             }`}
//                                         >
//                                             Active
//                                         </button>
//                                         <button
//                                             onClick={() => setEmployeeStatusFilter('inactive')}
//                                             className={`px-3 py-1 text-xs rounded-md transition-all ${
//                                                 employeeStatusFilter === 'inactive'
//                                                     ? 'bg-[#044f76] text-white shadow-sm'
//                                                     : 'text-gray-600 hover:bg-gray-100'
//                                             }`}
//                                         >
//                                             Inactive
//                                         </button>
//                                     </div>
//                                 </div>
//                             </div>
//                         )}
                        
//                         {/* Search Bar */}
//                         <div className="p-3 border-b border-gray-200 bg-gray-50/80 flex-shrink-0">
//                             <div className="relative">
//                                 <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
//                                 <input
//                                     type="text"
//                                     placeholder={activeTab === 'positions' 
//                                         ? "Search by name or level..." 
//                                         : "Search by name, ID or position..."
//                                     }
//                                     className="w-full pl-9 pr-8 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#044f76]/20 focus:border-[#044f76] bg-white transition-all"
//                                     value={activeTab === 'positions' ? positionSearchTerm : employeeSearchTerm}
//                                     onChange={(e) => activeTab === 'positions' 
//                                         ? setPositionSearchTerm(e.target.value)
//                                         : setEmployeeSearchTerm(e.target.value)
//                                     }
//                                 />
//                                 {((activeTab === 'positions' && positionSearchTerm) || 
//                                   (activeTab === 'employees' && employeeSearchTerm)) && (
//                                     <button
//                                         onClick={() => activeTab === 'positions' 
//                                             ? setPositionSearchTerm("")
//                                             : setEmployeeSearchTerm("")
//                                         }
//                                         className="absolute right-2 top-1/2 -translate-y-1/2 p-1 hover:bg-gray-200 rounded-full transition-colors"
//                                     >
//                                         <X className="w-3.5 h-3.5 text-gray-400" />
//                                     </button>
//                                 )}
//                             </div>
//                         </div>

//                         {/* List Container with Scroll */}
//                         <div className="flex-1 overflow-y-auto min-h-0">
//                             {activeTab === 'positions' ? (
//                                 positionsLoading ? (
//                                     <div className="p-8 text-center">
//                                         <RefreshCw className="w-8 h-8 mx-auto mb-3 text-gray-400 animate-spin" />
//                                         <p className="text-sm text-gray-500">Loading positions...</p>
//                                     </div>
//                                 ) : displayedPositions.length > 0 ? (
//                                     <>
//                                         <div className="divide-y divide-gray-100">
//                                             {displayedPositions.map((position) => (
//                                                 <button
//                                                     key={position.id}
//                                                     onClick={() => setSelectedPositionId(position.id)}
//                                                     className={`w-full text-left px-4 py-3 transition-all duration-200 relative
//                                                         ${selectedPositionId === position.id
//                                                             ? 'bg-gradient-to-r from-[#044f76]/5 to-[#066699]/5 border-l-3 border-l-[#044f76]'
//                                                             : 'hover:bg-gray-50'
//                                                         }`}
//                                                 >
//                                                     <div className="flex items-center justify-between">
//                                                         <div className="flex-1 min-w-0">
//                                                             <p className={`font-medium truncate ${
//                                                                 selectedPositionId === position.id ? 'text-[#044f76]' : 'text-gray-800'
//                                                             }`}>
//                                                                 {position.name}
//                                                             </p>
//                                                             <p className="text-xs text-gray-500 mt-0.5">
//                                                                 {position.levelCode || 'No level'}
//                                                             </p>
//                                                         </div>
//                                                         {selectedPositionId === position.id && (
//                                                             <div className="w-2 h-2 rounded-full bg-[#044f76] shadow-sm shadow-[#044f76]/30 ml-2" />
//                                                         )}
//                                                     </div>
//                                                 </button>
//                                             ))}
//                                         </div>
                                        
//                                         {/* Show More Button */}
//                                         {hasMorePositions && (
//                                             <div className="p-4 flex justify-center">
//                                                 <button
//                                                     onClick={() => setPositionDisplayCount(prev => prev + 10)}
//                                                     className="px-4 py-2 text-sm font-medium text-[#044f76] bg-[#044f76]/5 hover:bg-[#044f76]/10 rounded-lg transition-colors flex items-center gap-2"
//                                                 >
//                                                     Show More ({filteredPositions.length - positionDisplayCount} remaining)
//                                                     <ChevronDown className="w-4 h-4" />
//                                                 </button>
//                                             </div>
//                                         )}
//                                     </>
//                                 ) : (
//                                     <div className="p-8 text-center">
//                                         <Briefcase className="w-10 h-10 mx-auto mb-2 text-gray-300" />
//                                         <p className="text-sm text-gray-500">No positions found</p>
//                                     </div>
//                                 )
//                             ) : (
//                                 employeesLoading ? (
//                                     <div className="p-8 text-center">
//                                         <RefreshCw className="w-8 h-8 mx-auto mb-3 text-gray-400 animate-spin" />
//                                         <p className="text-sm text-gray-500">Loading employees...</p>
//                                     </div>
//                                 ) : filteredEmployees.length > 0 ? (
//                                     <div className="divide-y divide-gray-100">
//                                         {filteredEmployees.map((employee) => (
//                                             <button
//                                                 key={employee.id}
//                                                 onClick={() => setSelectedEmployeeId(employee.id)}
//                                                 className={`w-full text-left px-4 py-3 transition-all duration-200 relative
//                                                     ${selectedEmployeeId === employee.id
//                                                         ? 'bg-gradient-to-r from-[#044f76]/5 to-[#066699]/5 border-l-3 border-l-[#044f76]'
//                                                         : 'hover:bg-gray-50'
//                                                     }`}
//                                             >
//                                                 <div className="flex items-center justify-between">
//                                                     <div className="flex-1 min-w-0">
//                                                         <div className="flex items-center gap-2">
//                                                             {/* Status indicator */}
//                                                             <div className={`w-2 h-2 rounded-full ${employee.isActive ? 'bg-green-500' : 'bg-gray-400'}`} />
//                                                             <p className={`font-medium truncate ${
//                                                                 selectedEmployeeId === employee.id ? 'text-[#044f76]' : 'text-gray-800'
//                                                             }`}>
//                                                                 {employee.staffName}
//                                                             </p>
//                                                         </div>
//                                                         <p className="text-xs text-gray-500 mt-0.5 truncate">
//                                                             {employee.staffNo} • {employee.position?.name || 'No position'}
//                                                         </p>
//                                                     </div>
//                                                     {selectedEmployeeId === employee.id && (
//                                                         <div className="w-2 h-2 rounded-full bg-[#044f76] shadow-sm shadow-[#044f76]/30 ml-2 shrink-0" />
//                                                     )}
//                                                 </div>
//                                             </button>
//                                         ))}
//                                     </div>
//                                 ) : (
//                                     <div className="p-8 text-center">
//                                         <Users className="w-10 h-10 mx-auto mb-2 text-gray-300" />
//                                         <p className="text-sm text-gray-500">No employees match the current filters</p>
//                                         <button
//                                             onClick={() => {
//                                                 setEmployeeSearchTerm("");
//                                                 setEmployeeStatusFilter('all');
//                                             }}
//                                             className="mt-3 text-xs text-[#044f76] hover:underline"
//                                         >
//                                             Clear all filters
//                                         </button>
//                                     </div>
//                                 )
//                             )}
//                         </div>
//                     </div>

//                     {/* Right Panel - Permissions Editor */}
//                     <div className="lg:col-span-2">
//                         {/* Same as original – unchanged */}
//                         {!selectedPositionId && !selectedEmployeeId ? (
//                             <div className="bg-white rounded-xl shadow-md border border-gray-200 p-12 text-center">
//                                 <div className="w-20 h-20 rounded-full bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center mx-auto mb-4">
//                                     <Shield className="w-10 h-10 text-gray-400" />
//                                 </div>
//                                 <h3 className="text-lg font-semibold text-gray-700 mb-1">No Selection Made</h3>
//                                 <p className="text-sm text-gray-500 max-w-sm mx-auto">
//                                     Select a {activeTab === 'positions' ? 'position' : 'employee'} from the left panel to manage their permissions
//                                 </p>
//                             </div>
//                         ) : (
//                             <>
//                                 {/* Info Bar */}
//                                 <div className="bg-white rounded-xl shadow-md border border-gray-200 p-4 mb-4">
//                                     <div className="flex items-center justify-between flex-wrap gap-3">
//                                         <div className="flex items-center gap-3">
//                                             <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-[#044f76]/10 to-[#066699]/10 flex items-center justify-center">
//                                                 {activeTab === 'positions' ? 
//                                                     <Briefcase className="w-5 h-5 text-[#044f76]" /> : 
//                                                     <Users className="w-5 h-5 text-[#044f76]" />
//                                                 }
//                                             </div>
//                                             <div>
//                                                 <h2 className="text-lg font-bold text-gray-800">
//                                                     {activeTab === 'positions' ? selectedPosition?.name : selectedEmployee?.staffName}
//                                                 </h2>
//                                                 <p className="text-xs text-gray-500">
//                                                     {activeTab === 'positions' ? 
//                                                         `Level: ${selectedPosition?.levelCode || 'N/A'}` : 
//                                                         `Staff No: ${selectedEmployee?.staffNo} • ${selectedEmployee?.position?.name || 'No position'}`
//                                                     }
//                                                 </p>
//                                             </div>
//                                         </div>
//                                         <div className="flex items-center gap-3">
//                                             <div className="text-right">
//                                                 <p className="text-xs text-gray-500 uppercase tracking-wider">Selected</p>
//                                                 <p className="text-xl font-bold text-[#044f76]">
//                                                     {selectedPermissions.length} <span className="text-sm font-normal text-gray-400">/ {totalPermissions}</span>
//                                                 </p>
//                                                 {changesExist && (
//                                                     <div className="flex items-center gap-1 mt-0.5 justify-end">
//                                                         <div className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
//                                                         <p className="text-xs text-amber-600 font-medium">Unsaved</p>
//                                                     </div>
//                                                 )}
//                                             </div>
//                                             <button
//                                                 onClick={handleSaveClick}
//                                                 disabled={isUpdating || isSaving || !changesExist}
//                                                 className={`px-4 py-2 rounded-lg text-white font-medium transition-all duration-200 flex items-center gap-2 shadow-md hover:shadow-lg text-sm
//                                                     ${!changesExist ? 'bg-gray-400 cursor-not-allowed shadow-none' : ''}`}
//                                                 style={changesExist ? { background: 'linear-gradient(135deg, #044f76 0%, #066699 100%)' } : {}}
//                                             >
//                                                 {(isUpdating || isSaving) ? (
//                                                     <>
//                                                         <RefreshCw className="w-3.5 h-3.5 animate-spin" />
//                                                         Saving
//                                                     </>
//                                                 ) : (
//                                                     <>
//                                                         <Save className="w-3.5 h-3.5" />
//                                                         Save
//                                                     </>
//                                                 )}
//                                             </button>
//                                         </div>
//                                     </div>
//                                 </div>

//                                 {/* Permission Search */}
//                                 <div className="bg-white rounded-xl shadow-md border border-gray-200 mb-4 p-3">
//                                     <div className="relative">
//                                         <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
//                                         <input
//                                             type="text"
//                                             placeholder="Search permissions by name, module, or description..."
//                                             className="w-full pl-10 pr-8 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#044f76]/20 focus:border-[#044f76] bg-white transition-all"
//                                             value={permissionSearchTerm}
//                                             onChange={(e) => setPermissionSearchTerm(e.target.value)}
//                                         />
//                                         {permissionSearchTerm && (
//                                             <button
//                                                 onClick={() => setPermissionSearchTerm("")}
//                                                 className="absolute right-2 top-1/2 -translate-y-1/2 p-1 hover:bg-gray-200 rounded-full transition-colors"
//                                             >
//                                                 <X className="w-3.5 h-3.5 text-gray-400" />
//                                             </button>
//                                         )}
//                                     </div>
//                                 </div>

//                                 {/* Permissions List */}
//                                 <div className="bg-white rounded-xl shadow-md border border-gray-200 overflow-hidden">
//                                     <div className="p-4 border-b border-gray-200 bg-gradient-to-r from-gray-50 to-white">
//                                         <div className="flex items-center justify-between">
//                                             <div className="flex items-center gap-2">
//                                                 <h3 className="font-semibold text-gray-800 text-base">Permissions</h3>
//                                                 <span className="text-xs bg-[#044f76]/10 text-[#044f76] px-2 py-0.5 rounded-full font-medium">
//                                                     {totalModules} modules
//                                                 </span>
//                                             </div>
//                                             <button
//                                                 onClick={selectAllPermissions}
//                                                 className="text-xs font-medium text-[#044f76] hover:text-[#066699] transition-colors"
//                                             >
//                                                 {selectedPermissions.length === totalPermissions ? 'Clear All' : 'Select All'}
//                                             </button>
//                                         </div>
//                                     </div>

//                                     {allPermissionsLoading || isLoading ? (
//                                         <div className="p-12 text-center">
//                                             <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-3">
//                                                 <RefreshCw className="w-6 h-6 text-gray-400 animate-spin" />
//                                             </div>
//                                             <p className="text-sm text-gray-500">Loading permissions...</p>
//                                         </div>
//                                     ) : (
//                                         <div className="h-[calc(100vh-400px)] lg:h-[calc(100vh-360px)] overflow-y-auto p-4">
//                                             {Object.entries(filteredModules() || {}).length === 0 ? (
//                                                 <div className="text-center py-12">
//                                                     <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-3">
//                                                         <Filter className="w-8 h-8 text-gray-400" />
//                                                     </div>
//                                                     <p className="text-sm text-gray-500 font-medium">No permissions found</p>
//                                                     <p className="text-xs text-gray-400 mt-1">Try adjusting your search</p>
//                                                 </div>
//                                             ) : (
//                                                 <div className="space-y-2.5">
//                                                     {Object.entries(filteredModules() || {}).map(([module, permissions]) => {
//                                                         const modulePermissionIds = permissions.map(p => p.id);
//                                                         const moduleSelectedCount = modulePermissionIds.filter(id => selectedPermissions.includes(id)).length;
//                                                         const allSelected = modulePermissionIds.length === moduleSelectedCount;
//                                                         const someSelected = moduleSelectedCount > 0 && moduleSelectedCount < modulePermissionIds.length;
//                                                         const isExpanded = expandedModules.has(module);

//                                                         return (
//                                                             <div key={module} className="border border-gray-200 rounded-lg overflow-hidden transition-all duration-200 hover:shadow-sm">
//                                                                 <div 
//                                                                     className="w-full flex items-center justify-between p-3 bg-gradient-to-r from-gray-50 to-white cursor-pointer hover:from-gray-100 hover:to-gray-50 transition-all duration-200"
//                                                                     onClick={() => toggleModule(module)}
//                                                                 >
//                                                                     <div className="flex items-center gap-2.5">
//                                                                         <div className={`transition-transform duration-200 ${isExpanded ? 'rotate-90' : ''}`}>
//                                                                             <ChevronRight className="w-4 h-4 text-gray-500" />
//                                                                         </div>
//                                                                         <span className="font-medium text-gray-800 text-sm">{module}</span>
//                                                                         <span className={`text-xs px-1.5 py-0.5 rounded-full font-medium ${
//                                                                             moduleSelectedCount === permissions.length 
//                                                                                 ? 'bg-green-100 text-green-700'
//                                                                                 : moduleSelectedCount > 0
//                                                                                 ? 'bg-blue-100 text-blue-700'
//                                                                                 : 'bg-gray-200 text-gray-600'
//                                                                         }`}>
//                                                                             {moduleSelectedCount}/{permissions.length}
//                                                                         </span>
//                                                                     </div>
//                                                                     <button
//                                                                         onClick={(e) => { 
//                                                                             e.stopPropagation(); 
//                                                                             selectAllInModule(module);
//                                                                         }}
//                                                                         className={`text-xs px-2.5 py-1 rounded-md font-medium transition-all duration-200
//                                                                             ${allSelected
//                                                                                 ? 'bg-green-100 text-green-700 hover:bg-green-200'
//                                                                                 : someSelected
//                                                                                 ? 'bg-blue-100 text-blue-700 hover:bg-blue-200'
//                                                                                 : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
//                                                                             }`}
//                                                                     >
//                                                                         {allSelected ? 'Deselect' : 'Select'}
//                                                                     </button>
//                                                                 </div>
//                                                                 {isExpanded && (
//                                                                     <div className="divide-y divide-gray-100 bg-white">
//                                                                         {permissions.map(permission => (
//                                                                             <label
//                                                                                 key={permission.id}
//                                                                                 className="flex items-start gap-3 p-3 hover:bg-gray-50/80 cursor-pointer transition-all duration-200 group"
//                                                                             >
//                                                                                 <div className="relative">
//                                                                                     <input
//                                                                                         type="checkbox"
//                                                                                         checked={selectedPermissions.includes(permission.id)}
//                                                                                         onChange={() => togglePermission(permission.id)}
//                                                                                         className="sr-only peer"
//                                                                                     />
//                                                                                     <div className="w-4 h-4 border-2 rounded flex items-center justify-center transition-all duration-200
//                                                                                         peer-checked:bg-[#044f76] peer-checked:border-[#044f76]
//                                                                                         border-gray-300 group-hover:border-[#044f76]/50"
//                                                                                     >
//                                                                                         {selectedPermissions.includes(permission.id) && (
//                                                                                             <Check className="w-3 h-3 text-white" />
//                                                                                         )}
//                                                                                     </div>
//                                                                                 </div>
//                                                                                 <div className="flex-1 min-w-0">
//                                                                                     <div className="flex items-center gap-2 mb-1 flex-wrap">
//                                                                                         <span className="font-medium text-gray-800 text-sm group-hover:text-[#044f76] transition-colors">
//                                                                                             {permission.action}
//                                                                                         </span>
//                                                                                         <span className="text-xs px-2 py-0.5 bg-gradient-to-r from-blue-50 to-indigo-50 text-blue-700 rounded-full font-medium border border-blue-200">
//                                                                                             {permission.dataScope}
//                                                                                         </span>
//                                                                                     </div>
//                                                                                     {permission.description && (
//                                                                                         <p className="text-xs text-gray-500 leading-relaxed">
//                                                                                             {permission.description}
//                                                                                         </p>
//                                                                                     )}
//                                                                                 </div>
//                                                                             </label>
//                                                                         ))}
//                                                                     </div>
//                                                                 )}
//                                                             </div>
//                                                         );
//                                                     })}
//                                                 </div>
//                                             )}
//                                         </div>
//                                     )}
//                                 </div>
//                             </>
//                         )}
//                     </div>
//                 </div>
//             </div>

//             <style>{`
//                 @keyframes fade-in {
//                     from { opacity: 0; }
//                     to { opacity: 1; }
//                 }
                
//                 @keyframes scale-up {
//                     from { 
//                         opacity: 0;
//                         transform: scale(0.95) translateY(10px);
//                     }
//                     to { 
//                         opacity: 1;
//                         transform: scale(1) translateY(0);
//                     }
//                 }
                
//                 .animate-fade-in {
//                     animation: fade-in 0.2s ease-out;
//                 }
                
//                 .animate-scale-up {
//                     animation: scale-up 0.3s cubic-bezier(0.16, 1, 0.3, 1);
//                 }
//             `}</style>
//         </div>
//     );
// };

// export default AccessControl;


import { useState, useEffect, useMemo } from "react";
import {
    useGetAllPositionsQuery,
    useGetPositionPermissionsQuery,
    useUpdatePositionPermissionsMutation,
    useGetAllPermissionsQuery,
    useGetAllEmployeesQuery,
    useGetEmployeePermissionsQuery,
    useUpdateEmployeePermissionsMutation,
    type Permission,
} from "../services/accessControlApi";
import Toast from "../components/Toast";
import { 
    Shield, Save, RefreshCw, Check, ChevronDown, ChevronRight, 
    Search, Users, Briefcase, Filter, AlertTriangle, Plus, Minus, 
    X, Info 
} from "lucide-react";

interface ToastMessage {
    id: number;
    type: 'success' | 'error' | 'info';
    text: string;
}

type TabType = 'positions' | 'employees';
type EmployeeStatusFilter = 'all' | 'active' | 'inactive';

const AccessControl = () => {
    const [activeTab, setActiveTab] = useState<TabType>('positions');
    const [selectedPositionId, setSelectedPositionId] = useState<number | null>(null);
    const [selectedEmployeeId, setSelectedEmployeeId] = useState<number | null>(null);
    const [selectedPermissions, setSelectedPermissions] = useState<number[]>([]);
    const [originalPermissions, setOriginalPermissions] = useState<number[]>([]);
    const [positionSearchTerm, setPositionSearchTerm] = useState("");
    const [employeeSearchTerm, setEmployeeSearchTerm] = useState("");
    const [permissionSearchTerm, setPermissionSearchTerm] = useState("");
    const [expandedModules, setExpandedModules] = useState<Set<string>>(new Set());
    const [toasts, setToasts] = useState<ToastMessage[]>([]);
    const [isSaving, setIsSaving] = useState(false);
    const [showConfirmModal, setShowConfirmModal] = useState(false);
    // NEW: employee status filter
    const [employeeStatusFilter, setEmployeeStatusFilter] = useState<EmployeeStatusFilter>('all');

    // UI Pagination for Positions (Show More)
    const [positionDisplayCount, setPositionDisplayCount] = useState(10);

    let toastIdRef = 0;

    // Queries
    const { data: allPositions, isLoading: positionsLoading } = useGetAllPositionsQuery();
    const { data: allEmployees, isLoading: employeesLoading } = useGetAllEmployeesQuery();

    const { data: positionPermissions, refetch: refetchPositionPermissions, isLoading: positionPermissionsLoading } = 
        useGetPositionPermissionsQuery(selectedPositionId!, { skip: !selectedPositionId || activeTab !== 'positions' });
    
    const { data: employeePermissionsData, refetch: refetchEmployeePermissions, isLoading: employeePermissionsLoading } = 
        useGetEmployeePermissionsQuery(selectedEmployeeId!, { skip: !selectedEmployeeId || activeTab !== 'employees' });
    
    const { data: allPermissions, isLoading: allPermissionsLoading } = useGetAllPermissionsQuery();
    
    const [updatePositionPermissions, { isLoading: isUpdatingPosition }] = useUpdatePositionPermissionsMutation();
    const [updateEmployeePermissions, { isLoading: isUpdatingEmployee }] = useUpdateEmployeePermissionsMutation();

    const addToast = (type: 'success' | 'error' | 'info', text: string) => {
        const id = toastIdRef++;
        setToasts(prev => [...prev, { id, type, text }]);
        setTimeout(() => removeToast(id), 3000);
    };

    const removeToast = (id: number) => {
        setToasts(prev => prev.filter(toast => toast.id !== id));
    };

    useEffect(() => {
        if (activeTab === 'positions' && positionPermissions?.permissions) {
            const grantedIds = positionPermissions.permissions
                .filter(p => p.isGranted)
                .map(p => p.permissionId);
            setSelectedPermissions(grantedIds);
            setOriginalPermissions(grantedIds);
        }
    }, [positionPermissions, activeTab]);

    useEffect(() => {
        if (activeTab === 'employees' && employeePermissionsData?.permissions) {
            const grantedIds = employeePermissionsData.permissions
                .filter(p => p.isGranted === true)
                .map(p => p.permissionId);
            setSelectedPermissions(grantedIds);
            setOriginalPermissions(grantedIds);
        }
    }, [employeePermissionsData, activeTab]);

    // Reset position display count when search changes
    useEffect(() => {
        setPositionDisplayCount(10);
    }, [positionSearchTerm]);

    const getPermissionDetails = (permissionId: number) => {
        return allPermissions?.find(p => p.id === permissionId);
    };

    const getAddedPermissions = () => {
        return selectedPermissions.filter(id => !originalPermissions.includes(id));
    };

    const getRemovedPermissions = () => {
        return originalPermissions.filter(id => !selectedPermissions.includes(id));
    };

    const permissionsByModule = allPermissions?.reduce((acc, permission) => {
        if (!acc[permission.module]) {
            acc[permission.module] = [];
        }
        acc[permission.module].push(permission);
        return acc;
    }, {} as Record<string, Permission[]>);

    const filteredModules = () => {
        if (!permissionSearchTerm) return permissionsByModule;
        
        const filtered: Record<string, Permission[]> = {};
        Object.entries(permissionsByModule || {}).forEach(([module, perms]) => {
            const filteredPerms = perms.filter(p =>
                p.action.toLowerCase().includes(permissionSearchTerm.toLowerCase()) ||
                p.description?.toLowerCase().includes(permissionSearchTerm.toLowerCase()) ||
                module.toLowerCase().includes(permissionSearchTerm.toLowerCase())
            );
            if (filteredPerms.length > 0) {
                filtered[module] = filteredPerms;
            }
        });
        return filtered;
    };

    const toggleModule = (module: string) => {
        const newExpanded = new Set(expandedModules);
        if (newExpanded.has(module)) {
            newExpanded.delete(module);
        } else {
            newExpanded.add(module);
        }
        setExpandedModules(newExpanded);
    };

    const togglePermission = (permissionId: number) => {
        setSelectedPermissions(prev =>
            prev.includes(permissionId)
                ? prev.filter(id => id !== permissionId)
                : [...prev, permissionId]
        );
    };

    const selectAllInModule = (module: string) => {
        const modulePermissions = permissionsByModule?.[module] || [];
        const modulePermissionIds = modulePermissions.map(p => p.id);
        const allSelected = modulePermissionIds.every(id => selectedPermissions.includes(id));
        
        if (allSelected) {
            setSelectedPermissions(prev => prev.filter(id => !modulePermissionIds.includes(id)));
        } else {
            setSelectedPermissions(prev => [...new Set([...prev, ...modulePermissionIds])]);
        }
    };

    const selectAllPermissions = () => {
        if (selectedPermissions.length === totalPermissions) {
            setSelectedPermissions([]);
        } else {
            setSelectedPermissions(allPermissions?.map(p => p.id) || []);
        }
    };

    const hasChanges = () => {
        if (selectedPermissions.length !== originalPermissions.length) return true;
        const sortedSelected = [...selectedPermissions].sort();
        const sortedOriginal = [...originalPermissions].sort();
        return sortedSelected.some((id, index) => id !== sortedOriginal[index]);
    };

    const handleSaveClick = () => {
        if (!hasChanges()) {
            addToast('info', 'No changes to save');
            return;
        }
        setShowConfirmModal(true);
    };

    const handleConfirmSave = async () => {
        setShowConfirmModal(false);
        setIsSaving(true);
        
        if (activeTab === 'positions' && selectedPositionId) {
            try {
                await updatePositionPermissions({
                    positionId: selectedPositionId,
                    permissionIds: selectedPermissions,
                }).unwrap();
                addToast('success', 'Position permissions updated successfully!');
                setOriginalPermissions([...selectedPermissions]);
                refetchPositionPermissions();
            } catch (error: any) {
                addToast('error', error?.data?.message || 'Failed to update position permissions');
            }
        } else if (activeTab === 'employees' && selectedEmployeeId) {
            try {
                await updateEmployeePermissions({
                    employeeId: selectedEmployeeId,
                    grantedPermissionIds: selectedPermissions,
                    deniedPermissionIds: [],
                }).unwrap();
                addToast('success', 'Employee permissions updated successfully!');
                setOriginalPermissions([...selectedPermissions]);
                refetchEmployeePermissions();
            } catch (error: any) {
                addToast('error', error?.data?.message || 'Failed to update employee permissions');
            }
        }
        setIsSaving(false);
    };

    const handleCancelSave = () => {
        setShowConfirmModal(false);
    };

    // Filter and sort positions client-side
    const filteredPositions = useMemo(() => {
        if (!allPositions) return [];
        const filtered = positionSearchTerm 
            ? allPositions.filter(p => 
                p.name.toLowerCase().includes(positionSearchTerm.toLowerCase()) || 
                (p.levelCode && p.levelCode.toLowerCase().includes(positionSearchTerm.toLowerCase()))
              )
            : allPositions;
        // Sort by name
        return [...filtered].sort((a, b) => a.name.localeCompare(b.name));
    }, [allPositions, positionSearchTerm]);

    // Filter and sort employees client-side (with status filter)
    const filteredEmployees = useMemo(() => {
        if (!allEmployees) return [];
        let filtered = allEmployees;
        
        // Apply search filter
        if (employeeSearchTerm) {
            filtered = filtered.filter(e => 
                e.staffName?.toLowerCase().includes(employeeSearchTerm.toLowerCase()) ||
                e.staffNo?.toLowerCase().includes(employeeSearchTerm.toLowerCase()) ||
                e.position?.name?.toLowerCase().includes(employeeSearchTerm.toLowerCase())
            );
        }
        
        // Apply status filter
        if (employeeStatusFilter !== 'all') {
            const isActive = employeeStatusFilter === 'active';
            filtered = filtered.filter(e => e.isActive === isActive);
        }
        
        // Sort by staffName
        return [...filtered].sort((a, b) => (a.staffName || '').localeCompare(b.staffName || ''));
    }, [allEmployees, employeeSearchTerm, employeeStatusFilter]);

    // Get displayed positions (with Show More)
    const displayedPositions = useMemo(() => {
        return filteredPositions.slice(0, positionDisplayCount);
    }, [filteredPositions, positionDisplayCount]);

    const hasMorePositions = filteredPositions.length > positionDisplayCount;

    const selectedPosition = allPositions?.find(p => p.id === selectedPositionId);
    const selectedEmployee = allEmployees?.find(e => e.id === selectedEmployeeId);
    
    const isLoading = activeTab === 'positions' ? positionPermissionsLoading : employeePermissionsLoading;
    const isUpdating = activeTab === 'positions' ? isUpdatingPosition : isUpdatingEmployee;

    const totalPermissions = allPermissions?.length || 0;
    const totalModules = Object.keys(permissionsByModule || {}).length;
    const changesExist = hasChanges();
    const addedPermissions = getAddedPermissions();
    const removedPermissions = getRemovedPermissions();

    const employeeCount = allEmployees?.length || 0;
    const positionCount = allPositions?.length || 0;

    return (
        <div className="w-full min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
            {toasts.map(toast => (
                <Toast key={toast.id} message={toast.text} type={toast.type} onClose={() => removeToast(toast.id)} />
            ))}

            {/* Confirmation Modal - COMPLETELY UNCHANGED from your original */}
            {showConfirmModal && (
                <div 
                    className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in"
                    onClick={handleCancelSave}
                >
                    <div 
                        className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] flex flex-col shadow-2xl animate-scale-up overflow-hidden"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="relative bg-gradient-to-r from-[#044f76] to-[#066699] px-6 py-4 flex-shrink-0">
                            <button
                                onClick={handleCancelSave}
                                className="absolute right-4 top-4 p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors"
                            >
                                <X className="w-5 h-5" />
                            </button>
                            <div className="flex items-center gap-4">
                                <div className="w-12 h-12 rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center">
                                    <AlertTriangle className="w-6 h-6 text-white" />
                                </div>
                                <div>
                                    <h3 className="text-xl font-bold text-white">Confirm Permission Changes</h3>
                                    <p className="text-white/80 text-sm mt-0.5">
                                        {activeTab === 'positions' ? selectedPosition?.name : selectedEmployee?.staffName}
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="flex-1 overflow-y-auto px-6 py-5 min-h-0">
                            <div className="grid grid-cols-3 gap-3 mb-5">
                                <div className="bg-gray-50 rounded-xl p-3 border border-gray-200">
                                    <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">Current</p>
                                    <p className="text-2xl font-bold text-gray-700">{originalPermissions.length}</p>
                                    <p className="text-xs text-gray-400">permissions</p>
                                </div>
                                <div className="bg-gradient-to-br from-[#044f76]/5 to-[#066699]/5 rounded-xl p-3 border border-[#044f76]/20">
                                    <p className="text-xs font-medium text-[#044f76] uppercase tracking-wider">New</p>
                                    <p className="text-2xl font-bold text-[#044f76]">{selectedPermissions.length}</p>
                                    <p className="text-xs text-[#044f76]/60">permissions</p>
                                </div>
                                <div className={`rounded-xl p-3 border ${
                                    selectedPermissions.length > originalPermissions.length 
                                        ? 'bg-green-50 border-green-200' 
                                        : selectedPermissions.length < originalPermissions.length 
                                            ? 'bg-red-50 border-red-200' 
                                            : 'bg-gray-50 border-gray-200'
                                }`}>
                                    <p className="text-xs font-medium uppercase tracking-wider text-gray-500">Change</p>
                                    <p className={`text-2xl font-bold ${
                                        selectedPermissions.length > originalPermissions.length 
                                            ? 'text-green-600' 
                                            : selectedPermissions.length < originalPermissions.length 
                                                ? 'text-red-600' 
                                                : 'text-gray-500'
                                    }`}>
                                        {selectedPermissions.length > originalPermissions.length ? `+${selectedPermissions.length - originalPermissions.length}` : 
                                         selectedPermissions.length < originalPermissions.length ? `${selectedPermissions.length - originalPermissions.length}` : 
                                         '0'}
                                    </p>
                                    <p className="text-xs text-gray-400">net change</p>
                                </div>
                            </div>

                            {addedPermissions.length > 0 && (
                                <div className="mb-4">
                                    <div className="flex items-center gap-2 mb-2">
                                        <div className="w-7 h-7 rounded-lg bg-green-100 flex items-center justify-center">
                                            <Plus className="w-3.5 h-3.5 text-green-600" />
                                        </div>
                                        <div>
                                            <h4 className="font-semibold text-green-700 text-sm">Permissions to Grant</h4>
                                            <p className="text-xs text-green-600/70">{addedPermissions.length} permission{addedPermissions.length > 1 ? 's' : ''}</p>
                                        </div>
                                    </div>
                                    <div className="bg-gradient-to-br from-green-50/50 to-emerald-50/50 rounded-xl p-3 border border-green-200 max-h-52 overflow-y-auto">
                                        <div className="space-y-1.5">
                                            {addedPermissions.map(permId => {
                                                const perm = getPermissionDetails(permId);
                                                return perm ? (
                                                    <div key={permId} className="flex items-center gap-2.5 p-2 bg-white/70 rounded-lg">
                                                        <div className="w-4 h-4 rounded-full bg-green-100 flex items-center justify-center shrink-0">
                                                            <Check className="w-2.5 h-2.5 text-green-600" />
                                                        </div>
                                                        <div className="flex-1 min-w-0 flex items-center justify-between gap-2">
                                                            <p className="text-sm font-medium text-gray-800 truncate">
                                                                <span className="text-gray-500">{perm.module}:</span> {perm.action}
                                                            </p>
                                                            <span className="text-xs px-2 py-0.5 bg-green-100 text-green-700 rounded-full shrink-0">
                                                                {perm.dataScope}
                                                            </span>
                                                        </div>
                                                    </div>
                                                ) : null;
                                            })}
                                        </div>
                                    </div>
                                </div>
                            )}

                            {removedPermissions.length > 0 && (
                                <div className="mb-4">
                                    <div className="flex items-center gap-2 mb-2">
                                        <div className="w-7 h-7 rounded-lg bg-red-100 flex items-center justify-center">
                                            <Minus className="w-3.5 h-3.5 text-red-600" />
                                        </div>
                                        <div>
                                            <h4 className="font-semibold text-red-700 text-sm">Permissions to Revoke</h4>
                                            <p className="text-xs text-red-600/70">{removedPermissions.length} permission{removedPermissions.length > 1 ? 's' : ''}</p>
                                        </div>
                                    </div>
                                    <div className="bg-gradient-to-br from-red-50/50 to-rose-50/50 rounded-xl p-3 border border-red-200 max-h-52 overflow-y-auto">
                                        <div className="space-y-1.5">
                                            {removedPermissions.map(permId => {
                                                const perm = getPermissionDetails(permId);
                                                return perm ? (
                                                    <div key={permId} className="flex items-center gap-2.5 p-2 bg-white/70 rounded-lg">
                                                        <div className="w-4 h-4 rounded-full bg-red-100 flex items-center justify-center shrink-0">
                                                            <X className="w-2.5 h-2.5 text-red-600" />
                                                        </div>
                                                        <div className="flex-1 min-w-0 flex items-center justify-between gap-2">
                                                            <p className="text-sm font-medium text-gray-800 truncate">
                                                                <span className="text-gray-500">{perm.module}:</span> {perm.action}
                                                            </p>
                                                            <span className="text-xs px-2 py-0.5 bg-red-100 text-red-700 rounded-full shrink-0">
                                                                {perm.dataScope}
                                                            </span>
                                                        </div>
                                                    </div>
                                                ) : null;
                                            })}
                                        </div>
                                    </div>
                                </div>
                            )}

                            {addedPermissions.length === 0 && removedPermissions.length === 0 && (
                                <div className="text-center py-6">
                                    <div className="w-14 h-14 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-3">
                                        <Info className="w-7 h-7 text-gray-400" />
                                    </div>
                                    <p className="text-gray-500 font-medium">No permission changes detected</p>
                                    <p className="text-sm text-gray-400 mt-1">The permission set remains unchanged</p>
                                </div>
                            )}

                            <div className="mt-4 pt-4 border-t border-gray-200 flex items-start gap-3">
                                <div className="w-7 h-7 rounded-lg bg-blue-50 flex items-center justify-center shrink-0">
                                    <Shield className="w-3.5 h-3.5 text-blue-600" />
                                </div>
                                <p className="text-xs text-gray-500 leading-relaxed">
                                    This action will be recorded in the audit log and cannot be undone automatically.
                                    Please review all changes carefully before confirming.
                                </p>
                            </div>
                        </div>

                        <div className="px-6 py-4 border-t border-gray-200 bg-gray-50/80 backdrop-blur-sm flex gap-3 flex-shrink-0">
                            <button
                                onClick={handleCancelSave}
                                className="flex-1 px-4 py-2.5 border border-gray-300 rounded-xl text-gray-700 font-medium hover:bg-gray-100 transition-all duration-200 hover:shadow-sm"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleConfirmSave}
                                className="flex-1 px-4 py-2.5 rounded-xl text-white font-medium transition-all duration-200 hover:shadow-lg hover:scale-[1.02] active:scale-[0.98]"
                                style={{ background: 'linear-gradient(135deg, #044f76 0%, #066699 100%)' }}
                            >
                                Confirm & Save Changes
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Content */}
            <div className="p-4 lg:p-6">
                {/* Header */}
                <div className="mb-6">
                    <div className="flex items-center gap-4 mb-2">
                        <div className="p-2.5 rounded-xl shadow-md bg-gradient-to-br from-[#044f76] to-[#066699]">
                            <Shield className="w-6 h-6 text-white" />
                        </div>
                        <div>
                            <h1 className="text-2xl lg:text-3xl font-bold bg-gradient-to-r from-[#044f76] to-[#066699] bg-clip-text text-transparent">
                                 Permission Management
                            </h1>
                            <p className="text-sm text-gray-500">Manage permissions for positions or individual employees</p>
                        </div>
                    </div>
                </div>

                {/* Tabs */}
                <div className="flex gap-1 mb-5 bg-white/60 backdrop-blur-sm rounded-xl p-1 shadow-sm border border-gray-200 max-w-md">
                    <button
                        onClick={() => {
                            setActiveTab('positions');
                            setSelectedPositionId(null);
                            setSelectedEmployeeId(null);
                            setSelectedPermissions([]);
                            setOriginalPermissions([]);
                            setPositionSearchTerm("");
                        }}
                        className={`flex-1 px-5 py-2.5 font-medium transition-all duration-200 flex items-center justify-center gap-2 rounded-lg text-sm
                            ${activeTab === 'positions'
                                ? 'bg-white text-[#044f76] shadow-sm'
                                : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100/50'
                            }`}
                    >
                        <Briefcase className="w-4 h-4" /> 
                        Positions
                        <span className={`text-xs px-1.5 py-0.5 rounded-full ${
                            activeTab === 'positions' ? 'bg-[#044f76]/10 text-[#044f76]' : 'bg-gray-200 text-gray-600'
                        }`}>
                            {positionCount}
                        </span>
                    </button>
                    <button
                        onClick={() => {
                            setActiveTab('employees');
                            setSelectedPositionId(null);
                            setSelectedEmployeeId(null);
                            setSelectedPermissions([]);
                            setOriginalPermissions([]);
                            setEmployeeSearchTerm("");
                            setEmployeeStatusFilter('all'); // reset status filter when switching tabs
                        }}
                        className={`flex-1 px-5 py-2.5 font-medium transition-all duration-200 flex items-center justify-center gap-2 rounded-lg text-sm
                            ${activeTab === 'employees'
                                ? 'bg-white text-[#044f76] shadow-sm'
                                : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100/50'
                            }`}
                    >
                        <Users className="w-4 h-4" /> 
                        Employees
                        <span className={`text-xs px-1.5 py-0.5 rounded-full ${
                            activeTab === 'employees' ? 'bg-[#044f76]/10 text-[#044f76]' : 'bg-gray-200 text-gray-600'
                        }`}>
                            {employeeCount}
                        </span>
                    </button>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
                    {/* Left Panel */}
                    <div className="bg-white rounded-xl shadow-md border border-gray-200 overflow-hidden flex flex-col h-[calc(100vh-240px)] lg:h-[calc(100vh-220px)]">
                        <div className="p-4 border-b border-gray-200 bg-gradient-to-r from-[#044f76] to-[#066699] flex-shrink-0">
                            <h2 className="font-semibold text-white text-base">
                                {activeTab === 'positions' ? 'All Positions' : 'All Employees'}
                            </h2>
                            <p className="text-white/70 text-xs">
                                {activeTab === 'positions' 
                                    ? `${filteredPositions.length} positions found` 
                                    : `${filteredEmployees.length} employees found (${allEmployees?.length || 0} total)`
                                }
                            </p>
                        </div>
                        
                        {/* Status Filter for Employees (improved UX) */}
                        {activeTab === 'employees' && (
                            <div className="p-3 border-b border-gray-200 bg-gray-50/80 flex-shrink-0">
                                <div className="flex items-center gap-2">
                                    <Filter className="w-4 h-4 text-gray-500" />
                                    <span className="text-xs font-medium text-gray-600">Status:</span>
                                    <div className="flex gap-1 bg-white rounded-lg p-0.5 border border-gray-200">
                                        <button
                                            onClick={() => setEmployeeStatusFilter('all')}
                                            className={`px-3 py-1 text-xs rounded-md transition-all flex items-center gap-1 ${
                                                employeeStatusFilter === 'all'
                                                    ? 'bg-[#044f76] text-white shadow-sm'
                                                    : 'text-gray-600 hover:bg-gray-100'
                                            }`}
                                        >
                                            <span>All</span>
                                        </button>
                                        <button
                                            onClick={() => setEmployeeStatusFilter('active')}
                                            className={`px-3 py-1 text-xs rounded-md transition-all flex items-center gap-1 ${
                                                employeeStatusFilter === 'active'
                                                    ? 'bg-[#044f76] text-white shadow-sm'
                                                    : 'text-gray-600 hover:bg-gray-100'
                                            }`}
                                        >
                                            <span className="w-2 h-2 rounded-full bg-green-500" />
                                            Active
                                        </button>
                                        <button
                                            onClick={() => setEmployeeStatusFilter('inactive')}
                                            className={`px-3 py-1 text-xs rounded-md transition-all flex items-center gap-1 ${
                                                employeeStatusFilter === 'inactive'
                                                    ? 'bg-[#044f76] text-white shadow-sm'
                                                    : 'text-gray-600 hover:bg-gray-100'
                                            }`}
                                        >
                                            <span className="w-2 h-2 rounded-full bg-gray-400" />
                                            Inactive
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )}
                        
                        {/* Search Bar */}
                        <div className="p-3 border-b border-gray-200 bg-gray-50/80 flex-shrink-0">
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                                <input
                                    type="text"
                                    placeholder={activeTab === 'positions' 
                                        ? "Search by name or level..." 
                                        : "Search by name, ID or position..."
                                    }
                                    className="w-full pl-9 pr-8 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#044f76]/20 focus:border-[#044f76] bg-white transition-all"
                                    value={activeTab === 'positions' ? positionSearchTerm : employeeSearchTerm}
                                    onChange={(e) => activeTab === 'positions' 
                                        ? setPositionSearchTerm(e.target.value)
                                        : setEmployeeSearchTerm(e.target.value)
                                    }
                                />
                                {((activeTab === 'positions' && positionSearchTerm) || 
                                  (activeTab === 'employees' && employeeSearchTerm)) && (
                                    <button
                                        onClick={() => activeTab === 'positions' 
                                            ? setPositionSearchTerm("")
                                            : setEmployeeSearchTerm("")
                                        }
                                        className="absolute right-2 top-1/2 -translate-y-1/2 p-1 hover:bg-gray-200 rounded-full transition-colors"
                                    >
                                        <X className="w-3.5 h-3.5 text-gray-400" />
                                    </button>
                                )}
                            </div>
                        </div>

                        {/* List Container with Scroll */}
                        <div className="flex-1 overflow-y-auto min-h-0">
                            {activeTab === 'positions' ? (
                                positionsLoading ? (
                                    <div className="p-8 text-center">
                                        <RefreshCw className="w-8 h-8 mx-auto mb-3 text-gray-400 animate-spin" />
                                        <p className="text-sm text-gray-500">Loading positions...</p>
                                    </div>
                                ) : displayedPositions.length > 0 ? (
                                    <>
                                        <div className="divide-y divide-gray-100">
                                            {displayedPositions.map((position) => (
                                                <button
                                                    key={position.id}
                                                    onClick={() => setSelectedPositionId(position.id)}
                                                    className={`w-full text-left px-4 py-3 transition-all duration-200 relative
                                                        ${selectedPositionId === position.id
                                                            ? 'bg-gradient-to-r from-[#044f76]/5 to-[#066699]/5 border-l-3 border-l-[#044f76]'
                                                            : 'hover:bg-gray-50'
                                                        }`}
                                                >
                                                    <div className="flex items-center justify-between">
                                                        <div className="flex-1 min-w-0">
                                                            <p className={`font-medium truncate ${
                                                                selectedPositionId === position.id ? 'text-[#044f76]' : 'text-gray-800'
                                                            }`}>
                                                                {position.name}
                                                            </p>
                                                            <p className="text-xs text-gray-500 mt-0.5">
                                                                {position.levelCode || 'No level'}
                                                            </p>
                                                        </div>
                                                        {selectedPositionId === position.id && (
                                                            <div className="w-2 h-2 rounded-full bg-[#044f76] shadow-sm shadow-[#044f76]/30 ml-2" />
                                                        )}
                                                    </div>
                                                </button>
                                            ))}
                                        </div>
                                        
                                        {/* Show More Button */}
                                        {hasMorePositions && (
                                            <div className="p-4 flex justify-center">
                                                <button
                                                    onClick={() => setPositionDisplayCount(prev => prev + 10)}
                                                    className="px-4 py-2 text-sm font-medium text-[#044f76] bg-[#044f76]/5 hover:bg-[#044f76]/10 rounded-lg transition-colors flex items-center gap-2"
                                                >
                                                    Show More ({filteredPositions.length - positionDisplayCount} remaining)
                                                    <ChevronDown className="w-4 h-4" />
                                                </button>
                                            </div>
                                        )}
                                    </>
                                ) : (
                                    <div className="p-8 text-center">
                                        <Briefcase className="w-10 h-10 mx-auto mb-2 text-gray-300" />
                                        <p className="text-sm text-gray-500">No positions found</p>
                                    </div>
                                )
                            ) : (
                                employeesLoading ? (
                                    <div className="p-8 text-center">
                                        <RefreshCw className="w-8 h-8 mx-auto mb-3 text-gray-400 animate-spin" />
                                        <p className="text-sm text-gray-500">Loading employees...</p>
                                    </div>
                                ) : filteredEmployees.length > 0 ? (
                                    <div className="divide-y divide-gray-100">
                                        {filteredEmployees.map((employee) => (
                                            <button
                                                key={employee.id}
                                                onClick={() => setSelectedEmployeeId(employee.id)}
                                                className={`w-full text-left px-4 py-3 transition-all duration-200 relative
                                                    ${selectedEmployeeId === employee.id
                                                        ? 'bg-gradient-to-r from-[#044f76]/5 to-[#066699]/5 border-l-3 border-l-[#044f76]'
                                                        : 'hover:bg-gray-50'
                                                    }`}
                                            >
                                                <div className="flex items-center justify-between">
                                                    <div className="flex-1 min-w-0">
                                                        <div className="flex items-center gap-2">
                                                            {/* Status dot */}
                                                            <div className={`w-2 h-2 rounded-full ${employee.isActive ? 'bg-green-500' : 'bg-gray-400'}`} />
                                                            <p className={`font-medium truncate ${
                                                                selectedEmployeeId === employee.id ? 'text-[#044f76]' : 'text-gray-800'
                                                            }`}>
                                                                {employee.staffName}
                                                            </p>
                                                        </div>
                                                        <p className="text-xs text-gray-500 mt-0.5 truncate">
                                                            {employee.staffNo} • {employee.position?.name || 'No position'}
                                                        </p>
                                                    </div>
                                                    {selectedEmployeeId === employee.id && (
                                                        <div className="w-2 h-2 rounded-full bg-[#044f76] shadow-sm shadow-[#044f76]/30 ml-2 shrink-0" />
                                                    )}
                                                </div>
                                            </button>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="p-8 text-center">
                                        <Users className="w-10 h-10 mx-auto mb-2 text-gray-300" />
                                        <p className="text-sm text-gray-500">No employees match the current filters</p>
                                        <button
                                            onClick={() => {
                                                setEmployeeSearchTerm("");
                                                setEmployeeStatusFilter('all');
                                            }}
                                            className="mt-3 text-xs text-[#044f76] hover:underline"
                                        >
                                            Clear all filters
                                        </button>
                                    </div>
                                )
                            )}
                        </div>
                    </div>

                    {/* Right Panel - Permissions Editor (unchanged) */}
                    <div className="lg:col-span-2">
                        {!selectedPositionId && !selectedEmployeeId ? (
                            <div className="bg-white rounded-xl shadow-md border border-gray-200 p-12 text-center">
                                <div className="w-20 h-20 rounded-full bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center mx-auto mb-4">
                                    <Shield className="w-10 h-10 text-gray-400" />
                                </div>
                                <h3 className="text-lg font-semibold text-gray-700 mb-1">No Selection Made</h3>
                                <p className="text-sm text-gray-500 max-w-sm mx-auto">
                                    Select a {activeTab === 'positions' ? 'position' : 'employee'} from the left panel to manage their permissions
                                </p>
                            </div>
                        ) : (
                            <>
                                {/* Info Bar */}
                                <div className="bg-white rounded-xl shadow-md border border-gray-200 p-4 mb-4">
                                    <div className="flex items-center justify-between flex-wrap gap-3">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-[#044f76]/10 to-[#066699]/10 flex items-center justify-center">
                                                {activeTab === 'positions' ? 
                                                    <Briefcase className="w-5 h-5 text-[#044f76]" /> : 
                                                    <Users className="w-5 h-5 text-[#044f76]" />
                                                }
                                            </div>
                                            <div>
                                                <h2 className="text-lg font-bold text-gray-800">
                                                    {activeTab === 'positions' ? selectedPosition?.name : selectedEmployee?.staffName}
                                                </h2>
                                                <p className="text-xs text-gray-500">
                                                    {activeTab === 'positions' ? 
                                                        `Level: ${selectedPosition?.levelCode || 'N/A'}` : 
                                                        `Staff No: ${selectedEmployee?.staffNo} • ${selectedEmployee?.position?.name || 'No position'}`
                                                    }
                                                </p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <div className="text-right">
                                                <p className="text-xs text-gray-500 uppercase tracking-wider">Selected</p>
                                                <p className="text-xl font-bold text-[#044f76]">
                                                    {selectedPermissions.length} <span className="text-sm font-normal text-gray-400">/ {totalPermissions}</span>
                                                </p>
                                                {changesExist && (
                                                    <div className="flex items-center gap-1 mt-0.5 justify-end">
                                                        <div className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
                                                        <p className="text-xs text-amber-600 font-medium">Unsaved</p>
                                                    </div>
                                                )}
                                            </div>
                                            <button
                                                onClick={handleSaveClick}
                                                disabled={isUpdating || isSaving || !changesExist}
                                                className={`px-4 py-2 rounded-lg text-white font-medium transition-all duration-200 flex items-center gap-2 shadow-md hover:shadow-lg text-sm
                                                    ${!changesExist ? 'bg-gray-400 cursor-not-allowed shadow-none' : ''}`}
                                                style={changesExist ? { background: 'linear-gradient(135deg, #044f76 0%, #066699 100%)' } : {}}
                                            >
                                                {(isUpdating || isSaving) ? (
                                                    <>
                                                        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                                                        Saving
                                                    </>
                                                ) : (
                                                    <>
                                                        <Save className="w-3.5 h-3.5" />
                                                        Save
                                                    </>
                                                )}
                                            </button>
                                        </div>
                                    </div>
                                </div>

                                {/* Permission Search */}
                                <div className="bg-white rounded-xl shadow-md border border-gray-200 mb-4 p-3">
                                    <div className="relative">
                                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                                        <input
                                            type="text"
                                            placeholder="Search permissions by name, module, or description..."
                                            className="w-full pl-10 pr-8 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#044f76]/20 focus:border-[#044f76] bg-white transition-all"
                                            value={permissionSearchTerm}
                                            onChange={(e) => setPermissionSearchTerm(e.target.value)}
                                        />
                                        {permissionSearchTerm && (
                                            <button
                                                onClick={() => setPermissionSearchTerm("")}
                                                className="absolute right-2 top-1/2 -translate-y-1/2 p-1 hover:bg-gray-200 rounded-full transition-colors"
                                            >
                                                <X className="w-3.5 h-3.5 text-gray-400" />
                                            </button>
                                        )}
                                    </div>
                                </div>

                                {/* Permissions List */}
                                <div className="bg-white rounded-xl shadow-md border border-gray-200 overflow-hidden">
                                    <div className="p-4 border-b border-gray-200 bg-gradient-to-r from-gray-50 to-white">
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-2">
                                                <h3 className="font-semibold text-gray-800 text-base">Permissions</h3>
                                                <span className="text-xs bg-[#044f76]/10 text-[#044f76] px-2 py-0.5 rounded-full font-medium">
                                                    {totalModules} modules
                                                </span>
                                            </div>
                                            <button
                                                onClick={selectAllPermissions}
                                                className="text-xs font-medium text-[#044f76] hover:text-[#066699] transition-colors"
                                            >
                                                {selectedPermissions.length === totalPermissions ? 'Clear All' : 'Select All'}
                                            </button>
                                        </div>
                                    </div>

                                    {allPermissionsLoading || isLoading ? (
                                        <div className="p-12 text-center">
                                            <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-3">
                                                <RefreshCw className="w-6 h-6 text-gray-400 animate-spin" />
                                            </div>
                                            <p className="text-sm text-gray-500">Loading permissions...</p>
                                        </div>
                                    ) : (
                                        <div className="h-[calc(100vh-400px)] lg:h-[calc(100vh-360px)] overflow-y-auto p-4">
                                            {Object.entries(filteredModules() || {}).length === 0 ? (
                                                <div className="text-center py-12">
                                                    <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-3">
                                                        <Filter className="w-8 h-8 text-gray-400" />
                                                    </div>
                                                    <p className="text-sm text-gray-500 font-medium">No permissions found</p>
                                                    <p className="text-xs text-gray-400 mt-1">Try adjusting your search</p>
                                                </div>
                                            ) : (
                                                <div className="space-y-2.5">
                                                    {Object.entries(filteredModules() || {}).map(([module, permissions]) => {
                                                        const modulePermissionIds = permissions.map(p => p.id);
                                                        const moduleSelectedCount = modulePermissionIds.filter(id => selectedPermissions.includes(id)).length;
                                                        const allSelected = modulePermissionIds.length === moduleSelectedCount;
                                                        const someSelected = moduleSelectedCount > 0 && moduleSelectedCount < modulePermissionIds.length;
                                                        const isExpanded = expandedModules.has(module);

                                                        return (
                                                            <div key={module} className="border border-gray-200 rounded-lg overflow-hidden transition-all duration-200 hover:shadow-sm">
                                                                <div 
                                                                    className="w-full flex items-center justify-between p-3 bg-gradient-to-r from-gray-50 to-white cursor-pointer hover:from-gray-100 hover:to-gray-50 transition-all duration-200"
                                                                    onClick={() => toggleModule(module)}
                                                                >
                                                                    <div className="flex items-center gap-2.5">
                                                                        <div className={`transition-transform duration-200 ${isExpanded ? 'rotate-90' : ''}`}>
                                                                            <ChevronRight className="w-4 h-4 text-gray-500" />
                                                                        </div>
                                                                        <span className="font-medium text-gray-800 text-sm">{module}</span>
                                                                        <span className={`text-xs px-1.5 py-0.5 rounded-full font-medium ${
                                                                            moduleSelectedCount === permissions.length 
                                                                                ? 'bg-green-100 text-green-700'
                                                                                : moduleSelectedCount > 0
                                                                                ? 'bg-blue-100 text-blue-700'
                                                                                : 'bg-gray-200 text-gray-600'
                                                                        }`}>
                                                                            {moduleSelectedCount}/{permissions.length}
                                                                        </span>
                                                                    </div>
                                                                    <button
                                                                        onClick={(e) => { 
                                                                            e.stopPropagation(); 
                                                                            selectAllInModule(module);
                                                                        }}
                                                                        className={`text-xs px-2.5 py-1 rounded-md font-medium transition-all duration-200
                                                                            ${allSelected
                                                                                ? 'bg-green-100 text-green-700 hover:bg-green-200'
                                                                                : someSelected
                                                                                ? 'bg-blue-100 text-blue-700 hover:bg-blue-200'
                                                                                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                                                                            }`}
                                                                    >
                                                                        {allSelected ? 'Deselect' : 'Select'}
                                                                    </button>
                                                                </div>
                                                                {isExpanded && (
                                                                    <div className="divide-y divide-gray-100 bg-white">
                                                                        {permissions.map(permission => (
                                                                            <label
                                                                                key={permission.id}
                                                                                className="flex items-start gap-3 p-3 hover:bg-gray-50/80 cursor-pointer transition-all duration-200 group"
                                                                            >
                                                                                <div className="relative">
                                                                                    <input
                                                                                        type="checkbox"
                                                                                        checked={selectedPermissions.includes(permission.id)}
                                                                                        onChange={() => togglePermission(permission.id)}
                                                                                        className="sr-only peer"
                                                                                    />
                                                                                    <div className="w-4 h-4 border-2 rounded flex items-center justify-center transition-all duration-200
                                                                                        peer-checked:bg-[#044f76] peer-checked:border-[#044f76]
                                                                                        border-gray-300 group-hover:border-[#044f76]/50"
                                                                                    >
                                                                                        {selectedPermissions.includes(permission.id) && (
                                                                                            <Check className="w-3 h-3 text-white" />
                                                                                        )}
                                                                                    </div>
                                                                                </div>
                                                                                <div className="flex-1 min-w-0">
                                                                                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                                                                                        <span className="font-medium text-gray-800 text-sm group-hover:text-[#044f76] transition-colors">
                                                                                            {permission.action}
                                                                                        </span>
                                                                                        <span className="text-xs px-2 py-0.5 bg-gradient-to-r from-blue-50 to-indigo-50 text-blue-700 rounded-full font-medium border border-blue-200">
                                                                                            {permission.dataScope}
                                                                                        </span>
                                                                                    </div>
                                                                                    {permission.description && (
                                                                                        <p className="text-xs text-gray-500 leading-relaxed">
                                                                                            {permission.description}
                                                                                        </p>
                                                                                    )}
                                                                                </div>
                                                                            </label>
                                                                        ))}
                                                                    </div>
                                                                )}
                                                            </div>
                                                        );
                                                    })}
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </div>
                            </>
                        )}
                    </div>
                </div>
            </div>

            <style>{`
                @keyframes fade-in {
                    from { opacity: 0; }
                    to { opacity: 1; }
                }
                
                @keyframes scale-up {
                    from { 
                        opacity: 0;
                        transform: scale(0.95) translateY(10px);
                    }
                    to { 
                        opacity: 1;
                        transform: scale(1) translateY(0);
                    }
                }
                
                .animate-fade-in {
                    animation: fade-in 0.2s ease-out;
                }
                
                .animate-scale-up {
                    animation: scale-up 0.3s cubic-bezier(0.16, 1, 0.3, 1);
                }
            `}</style>
        </div>
    );
};

export default AccessControl;