// // // TeamAssignmentForm.tsx (Removed Step Indicator)

// // import React, { useState, useEffect, useMemo } from 'react';
// // import type { Department } from '../features/department/departmentTypes';
// // import type { TeamAssignment, UserListDTO } from '../types/teamAssignmentTypes';

// // interface TeamAssignmentFormProps {
// //     initialData?: TeamAssignment | null;
// //     departments: Department[];
// //     availableUsers?: UserListDTO[];
// //     mode: 'create' | 'edit' | 'view';
// //     onSubmit: (data: any) => void;
// //     onCancel: () => void;
// //     loading?: boolean;
// // }

// // // Manager Levels (L01, L02, L04, L05, L06)
// // const MANAGER_LEVELS = ['L01', 'L02', 'L04', 'L05', 'L06'];

// // // Helper function to get today's date in YYYY-MM-DD format
// // const getTodayDate = (): string => {
// //     const today = new Date();
// //     const year = today.getFullYear();
// //     const month = String(today.getMonth() + 1).padStart(2, '0');
// //     const day = String(today.getDate()).padStart(2, '0');
// //     return `${year}-${month}-${day}`;
// // };

// // const TeamAssignmentForm: React.FC<TeamAssignmentFormProps> = ({
// //     initialData,
// //     departments,
// //     availableUsers = [],
// //     mode,
// //     onSubmit,
// //     onCancel,
// //     loading = false,
// // }) => {
// //     const [formData, setFormData] = useState({
// //         teamName: '',
// //         departmentName: '',
// //         managerId: 0,
// //         effectiveFrom: '',
// //         effectiveTo: '',
// //         description: '',
// //     });

// //     const [selectedMemberIds, setSelectedMemberIds] = useState<number[]>([]);
// //     const [errors, setErrors] = useState<Record<string, string>>({});

// //     const todayDate = getTodayDate();

// //     useEffect(() => {
// //         if (initialData && mode !== 'create') {
// //             setFormData({
// //                 teamName: initialData.teamName || '',
// //                 departmentName: initialData.departmentName || '',
// //                 managerId: initialData.manager?.id || 0,
// //                 effectiveFrom: initialData.effectiveFrom ? initialData.effectiveFrom.split('T')[0] : '',
// //                 effectiveTo: initialData.effectiveTo ? initialData.effectiveTo.split('T')[0] : '',
// //                 description: initialData.description || '',
// //             });
            
// //             if (initialData.members) {
// //                 setSelectedMemberIds(initialData.members.map(m => m.id));
// //             }
// //         }
// //     }, [initialData, mode]);

// //     const activeDepartments = useMemo(() => {
// //         return departments.filter(dept => dept.isActive === true);
// //     }, [departments]);

// //     const usersByDepartment = useMemo(() => {
// //         if (!formData.departmentName) return [];
// //         return availableUsers.filter(user => user.department === formData.departmentName);
// //     }, [availableUsers, formData.departmentName]);

// //     const getLevelNumber = (levelCode: string | null | undefined): number => {
// //         if (!levelCode) return 0;
// //         const match = levelCode.match(/\d+/);
// //         return match ? parseInt(match[0]) : 0;
// //     };

// //     const getLevelName = (levelCode: string | null | undefined): string => {
// //         const levelMap: Record<string, string> = {
// //             'L01': 'CHAIRMAN',
// //             'L02': 'CEO/COO',
// //             'L04': 'PS HEAD / SENIOR',
// //             'L05': 'PROJECT MANAGER',
// //             'L06': 'TEAM LEADER / SSE / SALES',
// //             'L07': 'SE / JUNIOR OFFICER',
// //             'L08': 'OJT',
// //             'L09': 'SUPPORT STAFF'
// //         };
// //         return levelCode ? levelMap[levelCode] || levelCode : 'No Level';
// //     };

// //     const potentialManagers = useMemo(() => {
// //         if (!formData.departmentName) return [];
        
// //         const managers = usersByDepartment.filter(user => {
// //             const userLevel = user.levelCode?.toUpperCase() || '';
// //             return MANAGER_LEVELS.includes(userLevel);
// //         });
        
// //         return managers.sort((a, b) => {
// //             const levelA = getLevelNumber(a.levelCode);
// //             const levelB = getLevelNumber(b.levelCode);
// //             return levelA - levelB;
// //         });
// //     }, [usersByDepartment, formData.departmentName]);

// //     const selectedManager = useMemo(() => {
// //         return availableUsers.find(u => u.id === formData.managerId);
// //     }, [availableUsers, formData.managerId]);

// //     const managerLevelNumber = useMemo(() => {
// //         return getLevelNumber(selectedManager?.levelCode);
// //     }, [selectedManager]);

// //     const availableMembers = useMemo(() => {
// //         if (!formData.departmentName || !formData.managerId || managerLevelNumber === 0) {
// //             return [];
// //         }
        
// //         return usersByDepartment.filter(user => {
// //             if (user.id === formData.managerId) return false;
// //             const userLevelNumber = getLevelNumber(user.levelCode);
// //             return userLevelNumber > managerLevelNumber;
// //         });
// //     }, [usersByDepartment, formData.managerId, managerLevelNumber]);

// //     const selectedUsers = availableMembers.filter(user => selectedMemberIds.includes(user.id));
// //     const unselectedUsers = availableMembers.filter(user => !selectedMemberIds.includes(user.id));

// //     const validate = (): boolean => {
// //         const newErrors: Record<string, string> = {};
// //         const today = new Date();
// //         today.setHours(0, 0, 0, 0);
        
// //         if (!formData.teamName.trim()) {
// //             newErrors.teamName = 'Team name is required';
// //         }
        
// //         if (!formData.departmentName) {
// //             newErrors.departmentName = 'Please select a department first';
// //         }
        
// //         if (!formData.managerId || formData.managerId <= 0) {
// //             newErrors.managerId = 'Manager is required';
// //         }
        
// //         if (selectedMemberIds.includes(formData.managerId)) {
// //             newErrors.managerId = 'Manager cannot be added as a team member';
// //         }
        
// //         if (formData.effectiveFrom) {
// //             const fromDate = new Date(formData.effectiveFrom);
// //             if (fromDate < today) {
// //                 newErrors.effectiveFrom = 'Effective From သည် ယနေ့ရက် (သို့) အနာဂတ်ရက်ဖြစ်ရပါမည်။';
// //             }
// //         }
        
// //         if (formData.effectiveFrom && formData.effectiveTo) {
// //             const fromDate = new Date(formData.effectiveFrom);
// //             const toDate = new Date(formData.effectiveTo);
// //             if (toDate < fromDate) {
// //                 newErrors.effectiveTo = 'Effective To သည် Effective From ရက်နောက်ပိုင်းဖြစ်ရပါမည်။';
// //             }
// //         }
        
// //         setErrors(newErrors);
// //         return Object.keys(newErrors).length === 0;
// //     };

// //     const handleSubmit = (e: React.FormEvent) => {
// //         e.preventDefault();
// //         if (validate()) {
// //             const filteredMemberIds = selectedMemberIds.filter(id => id !== formData.managerId);
            
// //             const submitData = {
// //                 teamName: formData.teamName,
// //                 departmentName: formData.departmentName,
// //                 managerId: Number(formData.managerId),
// //                 status: 'ACTIVE',
// //                 effectiveFrom: formData.effectiveFrom ? new Date(formData.effectiveFrom).toISOString() : null,
// //                 effectiveTo: formData.effectiveTo ? new Date(formData.effectiveTo).toISOString() : null,
// //                 description: formData.description || undefined,
// //                 memberIds: filteredMemberIds,
// //             };
// //             onSubmit(submitData);
// //         }
// //     };

// //     const handleChange = (field: keyof typeof formData, value: string | number) => {
// //         if (field === 'departmentName') {
// //             const departmentValue = String(value);
// //             setFormData((prev) => ({ 
// //                 ...prev, 
// //                 departmentName: departmentValue,
// //                 managerId: 0
// //             }));
// //             setSelectedMemberIds([]);
            
// //             if (errors.departmentName) {
// //                 setErrors((prev) => ({ ...prev, departmentName: '' }));
// //             }
// //         } else if (field === 'managerId') {
// //             const managerValue = typeof value === 'string' ? parseInt(value) : value;
// //             setFormData((prev) => ({ ...prev, managerId: managerValue }));
// //             setSelectedMemberIds([]);
            
// //             if (errors.managerId) {
// //                 setErrors((prev) => ({ ...prev, managerId: '' }));
// //             }
// //         } else if (field === 'effectiveFrom') {
// //             const fromDate = String(value);
// //             setFormData((prev) => ({ 
// //                 ...prev, 
// //                 effectiveFrom: fromDate,
// //                 effectiveTo: prev.effectiveTo && fromDate > prev.effectiveTo ? '' : prev.effectiveTo
// //             }));
            
// //             if (errors.effectiveFrom) {
// //                 setErrors((prev) => ({ ...prev, effectiveFrom: '' }));
// //             }
// //             if (errors.effectiveTo) {
// //                 setErrors((prev) => ({ ...prev, effectiveTo: '' }));
// //             }
// //         } else {
// //             setFormData((prev) => ({ ...prev, [field]: value }));
            
// //             if (errors[field]) {
// //                 setErrors((prev) => ({ ...prev, [field]: '' }));
// //             }
// //         }
// //     };

// //     const handleMemberToggle = (userId: number) => {
// //         if (userId === formData.managerId) {
// //             setErrors(prev => ({ ...prev, managerId: 'Manager cannot be added as a team member' }));
// //             return;
// //         }
        
// //         const newSelectedIds = selectedMemberIds.includes(userId)
// //             ? selectedMemberIds.filter(id => id !== userId)
// //             : [...selectedMemberIds, userId];
        
// //         setSelectedMemberIds(newSelectedIds);
        
// //         if (errors.managerId && errors.managerId === 'Manager cannot be added as a team member') {
// //             setErrors(prev => ({ ...prev, managerId: '' }));
// //         }
// //     };

// //     const getLevelBadgeColor = (levelCode: string | null | undefined) => {
// //         const level = getLevelNumber(levelCode || '');
// //         if (level <= 2) return 'bg-purple-100 text-purple-800';
// //         if (level <= 4) return 'bg-blue-100 text-blue-800';
// //         if (level <= 5) return 'bg-indigo-100 text-indigo-800';
// //         if (level <= 6) return 'bg-green-100 text-green-800';
// //         if (level <= 7) return 'bg-yellow-100 text-yellow-800';
// //         return 'bg-gray-100 text-gray-800';
// //     };

// //     const isViewMode = mode === 'view';

// //     return (
// //         <form onSubmit={handleSubmit} className="space-y-5">
// //             {/* Team Name */}
// //             <div>
// //                 <label className="block text-sm font-semibold text-gray-700 mb-1.5">
// //                     Team Name <span className="text-red-500">*</span>
// //                 </label>
// //                 <input
// //                     type="text"
// //                     className={`w-full px-4 py-2.5 border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all ${
// //                         errors.teamName ? 'border-red-500' : 'border-gray-300'
// //                     } ${isViewMode ? 'bg-gray-50' : 'bg-white'}`}
// //                     placeholder="Enter team name"
// //                     value={formData.teamName}
// //                     onChange={(e) => handleChange('teamName', e.target.value)}
// //                     disabled={isViewMode}
// //                 />
// //                 {errors.teamName && <p className="mt-1 text-sm text-red-600">{errors.teamName}</p>}
// //             </div>

// //             {/* Department */}
// //             <div>
// //                 <label className="block text-sm font-semibold text-gray-700 mb-1.5">
// //                     Department <span className="text-red-500">*</span>
// //                 </label>
                
// //                 {activeDepartments.length === 0 ? (
// //                     <div className="w-full px-4 py-2.5 border border-red-300 rounded-xl bg-red-50 text-red-600">
// //                         ❌ No active departments found.
// //                     </div>
// //                 ) : (
// //                     <select
// //                         className={`w-full px-4 py-2.5 border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all bg-white ${
// //                             errors.departmentName ? 'border-red-500' : 'border-gray-300'
// //                         } ${isViewMode ? 'bg-gray-50' : 'bg-white'}`}
// //                         value={formData.departmentName}
// //                         onChange={(e) => handleChange('departmentName', e.target.value)}
// //                         disabled={isViewMode}
// //                     >
// //                         <option value="">-- Select Department --</option>
// //                         {activeDepartments.map((dept) => (
// //                             <option key={dept.id} value={dept.name}>
// //                                 {dept.name}
// //                             </option>
// //                         ))}
// //                     </select>
// //                 )}
// //                 {errors.departmentName && <p className="mt-1 text-sm text-red-600">{errors.departmentName}</p>}
// //             </div>

// //             {/* Manager */}
// //             {formData.departmentName && (
// //                 <div>
// //                     <label className="block text-sm font-semibold text-gray-700 mb-1.5">
// //                         Manager <span className="text-red-500">*</span>
// //                         <span className="text-xs text-gray-500 ml-2">
// //                             (L01, L02, L04, L05, L06)
// //                         </span>
// //                     </label>
                    
// //                     {usersByDepartment.length === 0 ? (
// //                         <div className="w-full px-4 py-2.5 border border-yellow-300 rounded-xl bg-yellow-50 text-yellow-600">
// //                             ⚠️ No employees found
// //                         </div>
// //                     ) : potentialManagers.length === 0 ? (
// //                         <div className="w-full px-4 py-2.5 border border-red-300 rounded-xl bg-red-50 text-red-600">
// //                             ❌ No managers found (L01-L06)
// //                         </div>
// //                     ) : (
// //                         <>
// //                             <select
// //                                 className={`w-full px-4 py-2.5 border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all bg-white ${
// //                                     errors.managerId ? 'border-red-500' : 'border-gray-300'
// //                                 } ${isViewMode ? 'bg-gray-50' : 'bg-white'}`}
// //                                 value={formData.managerId || ''}
// //                                 onChange={(e) => handleChange('managerId', e.target.value)}
// //                                 disabled={isViewMode}
// //                             >
// //                                 <option value="">-- Select Manager --</option>
// //                                 {potentialManagers.map((user) => (
// //                                     <option key={user.id} value={user.id}>
// //                                         {user.staffName} - {user.position || 'Staff'} [{user.levelCode}]
// //                                     </option>
// //                                 ))}
// //                             </select>
                            
// //                             {selectedManager && (
// //                                 <div className="mt-2 p-2 bg-green-50 rounded-lg">
// //                                     <p className="text-xs text-green-700">
// //                                         ✅ Manager: {selectedManager.staffName} [{selectedManager.levelCode}]
// //                                     </p>
// //                                 </div>
// //                             )}
// //                         </>
// //                     )}
// //                     {errors.managerId && <p className="mt-1 text-sm text-red-600">{errors.managerId}</p>}
// //                 </div>
// //             )}

// //             {/* Team Members */}
// //             {formData.managerId > 0 && potentialManagers.length > 0 && (
// //                 <div>
// //                     <label className="block text-sm font-semibold text-gray-700 mb-1.5">
// //                         Team Members
// //                         <span className="text-xs text-gray-500 ml-2">
// //                             (Below level {selectedManager?.levelCode})
// //                         </span>
// //                     </label>
                    
// //                     {availableMembers.length === 0 ? (
// //                         <div className="bg-blue-50 rounded-xl p-4">
// //                             <p className="text-sm text-blue-700">
// //                                 No members below level {selectedManager?.levelCode}
// //                             </p>
// //                         </div>
// //                     ) : (
// //                         <>
// //                             {selectedUsers.length > 0 && (
// //                                 <div className="mb-3">
// //                                     <div className="text-sm font-medium text-green-700 mb-2">
// //                                         ✅ Selected ({selectedUsers.length}):
// //                                     </div>
// //                                     <div className="flex flex-wrap gap-2">
// //                                         {selectedUsers.map((user) => (
// //                                             <span key={user.id} className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs bg-green-100 text-green-800">
// //                                                 {user.staffName} [{user.levelCode}]
// //                                                 <button type="button" onClick={() => handleMemberToggle(user.id)} className="ml-1 font-bold">×</button>
// //                                             </span>
// //                                         ))}
// //                                     </div>
// //                                 </div>
// //                             )}
                            
// //                             {unselectedUsers.length > 0 && (
// //                                 <div>
// //                                     <div className="text-sm font-medium text-gray-700 mb-2">
// //                                         📋 Available ({unselectedUsers.length}):
// //                                     </div>
// //                                     <div className="border rounded-xl p-3 max-h-48 overflow-y-auto">
// //                                         {unselectedUsers.map((user) => (
// //                                             <label key={user.id} className="flex items-center gap-3 cursor-pointer hover:bg-gray-50 p-2 rounded-lg">
// //                                                 <input 
// //                                                     type="checkbox" 
// //                                                     checked={selectedMemberIds.includes(user.id)} 
// //                                                     onChange={() => handleMemberToggle(user.id)} 
// //                                                     className="w-4 h-4 rounded"
// //                                                 />
// //                                                 <div>
// //                                                     <p className="text-sm font-medium">{user.staffName}</p>
// //                                                     <p className="text-xs text-gray-500">Level: {user.levelCode}</p>
// //                                                 </div>
// //                                             </label>
// //                                         ))}
// //                                     </div>
// //                                 </div>
// //                             )}
// //                         </>
// //                     )}
// //                 </div>
// //             )}

// //             {/* Effective From */}
// //             <div>
// //                 <label className="block text-sm font-semibold text-gray-700 mb-1.5">
// //                     Effective From <span className="text-red-500">*</span>
// //                 </label>
// //                 <input 
// //                     type="date" 
// //                     className={`w-full px-4 py-2.5 border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all ${
// //                         errors.effectiveFrom ? 'border-red-500' : 'border-gray-300'
// //                     }`}
// //                     value={formData.effectiveFrom} 
// //                     min={todayDate}
// //                     onChange={(e) => handleChange('effectiveFrom', e.target.value)} 
// //                     disabled={isViewMode}
// //                     required
// //                 />
               
// //                 {errors.effectiveFrom && <p className="mt-1 text-sm text-red-600">{errors.effectiveFrom}</p>}
// //             </div>

// //             {/* Effective To */}
// //             <div>
// //                 <label className="block text-sm font-semibold text-gray-700 mb-1.5">
// //                     Effective To
// //                 </label>
// //                 <input 
// //                     type="date" 
// //                     className={`w-full px-4 py-2.5 border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all ${
// //                         errors.effectiveTo ? 'border-red-500' : 'border-gray-300'
// //                     }`}
// //                     value={formData.effectiveTo} 
// //                     min={formData.effectiveFrom || todayDate}
// //                     onChange={(e) => handleChange('effectiveTo', e.target.value)} 
// //                     disabled={isViewMode}
// //                 />
                
// //                 {errors.effectiveTo && <p className="mt-1 text-sm text-red-600">{errors.effectiveTo}</p>}
// //             </div>

// //             {/* Description */}
// //             <div>
// //                 <label className="block text-sm font-semibold text-gray-700 mb-1.5">
// //                     Description
// //                 </label>
// //                 <textarea 
// //                     className="w-full px-4 py-2.5 border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none" 
// //                     rows={3} 
// //                     value={formData.description} 
// //                     onChange={(e) => handleChange('description', e.target.value)} 
// //                     disabled={isViewMode} 
// //                     placeholder="Enter description (optional)"
// //                 />
// //             </div>

// //             {/* Buttons */}
// //             {!isViewMode && (
// //                 <div className="flex justify-end gap-3 pt-4 border-t border-gray-100 mt-4">
// //                     <button
// //                         type="button"
// //                         onClick={onCancel}
// //                         className="px-5 py-2.5 text-gray-700 bg-gray-100 rounded-xl hover:bg-gray-200 transition-colors font-medium"
// //                     >
// //                         Cancel
// //                     </button>
// //                     <button
// //                         type="submit"
// //                         disabled={loading || !formData.departmentName || !formData.managerId || potentialManagers.length === 0}
// //                         className="px-5 py-2.5 text-white bg-blue-600 rounded-xl hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed font-medium"
// //                     >
// //                         {loading ? 'Saving...' : (mode === 'create' ? 'Create Team Assignment' : 'Update Changes')}
// //                     </button>
// //                 </div>
// //             )}

// //             {isViewMode && (
// //                 <div className="flex justify-end pt-4 border-t border-gray-100 mt-4">
// //                     <button
// //                         type="button"
// //                         onClick={onCancel}
// //                         className="px-5 py-2.5 text-gray-700 bg-gray-100 rounded-xl hover:bg-gray-200 transition-colors font-medium"
// //                     >
// //                         Close
// //                     </button>
// //                 </div>
// //             )}
// //         </form>
// //     );
// // };

// // export default TeamAssignmentForm;

// import React, { useState, useEffect, useMemo } from 'react';
// import type { TeamAssignment, UserListDTO, Department } from '../types/teamAssignmentTypes';
// import { teamAssignmentService } from '../services/teamAssignmentService';
// import ConfirmationModal from './ConfirmationModal';

// interface TeamAssignmentFormProps {
//     initialData?: TeamAssignment | null;
//     departments: Department[];
//     availableUsers: UserListDTO[];
//     mode: 'create' | 'edit' | 'view';
//     onSubmit: (data: any) => Promise<void>;
//     onCancel: () => void;
//     loading: boolean;
// }

// const TeamAssignmentForm: React.FC<TeamAssignmentFormProps> = ({
//     initialData,
//     departments,
//     availableUsers,
//     mode,
//     onSubmit,
//     onCancel,
//     loading,
// }) => {
//     // Form state
//     const [teamName, setTeamName] = useState('');
//     const [description, setDescription] = useState('');
//     const [departmentId, setDepartmentId] = useState<number>(0);
//     const [managerId, setManagerId] = useState<number>(0);
//     const [selectedMemberIds, setSelectedMemberIds] = useState<number[]>([]);
//     const [effectiveTo, setEffectiveTo] = useState('');
//     const [isPrimaryManager, setIsPrimaryManager] = useState(false);
//     const [errors, setErrors] = useState<Record<string, string>>({});

//     // UI state
//     const [searchTerm, setSearchTerm] = useState('');
//     const [membersWithPrimary, setMembersWithPrimary] = useState<any[]>([]);
//     const [touchedFields, setTouchedFields] = useState<Record<string, boolean>>({});
//     const [isCheckingConflicts, setIsCheckingConflicts] = useState(false);
    
//     // Per-member tracking for replace
//     const [replacePrimaryForMembers, setReplacePrimaryForMembers] = useState<Set<number>>(new Set());
    
//     // Modal state
//     const [showConfirmModal, setShowConfirmModal] = useState(false);
//     const [pendingSubmitData, setPendingSubmitData] = useState<any>(null);
//     const [confirmDetails, setConfirmDetails] = useState<{ 
//         title: string; 
//         message: string; 
//         details: string[] 
//     }>({
//         title: '',
//         message: '',
//         details: []
//     });

//     const isViewMode = mode === 'view';
//     const isEditMode = mode === 'edit';

//     // Reset modal when form is cancelled or closed
//     useEffect(() => {
//         return () => {
//             setShowConfirmModal(false);
//             setPendingSubmitData(null);
//         };
//     }, []);

//     const getLevelNumberFromCode = (levelCode: string | null | undefined): number => {
//         if (!levelCode) return 0;
//         const match = String(levelCode).match(/\d+/);
//         return match ? parseInt(match[0]) : 0;
//     };

//     const filteredManagers = useMemo(() => {
//         if (!departmentId) return [];
//         return availableUsers.filter(user => {
//             const level = user.levelCode;
//             const isManagerLevel = level && ['L04', 'L05', 'L06'].includes(level);
//             const isSameDepartment = user.department?.id === departmentId;
//             return isManagerLevel && isSameDepartment;
//         });
//     }, [availableUsers, departmentId]);

//     const filteredMembers = useMemo(() => {
//         if (!departmentId || !managerId) return [];
        
//         const selectedManager = availableUsers.find(u => u.id === managerId);
//         if (!selectedManager) return [];
        
//         const managerLevelNumber = getLevelNumberFromCode(selectedManager.levelCode);
        
//         return availableUsers.filter(user => {
//             const isSameDepartment = user.department?.id === departmentId;
//             if (!isSameDepartment) return false;
//             if (user.id === managerId) return false;
            
//             const userLevelNumber = getLevelNumberFromCode(user.levelCode);
//             return userLevelNumber > managerLevelNumber;
//         });
//     }, [availableUsers, departmentId, managerId]);

//     // Load initial data for edit mode
//     useEffect(() => {
//         if (initialData && mode !== 'create') {
//             console.log("Loading initial data for edit:", initialData);
            
//             setTeamName(initialData.teamName || '');
//             setDescription(initialData.description || '');
//             setDepartmentId(initialData.departmentId || initialData.department?.id || 0);
//             setManagerId(initialData.manager?.id || 0);
//             setSelectedMemberIds(initialData.members?.map(m => m.id) || []);
            
//             if (initialData.effectiveTo) {
//                 const dateStr = initialData.effectiveTo.split('T')[0];
//                 setEffectiveTo(dateStr);
//             } else {
//                 setEffectiveTo('');
//             }
            
//             setIsPrimaryManager(initialData.isPrimaryManager === true);
//         }
//     }, [initialData, mode]);

//     // Check conflicts for both create and edit
//     useEffect(() => {
//         const checkConflicts = async () => {
//             if (selectedMemberIds.length === 0 || isViewMode) {
//                 setMembersWithPrimary([]);
//                 setReplacePrimaryForMembers(new Set());
//                 return;
//             }

//             // For create mode: only check if primary manager is enabled
//             if (!isEditMode && !isPrimaryManager) {
//                 setMembersWithPrimary([]);
//                 setReplacePrimaryForMembers(new Set());
//                 return;
//             }

//             setIsCheckingConflicts(true);
            
//             try {
//                 const conflicts = await teamAssignmentService.checkPrimaryManagers(selectedMemberIds, managerId);
//                 console.log("Conflicts found:", conflicts);
//                 setMembersWithPrimary(conflicts || []);
//                 setReplacePrimaryForMembers(new Set());
//             } catch (error) {
//                 console.error('Failed to check conflicts:', error);
//                 setMembersWithPrimary([]);
//             } finally {
//                 setIsCheckingConflicts(false);
//             }
//         };

//         const timeoutId = setTimeout(checkConflicts, 500);
//         return () => clearTimeout(timeoutId);
//     }, [selectedMemberIds, isViewMode, isPrimaryManager, managerId, isEditMode]);

//     const validate = () => {
//         const newErrors: Record<string, string> = {};
//         if (!teamName.trim()) newErrors.teamName = 'Team name is required';
//         if (!departmentId || departmentId === 0) newErrors.departmentId = 'Department is required';
//         if (!managerId || managerId === 0) newErrors.managerId = 'Manager is required';
        
//         if (!isEditMode && selectedMemberIds.length === 0) {
//             newErrors.members = 'At least one team member is required';
//         }
        
//         setErrors(newErrors);
//         return Object.keys(newErrors).length === 0;
//     };

//     const handleFieldBlur = (field: string) => {
//         setTouchedFields(prev => ({ ...prev, [field]: true }));
//     };

//     const toggleReplaceForMember = (memberId: number) => {
//         setReplacePrimaryForMembers(prev => {
//             const newSet = new Set(prev);
//             if (newSet.has(memberId)) {
//                 newSet.delete(memberId);
//             } else {
//                 newSet.add(memberId);
//             }
//             return newSet;
//         });
//     };

//     const selectAllToReplace = () => {
//         const conflictMemberIds = membersWithPrimary.map(m => m.memberId);
//         setReplacePrimaryForMembers(new Set(conflictMemberIds));
//     };

//     const clearAllToReplace = () => {
//         setReplacePrimaryForMembers(new Set());
//     };

//     const prepareFormData = (forceReplace: boolean = false, replaceIds: number[] = [], assignIds: number[] = [], skipIds: number[] = []) => {
//         return {
//             teamName: teamName.trim(),
//             description: description.trim() || undefined,
//             departmentId: departmentId,
//             departmentName: departments.find(d => d.id === departmentId)?.name,
//             managerId: managerId,
//             memberIds: selectedMemberIds,
//             effectiveTo: effectiveTo || null,
//             isPrimaryManager: isPrimaryManager,
//             forceReplacePrimary: forceReplace,
//             replaceMemberIds: replaceIds,
//             memberIdsToAssign: assignIds,
//             memberIdsToSkip: skipIds
//         };
//     };

//     // Show confirmation modal (only called from submit)
//     const showConfirmationModal = (title: string, message: string, details: string[], onConfirmData: any) => {
//         setConfirmDetails({ title, message, details });
//         setPendingSubmitData(onConfirmData);
//         setShowConfirmModal(true);
//     };

//     const handleSubmit = async (e: React.FormEvent) => {
//         e.preventDefault();

//         setTouchedFields({
//             teamName: true,
//             departmentId: true,
//             managerId: true,
//             members: true,
//         });

//         if (!validate()) return;

//         const managerName = filteredManagers.find(m => m.id === managerId)?.staffName || 'Manager';
//         const conflicts = membersWithPrimary;
//         const hasConflicts = conflicts.length > 0;

//         // ==================== EDIT MODE ====================
//         if (isEditMode) {
//             if (isPrimaryManager && hasConflicts) {
//                 const membersToReplace = Array.from(replacePrimaryForMembers);
//                 const membersWithConflictNotReplacing = conflicts.filter(m => !replacePrimaryForMembers.has(m.memberId));
                
//                 const replaceNames = membersToReplace.map(id => {
//                     const member = availableUsers.find(u => u.id === id);
//                     const conflict = conflicts.find(m => m.memberId === id);
//                     return `🔄 ${member?.staffName} → REPLACE ${conflict?.currentManagerName}`;
//                 });
                
//                 const skipNames = membersWithConflictNotReplacing.map(m => 
//                     `⏭️ ${m.memberName} → KEEPS ${m.currentManagerName}`
//                 );
                
//                 const detailsArray = [...replaceNames, ...skipNames];
                
//                 showConfirmationModal(
//                     'Update Primary Manager',
//                     `You are updating primary manager status to ${managerName}.`,
//                     detailsArray,
//                     {
//                         replaceMemberIds: membersToReplace,
//                         memberIdsToAssign: selectedMemberIds.filter(id => !conflicts.some(m => m.memberId === id)),
//                         memberIdsToSkip: membersWithConflictNotReplacing.map(m => m.memberId)
//                     }
//                 );
//             } else {
//                 const formData = prepareFormData(false, [], [], []);
//                 await onSubmit(formData);
//             }
//             return;
//         }

//         // ==================== CREATE MODE ====================
        
//         // Case 1: Not setting as primary manager
//         if (!isPrimaryManager) {
//             const formData = prepareFormData(false, [], [], []);
//             await onSubmit(formData);
//             return;
//         }

//         // Case 2: Setting as primary with NO conflicts
//         if (isPrimaryManager && !hasConflicts) {
//             const formData = prepareFormData(false, [], [], []);
//             await onSubmit(formData);
//             return;
//         }

//         // Case 3: Setting as primary WITH conflicts
//         if (isPrimaryManager && hasConflicts) {
//             const membersToReplace = Array.from(replacePrimaryForMembers);
//             const membersWithConflictNotReplacing = conflicts.filter(m => !replacePrimaryForMembers.has(m.memberId));
//             const membersWithoutConflict = selectedMemberIds.filter(id => !conflicts.some(m => m.memberId === id));
            
//             if (membersToReplace.length === 0) {
//                 setErrors({
//                     ...errors,
//                     members: 'Please select which employees should have their primary manager replaced'
//                 });
//                 return;
//             }
            
//             const replaceNames = membersToReplace.map(id => {
//                 const member = availableUsers.find(u => u.id === id);
//                 const conflict = conflicts.find(m => m.memberId === id);
//                 return `🔄 ${member?.staffName} → REPLACE ${conflict?.currentManagerName}`;
//             });
            
//             const assignNames = membersWithoutConflict.map(m => {
//                 const member = availableUsers.find(u => u.id === m);
//                 return `✅ ${member?.staffName} → ASSIGN as primary (no existing manager)`;
//             });
            
//             const skipNames = membersWithConflictNotReplacing.map(m => 
//                 `⏭️ ${m.memberName} → SKIP (keeps ${m.currentManagerName})`
//             );
            
//             const detailsArray = [...replaceNames, ...assignNames, ...skipNames];
            
//             showConfirmationModal(
//                 'Primary Manager Assignment',
//                 `Setting ${managerName} as primary manager for ${selectedMemberIds.length} team member(s).`,
//                 detailsArray,
//                 {
//                     replaceMemberIds: membersToReplace,
//                     memberIdsToAssign: membersWithoutConflict,
//                     memberIdsToSkip: membersWithConflictNotReplacing.map(m => m.memberId)
//                 }
//             );
//         }
//     };

//     const handleConfirmSubmit = async () => {
//         if (pendingSubmitData) {
//             const formData = prepareFormData(
//                 true,
//                 pendingSubmitData.replaceMemberIds,
//                 pendingSubmitData.memberIdsToAssign,
//                 pendingSubmitData.memberIdsToSkip
//             );
//             setShowConfirmModal(false);
//             setPendingSubmitData(null);
//             await onSubmit(formData);
//         }
//     };

//     const handleCancel = () => {
//         // Just close the form, no confirmation needed
//         setShowConfirmModal(false);
//         setPendingSubmitData(null);
//         onCancel();
//     };

//     const toggleMember = (memberId: number) => {
//         setSelectedMemberIds(prev =>
//             prev.includes(memberId) ? prev.filter(id => id !== memberId) : [...prev, memberId]
//         );
//         handleFieldBlur('members');
//         setReplacePrimaryForMembers(new Set());
//     };

//     const selectAllMembers = () => {
//         if (selectedMemberIds.length === filteredMembers.length) {
//             setSelectedMemberIds([]);
//         } else {
//             setSelectedMemberIds(filteredMembers.map(m => m.id));
//         }
//         handleFieldBlur('members');
//         setReplacePrimaryForMembers(new Set());
//     };

//     const clearAllMembers = () => {
//         setSelectedMemberIds([]);
//         handleFieldBlur('members');
//         setReplacePrimaryForMembers(new Set());
//     };

//     const hasPrimaryConflict = (memberId: number) => {
//         return membersWithPrimary.some(m => m.memberId === memberId);
//     };

//     const getConflictInfo = (memberId: number) => {
//         return membersWithPrimary.find(m => m.memberId === memberId);
//     };

//     const getManagerName = () => {
//         const manager = filteredManagers.find(m => m.id === managerId);
//         return manager?.staffName || 'Select Manager';
//     };

//     const getDepartmentName = () => {
//         const dept = departments.find(d => d.id === departmentId);
//         return dept?.name || 'Select Department';
//     };

//     const getMembersLevelLabel = () => {
//         const manager = availableUsers.find(u => u.id === managerId);
//         if (!manager) return '(Below manager level)';
//         const managerLevel = getLevelNumberFromCode(manager.levelCode);
//         return `(Level ${managerLevel + 1} and above)`;
//     };

//     // ==================== VIEW MODE ====================
//     if (isViewMode) {
//         return (
//             <div className="space-y-4">
//                 <div className="grid grid-cols-2 gap-4">
//                     <div><label className="text-xs text-gray-500">Team Name</label><p className="text-gray-900 font-medium">{teamName || '-'}</p></div>
//                     <div><label className="text-xs text-gray-500">Department</label><p className="text-gray-900">{getDepartmentName()}</p></div>
//                     <div><label className="text-xs text-gray-500">Manager</label><p className="text-gray-900">{getManagerName()}</p></div>
//                     <div><label className="text-xs text-gray-500">Primary Manager</label><p className="text-gray-900">{isPrimaryManager ? 'Yes' : 'No'}</p></div>
//                     <div><label className="text-xs text-gray-500">End Date</label><p className="text-gray-900">{effectiveTo || 'No end date'}</p></div>
//                 </div>
//                 <div>
//                     <label className="text-xs text-gray-500">Team Members ({selectedMemberIds.length})</label>
//                     <div className="mt-2 flex flex-wrap gap-2">
//                         {selectedMemberIds.map(id => {
//                             const member = availableUsers.find(u => u.id === id);
//                             return member ? (
//                                 <span key={id} className="inline-flex items-center gap-1 px-2 py-1 bg-blue-100 text-blue-700 rounded-md text-sm">
//                                     {member.staffName}
//                                 </span>
//                             ) : null;
//                         })}
//                     </div>
//                 </div>
//                 {description && <div><label className="text-xs text-gray-500">Description</label><p className="text-sm text-gray-600 mt-1">{description}</p></div>}
//             </div>
//         );
//     }

//     // ==================== CREATE/EDIT MODE ====================
//     return (
//         <>
//             <form onSubmit={handleSubmit} className="space-y-5">
//                 {/* Team Name */}
//                 <div>
//                     <label className="block text-sm font-medium text-gray-700 mb-1">Team Name <span className="text-red-500">*</span></label>
//                     <input 
//                         type="text" 
//                         value={teamName} 
//                         onChange={(e) => setTeamName(e.target.value)} 
//                         onBlur={() => handleFieldBlur('teamName')}
//                         className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 ${touchedFields.teamName && errors.teamName ? 'border-red-500' : 'border-gray-300'}`}
//                         placeholder="Enter team name" 
//                         disabled={loading} 
//                     />
//                     {touchedFields.teamName && errors.teamName && <p className="text-red-500 text-xs mt-1">{errors.teamName}</p>}
//                 </div>

//                 {/* Department */}
//                 <div>
//                     <label className="block text-sm font-medium text-gray-700 mb-1">Department <span className="text-red-500">*</span></label>
//                     <select 
//                         value={departmentId} 
//                         onChange={(e) => { 
//                             setDepartmentId(parseInt(e.target.value)); 
//                             setManagerId(0); 
//                             setSelectedMemberIds([]); 
//                             setReplacePrimaryForMembers(new Set());
//                             handleFieldBlur('departmentId'); 
//                         }}
//                         className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 ${touchedFields.departmentId && errors.departmentId ? 'border-red-500' : 'border-gray-300'}`} 
//                         disabled={loading}
//                     >
//                         <option value={0}>Select Department</option>
//                         {departments.map(dept => <option key={dept.id} value={dept.id}>{dept.name}</option>)}
//                     </select>
//                     {touchedFields.departmentId && errors.departmentId && <p className="text-red-500 text-xs mt-1">{errors.departmentId}</p>}
//                 </div>

//                 {/* Manager */}
//                 {departmentId > 0 && (
//                     <div>
//                         <label className="block text-sm font-medium text-gray-700 mb-1">Manager <span className="text-red-500">*</span><span className="text-xs text-gray-500 ml-2">(Level L04, L05, L06)</span></label>
//                         <select 
//                             value={managerId} 
//                             onChange={(e) => { 
//                                 setManagerId(parseInt(e.target.value)); 
//                                 setSelectedMemberIds([]);
//                                 setReplacePrimaryForMembers(new Set());
//                                 handleFieldBlur('managerId'); 
//                             }}
//                             className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 ${touchedFields.managerId && errors.managerId ? 'border-red-500' : 'border-gray-300'}`}
//                             disabled={loading || filteredManagers.length === 0}
//                         >
//                             <option value={0}>Select Manager</option>
//                             {filteredManagers.map(manager => <option key={manager.id} value={manager.id}>{manager.staffName} - {manager.staffNo} [{manager.levelCode}]</option>)}
//                         </select>
//                         {touchedFields.managerId && errors.managerId && <p className="text-red-500 text-xs mt-1">{errors.managerId}</p>}
//                     </div>
//                 )}

//                 {/* Primary Manager Checkbox */}
//                 {managerId > 0 && (
//                     <div className={`p-4 rounded-lg border ${isPrimaryManager ? 'bg-blue-50 border-blue-300' : 'bg-gray-50 border-gray-200'}`}>
//                         <label className="flex items-start gap-3 cursor-pointer">
//                             <input 
//                                 type="checkbox" 
//                                 checked={isPrimaryManager} 
//                                 onChange={(e) => setIsPrimaryManager(e.target.checked)} 
//                                 className="w-4 h-4 text-blue-600 rounded mt-0.5" 
//                                 disabled={loading} 
//                             />
//                             <div>
//                                 <span className="text-sm font-medium text-gray-900">Set as Primary/Direct Manager</span>
//                                 <p className="text-xs text-gray-500 mt-0.5">
//                                     {isEditMode 
//                                         ? "Update primary manager status for team members"
//                                         : "This manager will be the primary reporting manager for selected members."
//                                     }
//                                 </p>
//                             </div>
//                         </label>
//                     </div>
//                 )}

//                 {/* Start Date */}
//                 <div>
//                     <label className="block text-sm font-medium text-gray-700 mb-1">Start Date <span className="text-red-500">*</span></label>
//                     <input 
//                         type="date" 
//                         value={new Date().toISOString().split('T')[0]} 
//                         className="w-full px-3 py-2 border border-gray-300 rounded-lg" 
//                         disabled 
//                     />
//                     <p className="text-xs text-gray-500 mt-1">Auto-set to today's date</p>
//                 </div>

//                 {/* End Date */}
//                 <div>
//                     <label className="block text-sm font-medium text-gray-700 mb-1">End Date (Optional)</label>
//                     <input 
//                         type="date" 
//                         value={effectiveTo} 
//                         onChange={(e) => setEffectiveTo(e.target.value)} 
//                         className="w-full px-3 py-2 border border-gray-300 rounded-lg" 
//                         min={new Date().toISOString().split('T')[0]} 
//                     />
//                 </div>

//                 {/* Team Members */}
//                 {managerId > 0 && (
//                     <div>
//                         <div className="flex justify-between items-center mb-2">
//                             <label className="text-sm font-medium text-gray-700">
//                                 Team Members {!isEditMode && <span className="text-red-500">*</span>}
//                                 <span className="text-xs text-gray-500 ml-2">{getMembersLevelLabel()}</span>
//                             </label>
//                             <div className="flex gap-2">
//                                 {membersWithPrimary.length > 0 && isPrimaryManager && (
//                                     <>
//                                         <button type="button" onClick={selectAllToReplace} className="text-xs text-orange-600 hover:text-orange-700">Replace All</button>
//                                         <button type="button" onClick={clearAllToReplace} className="text-xs text-gray-500 hover:text-gray-600">Clear Replace</button>
//                                     </>
//                                 )}
//                                 {selectedMemberIds.length > 0 && (
//                                     <button type="button" onClick={clearAllMembers} className="text-xs text-red-500 hover:text-red-600">Clear</button>
//                                 )}
//                                 {filteredMembers.length > 0 && (
//                                     <button type="button" onClick={selectAllMembers} className="text-xs text-blue-600 hover:text-blue-700">
//                                         {selectedMemberIds.length === filteredMembers.length && filteredMembers.length > 0 ? 'Deselect All' : 'Select All'}
//                                     </button>
//                                 )}
//                             </div>
//                         </div>

//                         {/* Search */}
//                         <input 
//                             type="text" 
//                             placeholder="Search members by name or staff ID..." 
//                             value={searchTerm} 
//                             onChange={(e) => setSearchTerm(e.target.value)} 
//                             className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg mb-3" 
//                             disabled={loading} 
//                         />

//                         {/* Member List */}
//                         <div className={`border rounded-lg max-h-80 overflow-y-auto ${touchedFields.members && errors.members ? 'border-red-500' : 'border-gray-300'}`}>
//                             {filteredMembers.length === 0 ? (
//                                 <div className="p-4 text-center text-gray-500 text-sm">
//                                     {managerId ? 'No members found below this manager' : 'Select a manager first'}
//                                 </div>
//                             ) : (
//                                 filteredMembers
//                                     .filter(m => searchTerm === '' || m.staffName.toLowerCase().includes(searchTerm.toLowerCase()) || m.staffNo.toLowerCase().includes(searchTerm.toLowerCase()))
//                                     .map(member => {
//                                         const isSelected = selectedMemberIds.includes(member.id);
//                                         const hasPrimary = hasPrimaryConflict(member.id);
//                                         const conflictInfo = getConflictInfo(member.id);
//                                         const isReplaceSelected = replacePrimaryForMembers.has(member.id);
                                        
//                                         return (
//                                             <div key={member.id} className={`border-b border-gray-100 last:border-b-0 ${isSelected ? 'bg-blue-50' : 'hover:bg-gray-50'}`}>
//                                                 <label className="flex items-center gap-3 p-3 cursor-pointer">
//                                                     <input 
//                                                         type="checkbox" 
//                                                         checked={isSelected} 
//                                                         onChange={() => toggleMember(member.id)} 
//                                                         className="w-4 h-4 text-blue-600 rounded" 
//                                                         disabled={loading} 
//                                                     />
//                                                     <div className="flex-1">
//                                                         <div className="flex justify-between items-center">
//                                                             <span className="text-sm font-medium text-gray-900">{member.staffName}</span>
//                                                             <div className="flex gap-2">
//                                                                 <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">{member.levelCode || 'No Level'}</span>
//                                                                 {hasPrimary && (
//                                                                     <span className="text-xs bg-yellow-100 text-yellow-700 px-2 py-0.5 rounded-full">Has Primary</span>
//                                                                 )}
//                                                             </div>
//                                                         </div>
//                                                         <p className="text-xs text-gray-500">{member.staffNo} • {member.position?.name || 'Staff'}</p>
//                                                         {member.department && <p className="text-xs text-gray-400">{member.department.name}</p>}
//                                                     </div>
//                                                 </label>
                                                
//                                                 {/* Replace checkbox for members with existing primary manager */}
//                                                 {isSelected && hasPrimary && isPrimaryManager && (
//                                                     <div className="px-3 pb-3 pl-10">
//                                                         <label className="flex items-center gap-2 cursor-pointer">
//                                                             <input 
//                                                                 type="checkbox" 
//                                                                 checked={isReplaceSelected} 
//                                                                 onChange={() => toggleReplaceForMember(member.id)} 
//                                                                 className="w-3.5 h-3.5 text-orange-600 rounded" 
//                                                                 disabled={loading} 
//                                                             />
//                                                             <span className="text-xs text-orange-700">
//                                                                 Replace existing primary manager ({conflictInfo?.currentManagerName})
//                                                             </span>
//                                                         </label>
//                                                     </div>
//                                                 )}
                                                
//                                                 {/* Info for selected members without conflict */}
//                                                 {isSelected && !hasPrimary && isPrimaryManager && (
//                                                     <div className="px-3 pb-3 pl-10">
//                                                         <span className="text-xs text-green-600">✅ Will be assigned as new primary (no existing manager)</span>
//                                                     </div>
//                                                 )}
//                                             </div>
//                                         );
//                                     })
//                             )}
//                         </div>

//                         <div className="flex justify-between items-center mt-2">
//                             <p className="text-xs text-gray-500">Selected: <strong>{selectedMemberIds.length}</strong> members</p>
//                             {isPrimaryManager && membersWithPrimary.length > 0 && (
//                                 <p className="text-xs text-orange-600">
//                                     ⚠️ {membersWithPrimary.length} have existing managers - {replacePrimaryForMembers.size} selected to replace
//                                 </p>
//                             )}
//                         </div>
//                         {touchedFields.members && errors.members && <p className="text-red-500 text-xs mt-1">{errors.members}</p>}
//                     </div>
//                 )}

//                 {/* Description */}
//                 <div>
//                     <label className="block text-sm font-medium text-gray-700 mb-1">Description (Optional)</label>
//                     <textarea 
//                         value={description} 
//                         onChange={(e) => setDescription(e.target.value)} 
//                         rows={3} 
//                         className="w-full px-3 py-2 border border-gray-200 rounded-lg resize-none" 
//                         placeholder="Describe the team's purpose, goals, or any additional information..." 
//                         disabled={loading} 
//                     />
//                 </div>

//                 {/* Buttons */}
//                 <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
//                     <button 
//                         type="button" 
//                         onClick={handleCancel} 
//                         className="px-4 py-2 bg-white text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 font-medium" 
//                         disabled={loading}
//                     >
//                         Cancel
//                     </button>
//                     <button 
//                         type="submit" 
//                         disabled={loading || isCheckingConflicts} 
//                         className="px-5 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium shadow-sm disabled:opacity-50"
//                     >
//                         {loading ? (mode === 'create' ? 'Creating...' : 'Saving...') : (mode === 'create' ? 'Create Team' : 'Save Changes')}
//                     </button>
//                 </div>
//             </form>

//             {/* Confirm Modal - Only shows on submit, not on cancel */}
//             <ConfirmationModal
//                 isOpen={showConfirmModal}
//                 title={confirmDetails.title}
//                 message={confirmDetails.message}
//                 details={confirmDetails.details}
//                 onConfirm={handleConfirmSubmit}
//                 onCancel={() => {
//                     setShowConfirmModal(false);
//                     setPendingSubmitData(null);
//                 }}
//                 confirmText="Confirm"
//                 cancelText="Cancel"
//                 confirmVariant="warning"
//                 isLoading={loading}
//             />
//         </>
//     );
// };

// export default TeamAssignmentForm;









// import React, { useState, useEffect, useMemo } from 'react';
// import type { TeamAssignment, UserListDTO, Department } from '../types/teamAssignmentTypes';
// import { teamAssignmentService } from '../services/teamAssignmentService';
// import ConfirmationModal from './ConfirmationModal';

// interface TeamAssignmentFormProps {
//     initialData?: TeamAssignment | null;
//     departments: Department[];
//     availableUsers: UserListDTO[];
//     mode: 'create' | 'edit' | 'view';
//     onSubmit: (data: any) => Promise<void>;
//     onCancel: () => void;
//     loading: boolean;
// }

// const TeamAssignmentForm: React.FC<TeamAssignmentFormProps> = ({
//     initialData,
//     departments,
//     availableUsers,
//     mode,
//     onSubmit,
//     onCancel,
//     loading,
// }) => {
//     // Form state
//     const [teamName, setTeamName] = useState('');
//     const [description, setDescription] = useState('');
//     const [departmentId, setDepartmentId] = useState<number>(0);
//     const [managerId, setManagerId] = useState<number>(0);
//     const [selectedMemberIds, setSelectedMemberIds] = useState<number[]>([]);
//     const [effectiveTo, setEffectiveTo] = useState('');
//     const [isPrimaryManager, setIsPrimaryManager] = useState(false);
//     const [errors, setErrors] = useState<Record<string, string>>({});

//     // UI state
//     const [searchTerm, setSearchTerm] = useState('');
//     const [membersWithPrimary, setMembersWithPrimary] = useState<any[]>([]);
//     const [touchedFields, setTouchedFields] = useState<Record<string, boolean>>({});
//     const [isCheckingConflicts, setIsCheckingConflicts] = useState(false);
    
//     // Per-member tracking for replace
//     const [replacePrimaryForMembers, setReplacePrimaryForMembers] = useState<Set<number>>(new Set());
    
//     // Modal state
//     const [showConfirmModal, setShowConfirmModal] = useState(false);
//     const [pendingSubmitData, setPendingSubmitData] = useState<any>(null);
//     const [confirmDetails, setConfirmDetails] = useState<{ 
//         title: string; 
//         message: string; 
//         details: string[] 
//     }>({
//         title: '',
//         message: '',
//         details: []
//     });

//     const isViewMode = mode === 'view';
//     const isEditMode = mode === 'edit';

//     // Reset modal when form is cancelled or closed
//     useEffect(() => {
//         return () => {
//             setShowConfirmModal(false);
//             setPendingSubmitData(null);
//         };
//     }, []);

//     const getLevelNumberFromCode = (levelCode: string | null | undefined): number => {
//         if (!levelCode) return 0;
//         const match = String(levelCode).match(/\d+/);
//         return match ? parseInt(match[0]) : 0;
//     };

//     const filteredManagers = useMemo(() => {
//         if (!departmentId) return [];
//         return availableUsers.filter(user => {
//             const level = user.levelCode;
//             const isManagerLevel = level && ['L04', 'L05', 'L06'].includes(level);
//             const isSameDepartment = user.department?.id === departmentId;
//             return isManagerLevel && isSameDepartment;
//         });
//     }, [availableUsers, departmentId]);

//     const filteredMembers = useMemo(() => {
//         if (!departmentId || !managerId) return [];
        
//         const selectedManager = availableUsers.find(u => u.id === managerId);
//         if (!selectedManager) return [];
        
//         const managerLevelNumber = getLevelNumberFromCode(selectedManager.levelCode);
        
//         return availableUsers.filter(user => {
//             const isSameDepartment = user.department?.id === departmentId;
//             if (!isSameDepartment) return false;
//             if (user.id === managerId) return false;
            
//             const userLevelNumber = getLevelNumberFromCode(user.levelCode);
//             return userLevelNumber > managerLevelNumber;
//         });
//     }, [availableUsers, departmentId, managerId]);

//     // Load initial data for edit mode
//     useEffect(() => {
//         if (initialData && mode !== 'create') {
//             console.log("Loading initial data for edit:", initialData);
            
//             setTeamName(initialData.teamName || '');
//             setDescription(initialData.description || '');
//             setDepartmentId(initialData.departmentId || initialData.department?.id || 0);
//             setManagerId(initialData.manager?.id || 0);
//             setSelectedMemberIds(initialData.members?.map(m => m.id) || []);
            
//             if (initialData.effectiveTo) {
//                 const dateStr = initialData.effectiveTo.split('T')[0];
//                 setEffectiveTo(dateStr);
//             } else {
//                 setEffectiveTo('');
//             }
            
//             setIsPrimaryManager(initialData.isPrimaryManager === true);
//         }
//     }, [initialData, mode]);

//     // When members are selected or manager changes, auto-initialize replacePrimaryForMembers
// useEffect(() => {
//     if (isPrimaryManager && selectedMemberIds.length > 0 && membersWithPrimary.length > 0) {
//         const newReplaceSet = new Set<number>();
        
//         selectedMemberIds.forEach(memberId => {
//             const conflictInfo = getConflictInfo(memberId);
//             const isAlreadyCurrentManager = conflictInfo?.currentManagerId === managerId;
            
//             // Auto-select replace checkbox for members already managed by current manager
//             if (isAlreadyCurrentManager && !replacePrimaryForMembers.has(memberId)) {
//                 newReplaceSet.add(memberId);
//             }
//         });
        
//         if (newReplaceSet.size > 0) {
//             setReplacePrimaryForMembers(prev => new Set([...prev, ...newReplaceSet]));
//         }
//     }
// }, [selectedMemberIds, membersWithPrimary, managerId, isPrimaryManager]);
//     // Check conflicts for both create and edit
//     useEffect(() => {
//         const checkConflicts = async () => {
//             if (selectedMemberIds.length === 0 || isViewMode) {
//                 setMembersWithPrimary([]);
//                 setReplacePrimaryForMembers(new Set());
//                 return;
//             }

//             // For create mode: only check if primary manager is enabled
//             if (!isEditMode && !isPrimaryManager) {
//                 setMembersWithPrimary([]);
//                 setReplacePrimaryForMembers(new Set());
//                 return;
//             }

//             setIsCheckingConflicts(true);
            
//             try {
//                 const conflicts = await teamAssignmentService.checkPrimaryManagers(selectedMemberIds, managerId);
//                 console.log("Conflicts found:", conflicts);
//                 setMembersWithPrimary(conflicts || []);
//                 setReplacePrimaryForMembers(new Set());
//             } catch (error) {
//                 console.error('Failed to check conflicts:', error);
//                 setMembersWithPrimary([]);
//             } finally {
//                 setIsCheckingConflicts(false);
//             }
//         };

//         const timeoutId = setTimeout(checkConflicts, 500);
//         return () => clearTimeout(timeoutId);
//     }, [selectedMemberIds, isViewMode, isPrimaryManager, managerId, isEditMode]);

//     const validate = () => {
//         const newErrors: Record<string, string> = {};
//         if (!teamName.trim()) newErrors.teamName = 'Team name is required';
//         if (!departmentId || departmentId === 0) newErrors.departmentId = 'Department is required';
//         if (!managerId || managerId === 0) newErrors.managerId = 'Manager is required';
        
//         if (!isEditMode && selectedMemberIds.length === 0) {
//             newErrors.members = 'At least one team member is required';
//         }
        
//         setErrors(newErrors);
//         return Object.keys(newErrors).length === 0;
//     };

//     const handleFieldBlur = (field: string) => {
//         setTouchedFields(prev => ({ ...prev, [field]: true }));
//     };

//     const toggleReplaceForMember = (memberId: number) => {
//     setReplacePrimaryForMembers(prev => {
//         const newSet = new Set(prev);
//         const conflictInfo = getConflictInfo(memberId);
//         const isAlreadyCurrentManager = conflictInfo?.currentManagerId === managerId;
        
//         if (newSet.has(memberId)) {
//             // If removing from set
//             newSet.delete(memberId);
//         } else {
//             // If adding to set
//             newSet.add(memberId);
//         }
        
//         return newSet;
//     });
// };

//     const selectAllToReplace = () => {
//         const conflictMemberIds = membersWithPrimary.map(m => m.memberId);
//         setReplacePrimaryForMembers(new Set(conflictMemberIds));
//     };

//     const clearAllToReplace = () => {
//         setReplacePrimaryForMembers(new Set());
//     };

//     const prepareFormData = (forceReplace: boolean = false, replaceIds: number[] = [], assignIds: number[] = [], skipIds: number[] = []) => {
//         return {
//             teamName: teamName.trim(),
//             description: description.trim() || undefined,
//             departmentId: departmentId,
//             departmentName: departments.find(d => d.id === departmentId)?.name,
//             managerId: managerId,
//             memberIds: selectedMemberIds,
//             effectiveTo: effectiveTo || null,
//             isPrimaryManager: isPrimaryManager,
//             forceReplacePrimary: forceReplace,
//             replaceMemberIds: replaceIds,
//             memberIdsToAssign: assignIds,
//             memberIdsToSkip: skipIds
//         };
//     };

//     // Show confirmation modal (only called from submit)
//     const showConfirmationModal = (title: string, message: string, details: string[], onConfirmData: any) => {
//         setConfirmDetails({ title, message, details });
//         setPendingSubmitData(onConfirmData);
//         setShowConfirmModal(true);
//     };

//     const handleSubmit = async (e: React.FormEvent) => {
//         e.preventDefault();

//         setTouchedFields({
//             teamName: true,
//             departmentId: true,
//             managerId: true,
//             members: true,
//         });

//         if (!validate()) return;

//         const managerName = filteredManagers.find(m => m.id === managerId)?.staffName || 'Manager';
//         const conflicts = membersWithPrimary;
//         const hasConflicts = conflicts.length > 0;

//         // ==================== EDIT MODE ====================
//         if (isEditMode) {
//             if (isPrimaryManager && hasConflicts) {
//                 const membersToReplace = Array.from(replacePrimaryForMembers);
//                 const membersWithConflictNotReplacing = conflicts.filter(m => !replacePrimaryForMembers.has(m.memberId));
                
//                 const replaceNames = membersToReplace.map(id => {
//                     const member = availableUsers.find(u => u.id === id);
//                     const conflict = conflicts.find(m => m.memberId === id);
//                     return `🔄 ${member?.staffName} → REPLACE ${conflict?.currentManagerName}`;
//                 });
                
//                 const skipNames = membersWithConflictNotReplacing.map(m => 
//                     `⏭️ ${m.memberName} → KEEPS ${m.currentManagerName}`
//                 );
                
//                 const detailsArray = [...replaceNames, ...skipNames];
                
//                 showConfirmationModal(
//                     'Update Primary Manager',
//                     `You are updating primary manager status to ${managerName}.`,
//                     detailsArray,
//                     {
//                         replaceMemberIds: membersToReplace,
//                         memberIdsToAssign: selectedMemberIds.filter(id => !conflicts.some(m => m.memberId === id)),
//                         memberIdsToSkip: membersWithConflictNotReplacing.map(m => m.memberId)
//                     }
//                 );
//             } else {
//                 const formData = prepareFormData(false, [], [], []);
//                 await onSubmit(formData);
//             }
//             return;
//         }

//         // ==================== CREATE MODE ====================
        
//         // Case 1: Not setting as primary manager
//         if (!isPrimaryManager) {
//             const formData = prepareFormData(false, [], [], []);
//             await onSubmit(formData);
//             return;
//         }

//         // Case 2: Setting as primary with NO conflicts
//         if (isPrimaryManager && !hasConflicts) {
//             const formData = prepareFormData(false, [], [], []);
//             await onSubmit(formData);
//             return;
//         }

//         // Case 3: Setting as primary WITH conflicts
//         if (isPrimaryManager && hasConflicts) {
//             const membersToReplace = Array.from(replacePrimaryForMembers);
//             const membersWithConflictNotReplacing = conflicts.filter(m => !replacePrimaryForMembers.has(m.memberId));
//             const membersWithoutConflict = selectedMemberIds.filter(id => !conflicts.some(m => m.memberId === id));
            
//             if (membersToReplace.length === 0) {
//                 setErrors({
//                     ...errors,
//                     members: 'Please select which employees should have their primary manager replaced'
//                 });
//                 return;
//             }
            
//             const replaceNames = membersToReplace.map(id => {
//                 const member = availableUsers.find(u => u.id === id);
//                 const conflict = conflicts.find(m => m.memberId === id);
//                 return `🔄 ${member?.staffName} → REPLACE ${conflict?.currentManagerName}`;
//             });
            
//             const assignNames = membersWithoutConflict.map(m => {
//                 const member = availableUsers.find(u => u.id === m);
//                 return `✅ ${member?.staffName} → ASSIGN as primary (no existing manager)`;
//             });
            
//             const skipNames = membersWithConflictNotReplacing.map(m => 
//                 `⏭️ ${m.memberName} → SKIP (keeps ${m.currentManagerName})`
//             );
            
//             const detailsArray = [...replaceNames, ...assignNames, ...skipNames];
            
//             showConfirmationModal(
//                 'Primary Manager Assignment',
//                 `Setting ${managerName} as primary manager for ${selectedMemberIds.length} team member(s).`,
//                 detailsArray,
//                 {
//                     replaceMemberIds: membersToReplace,
//                     memberIdsToAssign: membersWithoutConflict,
//                     memberIdsToSkip: membersWithConflictNotReplacing.map(m => m.memberId)
//                 }
//             );
//         }
//     };

//     const handleConfirmSubmit = async () => {
//         if (pendingSubmitData) {
//             const formData = prepareFormData(
//                 true,
//                 pendingSubmitData.replaceMemberIds,
//                 pendingSubmitData.memberIdsToAssign,
//                 pendingSubmitData.memberIdsToSkip
//             );
//             setShowConfirmModal(false);
//             setPendingSubmitData(null);
//             await onSubmit(formData);
//         }
//     };

//     const handleCancel = () => {
//         // Just close the form, no confirmation needed
//         setShowConfirmModal(false);
//         setPendingSubmitData(null);
//         onCancel();
//     };

//     const toggleMember = (memberId: number) => {
//         setSelectedMemberIds(prev =>
//             prev.includes(memberId) ? prev.filter(id => id !== memberId) : [...prev, memberId]
//         );
//         handleFieldBlur('members');
//         setReplacePrimaryForMembers(new Set());
//     };

//     const selectAllMembers = () => {
//         if (selectedMemberIds.length === filteredMembers.length) {
//             setSelectedMemberIds([]);
//         } else {
//             setSelectedMemberIds(filteredMembers.map(m => m.id));
//         }
//         handleFieldBlur('members');
//         setReplacePrimaryForMembers(new Set());
//     };

//     const clearAllMembers = () => {
//         setSelectedMemberIds([]);
//         handleFieldBlur('members');
//         setReplacePrimaryForMembers(new Set());
//     };

//     const hasPrimaryConflict = (memberId: number) => {
//         return membersWithPrimary.some(m => m.memberId === memberId);
//     };

//     const getConflictInfo = (memberId: number) => {
//         return membersWithPrimary.find(m => m.memberId === memberId);
//     };

//     const getManagerName = () => {
//         const manager = filteredManagers.find(m => m.id === managerId);
//         return manager?.staffName || 'Select Manager';
//     };

//     const getDepartmentName = () => {
//         const dept = departments.find(d => d.id === departmentId);
//         return dept?.name || 'Select Department';
//     };

//     const getMembersLevelLabel = () => {
//         const manager = availableUsers.find(u => u.id === managerId);
//         if (!manager) return '(Below manager level)';
//         const managerLevel = getLevelNumberFromCode(manager.levelCode);
//         return `(Level ${managerLevel + 1} and above)`;
//     };

//     // ==================== VIEW MODE ====================
//     if (isViewMode) {
//         return (
//             <div className="space-y-4">
//                 <div className="grid grid-cols-2 gap-4">
//                     <div><label className="text-xs text-gray-500">Team Name</label><p className="text-gray-900 font-medium">{teamName || '-'}</p></div>
//                     <div><label className="text-xs text-gray-500">Department</label><p className="text-gray-900">{getDepartmentName()}</p></div>
//                     <div><label className="text-xs text-gray-500">Manager</label><p className="text-gray-900">{getManagerName()}</p></div>
//                     <div><label className="text-xs text-gray-500">Primary Manager</label><p className="text-gray-900">{isPrimaryManager ? 'Yes' : 'No'}</p></div>
//                     <div><label className="text-xs text-gray-500">End Date</label><p className="text-gray-900">{effectiveTo || 'No end date'}</p></div>
//                 </div>
//                 <div>
//                     <label className="text-xs text-gray-500">Team Members ({selectedMemberIds.length})</label>
//                     <div className="mt-2 flex flex-wrap gap-2">
//                         {selectedMemberIds.map(id => {
//                             const member = availableUsers.find(u => u.id === id);
//                             return member ? (
//                                 <span key={id} className="inline-flex items-center gap-1 px-2 py-1 bg-blue-100 text-blue-700 rounded-md text-sm">
//                                     {member.staffName}
//                                 </span>
//                             ) : null;
//                         })}
//                     </div>
//                 </div>
//                 {description && <div><label className="text-xs text-gray-500">Description</label><p className="text-sm text-gray-600 mt-1">{description}</p></div>}
//             </div>
//         );
//     }

//     // ==================== CREATE/EDIT MODE ====================
//     return (
//         <>
//             <form onSubmit={handleSubmit} className="space-y-5">
//                 {/* Team Name */}
//                 <div>
//                     <label className="block text-sm font-medium text-gray-700 mb-1">Team Name <span className="text-red-500">*</span></label>
//                     <input 
//                         type="text" 
//                         value={teamName} 
//                         onChange={(e) => setTeamName(e.target.value)} 
//                         onBlur={() => handleFieldBlur('teamName')}
//                         className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 ${touchedFields.teamName && errors.teamName ? 'border-red-500' : 'border-gray-300'}`}
//                         placeholder="Enter team name" 
//                         disabled={loading} 
//                     />
//                     {touchedFields.teamName && errors.teamName && <p className="text-red-500 text-xs mt-1">{errors.teamName}</p>}
//                 </div>

//                 {/* Department */}
//                 <div>
//                     <label className="block text-sm font-medium text-gray-700 mb-1">Department <span className="text-red-500">*</span></label>
//                     <select 
//                         value={departmentId} 
//                         onChange={(e) => { 
//                             setDepartmentId(parseInt(e.target.value)); 
//                             setManagerId(0); 
//                             setSelectedMemberIds([]); 
//                             setReplacePrimaryForMembers(new Set());
//                             handleFieldBlur('departmentId'); 
//                         }}
//                         className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 ${touchedFields.departmentId && errors.departmentId ? 'border-red-500' : 'border-gray-300'}`} 
//                         disabled={loading}
//                     >
//                         <option value={0}>Select Department</option>
//                         {departments.map(dept => <option key={dept.id} value={dept.id}>{dept.name}</option>)}
//                     </select>
//                     {touchedFields.departmentId && errors.departmentId && <p className="text-red-500 text-xs mt-1">{errors.departmentId}</p>}
//                 </div>

//                 {/* Manager */}
//                 {departmentId > 0 && (
//                     <div>
//                         <label className="block text-sm font-medium text-gray-700 mb-1">Manager <span className="text-red-500">*</span><span className="text-xs text-gray-500 ml-2">(Level L04, L05, L06)</span></label>
//                         <select 
//                             value={managerId} 
//                             onChange={(e) => { 
//                                 setManagerId(parseInt(e.target.value)); 
//                                 setSelectedMemberIds([]);
//                                 setReplacePrimaryForMembers(new Set());
//                                 handleFieldBlur('managerId'); 
//                             }}
//                             className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 ${touchedFields.managerId && errors.managerId ? 'border-red-500' : 'border-gray-300'}`}
//                             disabled={loading || filteredManagers.length === 0}
//                         >
//                             <option value={0}>Select Manager</option>
//                             {filteredManagers.map(manager => <option key={manager.id} value={manager.id}>{manager.staffName} - {manager.staffNo} [{manager.levelCode}]</option>)}
//                         </select>
//                         {touchedFields.managerId && errors.managerId && <p className="text-red-500 text-xs mt-1">{errors.managerId}</p>}
//                     </div>
//                 )}

//                 {/* Primary Manager Checkbox */}
//                 {managerId > 0 && (
//                     <div className={`p-4 rounded-lg border ${isPrimaryManager ? 'bg-blue-50 border-blue-300' : 'bg-gray-50 border-gray-200'}`}>
//                         <label className="flex items-start gap-3 cursor-pointer">
//                             <input 
//                                 type="checkbox" 
//                                 checked={isPrimaryManager} 
//                                 onChange={(e) => setIsPrimaryManager(e.target.checked)} 
//                                 className="w-4 h-4 text-blue-600 rounded mt-0.5" 
//                                 disabled={loading} 
//                             />
//                             <div>
//                                 <span className="text-sm font-medium text-gray-900">Set as Primary/Direct Manager</span>
//                                 <p className="text-xs text-gray-500 mt-0.5">
//                                     {isEditMode 
//                                         ? "Update primary manager status for team members"
//                                         : "This manager will be the primary reporting manager for selected members."
//                                     }
//                                 </p>
//                             </div>
//                         </label>
//                     </div>
//                 )}

//                 {/* Start Date */}
//                 <div>
//                     <label className="block text-sm font-medium text-gray-700 mb-1">Start Date <span className="text-red-500">*</span></label>
//                     <input 
//                         type="date" 
//                         value={new Date().toISOString().split('T')[0]} 
//                         className="w-full px-3 py-2 border border-gray-300 rounded-lg" 
//                         disabled 
//                     />
//                     <p className="text-xs text-gray-500 mt-1">Auto-set to today's date</p>
//                 </div>

//                 {/* End Date */}
//                 <div>
//                     <label className="block text-sm font-medium text-gray-700 mb-1">End Date (Optional)</label>
//                     <input 
//                         type="date" 
//                         value={effectiveTo} 
//                         onChange={(e) => setEffectiveTo(e.target.value)} 
//                         className="w-full px-3 py-2 border border-gray-300 rounded-lg" 
//                         min={new Date().toISOString().split('T')[0]} 
//                     />
//                 </div>

//                 {/* Team Members */}
//                 {managerId > 0 && (
//                     <div>
//                         <div className="flex justify-between items-center mb-2">
//                             <label className="text-sm font-medium text-gray-700">
//                                 Team Members {!isEditMode && <span className="text-red-500">*</span>}
//                                 <span className="text-xs text-gray-500 ml-2">{getMembersLevelLabel()}</span>
//                             </label>
//                             <div className="flex gap-2">
//                                 {membersWithPrimary.length > 0 && isPrimaryManager && (
//                                     <>
//                                         <button type="button" onClick={selectAllToReplace} className="text-xs text-orange-600 hover:text-orange-700">Replace All</button>
//                                         <button type="button" onClick={clearAllToReplace} className="text-xs text-gray-500 hover:text-gray-600">Clear Replace</button>
//                                     </>
//                                 )}
//                                 {selectedMemberIds.length > 0 && (
//                                     <button type="button" onClick={clearAllMembers} className="text-xs text-red-500 hover:text-red-600">Clear</button>
//                                 )}
//                                 {filteredMembers.length > 0 && (
//                                     <button type="button" onClick={selectAllMembers} className="text-xs text-blue-600 hover:text-blue-700">
//                                         {selectedMemberIds.length === filteredMembers.length && filteredMembers.length > 0 ? 'Deselect All' : 'Select All'}
//                                     </button>
//                                 )}
//                             </div>
//                         </div>

//                         {/* Search */}
//                         <input 
//                             type="text" 
//                             placeholder="Search members by name or staff ID..." 
//                             value={searchTerm} 
//                             onChange={(e) => setSearchTerm(e.target.value)} 
//                             className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg mb-3" 
//                             disabled={loading} 
//                         />

//                         {/* Member List */}
//                         {/* Member List */}
// <div className={`border rounded-lg max-h-80 overflow-y-auto ${touchedFields.members && errors.members ? 'border-red-500' : 'border-gray-300'}`}>
//     {filteredMembers.length === 0 ? (
//         <div className="p-4 text-center text-gray-500 text-sm">
//             {managerId ? 'No members found below this manager' : 'Select a manager first'}
//         </div>
//     ) : (
//         filteredMembers
//             .filter(m => searchTerm === '' || 
//                 m.staffName.toLowerCase().includes(searchTerm.toLowerCase()) || 
//                 m.staffNo.toLowerCase().includes(searchTerm.toLowerCase()))
//             .map(member => {
//                 const isSelected = selectedMemberIds.includes(member.id);
//                 const hasPrimary = hasPrimaryConflict(member.id);
//                 const conflictInfo = getConflictInfo(member.id);
                
//                 // Check if current manager is already the selected manager
//                 const isAlreadyCurrentManager = conflictInfo?.currentManagerId === managerId;
                
//                 // For members already managed by current manager, the replace checkbox should be auto-selected
//                 // But user can still uncheck it
//                 const shouldReplace = isAlreadyCurrentManager 
//                     ? (replacePrimaryForMembers.has(member.id) ? replacePrimaryForMembers.has(member.id) : true)  // Default to true
//                     : replacePrimaryForMembers.has(member.id);
                
//                 // Auto-select the replace checkbox for members already managed by current manager
//                 // But only if the member is selected and we haven't explicitly set a value yet
//                 const isReplaceAutoSelected = isSelected && isAlreadyCurrentManager && !replacePrimaryForMembers.has(member.id);
                
//                 return (
//                     <div key={member.id} className={`border-b border-gray-100 last:border-b-0 ${isSelected ? 'bg-blue-50' : 'hover:bg-gray-50'}`}>
//                         <label className="flex items-center gap-3 p-3 cursor-pointer">
//                             <input 
//                                 type="checkbox" 
//                                 checked={isSelected} 
//                                 onChange={() => toggleMember(member.id)} 
//                                 className="w-4 h-4 text-blue-600 rounded" 
//                                 disabled={loading} 
//                             />
//                             <div className="flex-1">
//                                 <div className="flex justify-between items-center">
//                                     <span className="text-sm font-medium text-gray-900">{member.staffName}</span>
//                                     <div className="flex gap-2">
//                                         <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">
//                                             {member.levelCode || 'No Level'}
//                                         </span>
//                                         {hasPrimary && (
//                                             <span className={`text-xs px-2 py-0.5 rounded-full ${
//                                                 isAlreadyCurrentManager 
//                                                     ? 'bg-green-100 text-green-700' 
//                                                     : 'bg-yellow-100 text-yellow-700'
//                                             }`}>
//                                                 {isAlreadyCurrentManager ? 'Current Manager ✓' : 'Has Other Manager'}
//                                             </span>
//                                         )}
//                                     </div>
//                                 </div>
//                                 <p className="text-xs text-gray-500">{member.staffNo} • {member.position?.name || 'Staff'}</p>
//                                 {member.department && <p className="text-xs text-gray-400">{member.department.name}</p>}
//                             </div>
//                         </label>
                        
//                         {/* Show current manager info */}
//                         {hasPrimary && conflictInfo && (
//                             <div className="px-3 pb-2 pl-10">
//                                 <div className="flex items-center gap-2 text-xs">
//                                     <svg className="w-3.5 h-3.5 text-orange-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                                         <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
//                                     </svg>
//                                     <span className="text-gray-600">
//                                         Current Primary Manager: 
//                                         <strong className={`ml-1 ${isAlreadyCurrentManager ? 'text-green-700' : 'text-orange-700'}`}>
//                                             {conflictInfo.currentManagerName}
//                                         </strong>
//                                     </span>
//                                 </div>
//                             </div>
//                         )}
                        
//                         {/* Show "No primary manager" for selected members without conflict */}
//                         {isSelected && !hasPrimary && isPrimaryManager && (
//                             <div className="px-3 pb-3 pl-10">
//                                 <span className="text-xs text-green-600">
//                                     ✅ No existing primary manager - will be assigned to {getManagerName()}
//                                 </span>
//                             </div>
//                         )}
                        
//                         {/* Replace checkbox - ALWAYS show when member is selected AND isPrimaryManager is true */}
//                         {isSelected && hasPrimary && isPrimaryManager && (
//                             <div className="px-3 pb-3 pl-10">
//                                 <label className="flex items-center gap-2 cursor-pointer">
//                                     <input 
//                                         type="checkbox" 
//                                         checked={shouldReplace || isReplaceAutoSelected}
//                                         onChange={() => toggleReplaceForMember(member.id)} 
//                                         className="w-3.5 h-3.5 text-orange-600 rounded" 
//                                         disabled={loading}
//                                     />
//                                     <span className="text-xs text-orange-700">
//                                         {isAlreadyCurrentManager 
//                                             ? `Keep ${getManagerName()} as primary manager (currently assigned)`
//                                             : `Replace existing primary manager (${conflictInfo?.currentManagerName}) with ${getManagerName()}`
//                                         }
//                                     </span>
//                                 </label>
//                                 {isAlreadyCurrentManager && !shouldReplace && !isReplaceAutoSelected && (
//                                     <div className="mt-1 text-xs text-red-600">
//                                         ⚠️ This will remove {getManagerName()} as primary manager for {member.staffName}
//                                     </div>
//                                 )}
//                             </div>
//                         )}
                        
//                         {/* Replacement confirmation */}
//                         {isSelected && hasPrimary && (shouldReplace || isReplaceAutoSelected) && !isAlreadyCurrentManager && (
//                             <div className="px-3 pb-3 pl-10">
//                                 <span className="text-xs text-blue-600">
//                                     🔄 Will replace {conflictInfo?.currentManagerName} with {getManagerName()}
//                                 </span>
//                             </div>
//                         )}
                        
//                         {/* Keep confirmation for already managed members */}
//                         {isSelected && hasPrimary && (shouldReplace || isReplaceAutoSelected) && isAlreadyCurrentManager && (
//                             <div className="px-3 pb-3 pl-10">
//                                 <span className="text-xs text-green-600">
//                                     ✅ Will keep {getManagerName()} as primary manager
//                                 </span>
//                             </div>
//                         )}
                        
//                         {/* Uncheck warning for already managed members */}
//                         {isSelected && hasPrimary && !shouldReplace && !isReplaceAutoSelected && isAlreadyCurrentManager && (
//                             <div className="px-3 pb-3 pl-10">
//                                 <span className="text-xs text-red-600">
//                                     ❌ Will REMOVE {getManagerName()} as primary manager
//                                 </span>
//                             </div>
//                         )}
//                     </div>
//                 );
//             })
//     )}
// </div>

//                         {/* <div className="flex justify-between items-center mt-2">
//                             <p className="text-xs text-gray-500">Selected: <strong>{selectedMemberIds.length}</strong> members</p>
//                             {isPrimaryManager && membersWithPrimary.length > 0 && (
//                                 <p className="text-xs text-orange-600">
//                                     ⚠️ {membersWithPrimary.length} have existing managers - {replacePrimaryForMembers.size} selected to replace
//                                 </p>
//                             )}
//                         </div> */}
//                         <div className="flex justify-between items-center mt-2">
//     <p className="text-xs text-gray-500">
//         Selected: <strong>{selectedMemberIds.length}</strong> members
//     </p>
//     {isPrimaryManager && (
//         <div className="text-right">
//             {membersWithPrimary.length > 0 && (
//                 <p className="text-xs text-orange-600">
//                     ⚠️ {membersWithPrimary.filter(m => m.currentManagerId !== managerId).length} have other managers
//                 </p>
//             )}
//             {/* Show summary of what will happen */}
//             {selectedMemberIds.length > 0 && (
//                 <p className="text-xs text-gray-500 mt-1">
//                     {(() => {
//                         let willReplace = 0;
//                         let willKeep = 0;
//                         let willRemove = 0;
//                         let willAssign = 0;
                        
//                         selectedMemberIds.forEach(id => {
//                             const conflict = getConflictInfo(id);
//                             const isAlreadyCurrentManager = conflict?.currentManagerId === managerId;
//                             const isReplaceSelected = replacePrimaryForMembers.has(id);
                            
//                             if (!conflict) {
//                                 willAssign++;
//                             } else if (isAlreadyCurrentManager) {
//                                 if (isReplaceSelected) {
//                                     willKeep++;
//                                 } else {
//                                     willRemove++;
//                                 }
//                             } else {
//                                 if (isReplaceSelected) {
//                                     willReplace++;
//                                 }
//                                 // Skip case - not tracked in summary
//                             }
//                         });
                        
//                         const parts = [];
//                         if (willAssign > 0) parts.push(`${willAssign} new assignments`);
//                         if (willKeep > 0) parts.push(`${willKeep} will keep current manager`);
//                         if (willReplace > 0) parts.push(`${willReplace} replacements`);
//                         if (willRemove > 0) parts.push(`${willRemove} will be REMOVED from current manager`);
                        
//                         return parts.length > 0 ? `Action: ${parts.join(', ')}` : 'No changes pending';
//                     })()}
//                 </p>
//             )}
//         </div>
//     )}
// </div>
//                         {touchedFields.members && errors.members && <p className="text-red-500 text-xs mt-1">{errors.members}</p>}
//                     </div>
//                 )}

//                 {/* Description */}
//                 <div>
//                     <label className="block text-sm font-medium text-gray-700 mb-1">Description (Optional)</label>
//                     <textarea 
//                         value={description} 
//                         onChange={(e) => setDescription(e.target.value)} 
//                         rows={3} 
//                         className="w-full px-3 py-2 border border-gray-200 rounded-lg resize-none" 
//                         placeholder="Describe the team's purpose, goals, or any additional information..." 
//                         disabled={loading} 
//                     />
//                 </div>

//                 {/* Buttons */}
//                 <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
//                     <button 
//                         type="button" 
//                         onClick={handleCancel} 
//                         className="px-4 py-2 bg-white text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 font-medium" 
//                         disabled={loading}
//                     >
//                         Cancel
//                     </button>
//                     <button 
//                         type="submit" 
//                         disabled={loading || isCheckingConflicts} 
//                         className="px-5 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium shadow-sm disabled:opacity-50"
//                     >
//                         {loading ? (mode === 'create' ? 'Creating...' : 'Saving...') : (mode === 'create' ? 'Create Team' : 'Save Changes')}
//                     </button>
//                 </div>
//             </form>

//             {/* Confirm Modal - Only shows on submit, not on cancel */}
//             <ConfirmationModal
//                 isOpen={showConfirmModal}
//                 title={confirmDetails.title}
//                 message={confirmDetails.message}
//                 details={confirmDetails.details}
//                 onConfirm={handleConfirmSubmit}
//                 onCancel={() => {
//                     setShowConfirmModal(false);
//                     setPendingSubmitData(null);
//                 }}
//                 confirmText="Confirm"
//                 cancelText="Cancel"
//                 confirmVariant="warning"
//                 isLoading={loading}
//             />
//         </>
//     );
// };

// export default TeamAssignmentForm;

import React, { useState, useEffect, useMemo } from 'react';
import type { TeamAssignment, UserListDTO, Department } from '../types/teamAssignmentTypes';
import { teamAssignmentService } from '../services/teamAssignmentService';
import ConfirmationModal from './ConfirmationModal';

interface TeamAssignmentFormProps {
    initialData?: TeamAssignment | null;
    departments: Department[];
    availableUsers: UserListDTO[];
    mode: 'create' | 'edit' | 'view';
    onSubmit: (data: any) => Promise<void>;
    onCancel: () => void;
    loading: boolean;
}

const TeamAssignmentForm: React.FC<TeamAssignmentFormProps> = ({
    initialData,
    departments,
    availableUsers,
    mode,
    onSubmit,
    onCancel,
    loading,
}) => {
    // Form state
    const [teamName, setTeamName] = useState('');
    const [description, setDescription] = useState('');
    const [departmentId, setDepartmentId] = useState<number>(0);
    const [managerId, setManagerId] = useState<number>(0);
    const [selectedMemberIds, setSelectedMemberIds] = useState<number[]>([]);
    const [effectiveTo, setEffectiveTo] = useState('');
    const [isPrimaryManager, setIsPrimaryManager] = useState(false);
    const [errors, setErrors] = useState<Record<string, string>>({});

    // UI state
    const [searchTerm, setSearchTerm] = useState('');
    const [membersWithPrimary, setMembersWithPrimary] = useState<any[]>([]);
    const [touchedFields, setTouchedFields] = useState<Record<string, boolean>>({});
    const [isCheckingConflicts, setIsCheckingConflicts] = useState(false);
    
    // Per-member tracking for replace
    const [replacePrimaryForMembers, setReplacePrimaryForMembers] = useState<Set<number>>(new Set());
    
    // Modal state
    const [showConfirmModal, setShowConfirmModal] = useState(false);
    const [pendingSubmitData, setPendingSubmitData] = useState<any>(null);
    const [confirmDetails, setConfirmDetails] = useState<{ 
        title: string; 
        message: string; 
        details: string[] 
    }>({
        title: '',
        message: '',
        details: []
    });

    const isViewMode = mode === 'view';
    const isEditMode = mode === 'edit';

    // Reset modal when form is cancelled or closed
    useEffect(() => {
        return () => {
            setShowConfirmModal(false);
            setPendingSubmitData(null);
        };
    }, []);

    const getLevelNumberFromCode = (levelCode: string | null | undefined): number => {
        if (!levelCode) return 0;
        const match = String(levelCode).match(/\d+/);
        return match ? parseInt(match[0]) : 0;
    };

    const filteredManagers = useMemo(() => {
        if (!departmentId) return [];
        return availableUsers.filter(user => {
            const level = user.levelCode;
            const isManagerLevel = level && ['L04', 'L05', 'L06'].includes(level);
            const isSameDepartment = user.department?.id === departmentId;
            return isManagerLevel && isSameDepartment;
        });
    }, [availableUsers, departmentId]);

    const filteredMembers = useMemo(() => {
        if (!departmentId || !managerId) return [];
        
        const selectedManager = availableUsers.find(u => u.id === managerId);
        if (!selectedManager) return [];
        
        const managerLevelNumber = getLevelNumberFromCode(selectedManager.levelCode);
        
        return availableUsers.filter(user => {
            const isSameDepartment = user.department?.id === departmentId;
            if (!isSameDepartment) return false;
            if (user.id === managerId) return false;
            
            const userLevelNumber = getLevelNumberFromCode(user.levelCode);
            return userLevelNumber > managerLevelNumber;
        });
    }, [availableUsers, departmentId, managerId]);

    const getConflictInfo = (memberId: number) => {
        return membersWithPrimary.find(m => m.memberId === memberId);
    };

    // Load initial data for edit mode
    useEffect(() => {
        if (initialData && mode !== 'create') {
            console.log("Loading initial data for edit:", initialData);
            
            setTeamName(initialData.teamName || '');
            setDescription(initialData.description || '');
            setDepartmentId(initialData.departmentId || initialData.department?.id || 0);
            setManagerId(initialData.manager?.id || 0);
            setSelectedMemberIds(initialData.members?.map(m => m.id) || []);
            
            if (initialData.effectiveTo) {
                const dateStr = initialData.effectiveTo.split('T')[0];
                setEffectiveTo(dateStr);
            } else {
                setEffectiveTo('');
            }
            
            setIsPrimaryManager(initialData.isPrimaryManager === true);
        }
    }, [initialData, mode]);

    // Check conflicts for both create and edit
    useEffect(() => {
        const checkConflicts = async () => {
            if (selectedMemberIds.length === 0 || isViewMode) {
                setMembersWithPrimary([]);
                setReplacePrimaryForMembers(new Set());
                return;
            }

            // For create mode: only check if primary manager is enabled
            if (!isEditMode && !isPrimaryManager) {
                setMembersWithPrimary([]);
                setReplacePrimaryForMembers(new Set());
                return;
            }

            setIsCheckingConflicts(true);
            
            try {
                const conflicts = await teamAssignmentService.checkPrimaryManagers(selectedMemberIds, managerId);
                console.log("Conflicts found:", conflicts);
                setMembersWithPrimary(conflicts || []);
                setReplacePrimaryForMembers(new Set());
            } catch (error) {
                console.error('Failed to check conflicts:', error);
                setMembersWithPrimary([]);
            } finally {
                setIsCheckingConflicts(false);
            }
        };

        const timeoutId = setTimeout(checkConflicts, 500);
        return () => clearTimeout(timeoutId);
    }, [selectedMemberIds, isViewMode, isPrimaryManager, managerId, isEditMode]);

    // Auto-initialize replace checkboxes ONLY ONCE when conflicts are first loaded
useEffect(() => {
    if (isPrimaryManager && selectedMemberIds.length > 0 && membersWithPrimary.length > 0 && replacePrimaryForMembers.size === 0) {
        const newReplaceSet = new Set<number>();
        
        selectedMemberIds.forEach(memberId => {
            const conflictInfo = getConflictInfo(memberId);
            const isAlreadyCurrentManager = conflictInfo?.currentManagerId === managerId;
            
            // Auto-select ONLY for members already managed by current manager
            if (isAlreadyCurrentManager) {
                newReplaceSet.add(memberId);
            }
        });
        
        if (newReplaceSet.size > 0) {
            setReplacePrimaryForMembers(newReplaceSet); // Set directly, don't merge
        }
    }
}, [membersWithPrimary]); // Only run when membersWithPrimary changes (conflicts loaded)
    // Clean up replacePrimaryForMembers when members are deselected
    // Clean up replacePrimaryForMembers when members are deselected (KEEP THIS)
useEffect(() => {
    if (replacePrimaryForMembers.size > 0) {
        const validMembers = new Set(selectedMemberIds);
        const toRemove: number[] = [];
        
        replacePrimaryForMembers.forEach(memberId => {
            if (!validMembers.has(memberId)) {
                toRemove.push(memberId);
            }
        });
        
        if (toRemove.length > 0) {
            setReplacePrimaryForMembers(prev => {
                const updated = new Set(prev);
                toRemove.forEach(id => updated.delete(id));
                return updated;
            });
        }
    }
}, [selectedMemberIds]);

    const validate = () => {
        const newErrors: Record<string, string> = {};
        if (!teamName.trim()) newErrors.teamName = 'Team name is required';
        if (!departmentId || departmentId === 0) newErrors.departmentId = 'Department is required';
        if (!managerId || managerId === 0) newErrors.managerId = 'Manager is required';
        
        if (!isEditMode && selectedMemberIds.length === 0) {
            newErrors.members = 'At least one team member is required';
        }
        
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleFieldBlur = (field: string) => {
        setTouchedFields(prev => ({ ...prev, [field]: true }));
    };

    const toggleReplaceForMember = (memberId: number) => {
        setReplacePrimaryForMembers(prev => {
            const newSet = new Set(prev);
            if (newSet.has(memberId)) {
                newSet.delete(memberId);
            } else {
                newSet.add(memberId);
            }
            return newSet;
        });
    };

    const selectAllToReplace = () => {
        const conflictMemberIds = membersWithPrimary.map(m => m.memberId);
        setReplacePrimaryForMembers(new Set(conflictMemberIds));
    };

    const clearAllToReplace = () => {
        setReplacePrimaryForMembers(new Set());
    };

    const prepareFormData = (forceReplace: boolean = false, replaceIds: number[] = [], assignIds: number[] = [], skipIds: number[] = []) => {
        return {
            teamName: teamName.trim(),
            description: description.trim() || undefined,
            departmentId: departmentId,
            departmentName: departments.find(d => d.id === departmentId)?.name,
            managerId: managerId,
            memberIds: selectedMemberIds,
            effectiveTo: effectiveTo || null,
            isPrimaryManager: isPrimaryManager,
            forceReplacePrimary: forceReplace,
            replaceMemberIds: replaceIds,
            memberIdsToAssign: assignIds,
            memberIdsToSkip: skipIds
        };
    };

    // Show confirmation modal (only called from submit)
    const showConfirmationModal = (title: string, message: string, details: string[], onConfirmData: any) => {
        setConfirmDetails({ title, message, details });
        setPendingSubmitData(onConfirmData);
        setShowConfirmModal(true);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        setTouchedFields({
            teamName: true,
            departmentId: true,
            managerId: true,
            members: true,
        });

        if (!validate()) return;

        const managerName = filteredManagers.find(m => m.id === managerId)?.staffName || 'Manager';
        const conflicts = membersWithPrimary;
        const hasConflicts = conflicts.length > 0;

        // ==================== EDIT MODE ====================
        if (isEditMode) {
            if (isPrimaryManager && hasConflicts) {
                const membersToReplace = Array.from(replacePrimaryForMembers);
                const membersWithConflictNotReplacing = conflicts.filter(m => !replacePrimaryForMembers.has(m.memberId));
                
                const replaceNames = membersToReplace.map(id => {
                    const member = availableUsers.find(u => u.id === id);
                    const conflict = conflicts.find(m => m.memberId === id);
                    return `🔄 ${member?.staffName} → REPLACE ${conflict?.currentManagerName}`;
                });
                
                const skipNames = membersWithConflictNotReplacing.map(m => 
                    `⏭️ ${m.memberName} → KEEPS ${m.currentManagerName}`
                );
                
                const detailsArray = [...replaceNames, ...skipNames];
                
                showConfirmationModal(
                    'Update Primary Manager',
                    `You are updating primary manager status to ${managerName}.`,
                    detailsArray,
                    {
                        replaceMemberIds: membersToReplace,
                        memberIdsToAssign: selectedMemberIds.filter(id => !conflicts.some(m => m.memberId === id)),
                        memberIdsToSkip: membersWithConflictNotReplacing.map(m => m.memberId)
                    }
                );
            } else {
                const formData = prepareFormData(false, [], [], []);
                await onSubmit(formData);
            }
            return;
        }

        // ==================== CREATE MODE ====================
        
        // Case 1: Not setting as primary manager
        if (!isPrimaryManager) {
            const formData = prepareFormData(false, [], [], []);
            await onSubmit(formData);
            return;
        }

        // Case 2: Setting as primary with NO conflicts
        if (isPrimaryManager && !hasConflicts) {
            const formData = prepareFormData(false, [], [], []);
            await onSubmit(formData);
            return;
        }

        // Case 3: Setting as primary WITH conflicts
        if (isPrimaryManager && hasConflicts) {
            const membersToReplace = Array.from(replacePrimaryForMembers);
            const membersWithConflictNotReplacing = conflicts.filter(m => !replacePrimaryForMembers.has(m.memberId));
            const membersWithoutConflict = selectedMemberIds.filter(id => !conflicts.some(m => m.memberId === id));
            
            if (membersToReplace.length === 0) {
                setErrors({
                    ...errors,
                    members: 'Please select which employees should have their primary manager replaced'
                });
                return;
            }
            
            const replaceNames = membersToReplace.map(id => {
                const member = availableUsers.find(u => u.id === id);
                const conflict = conflicts.find(m => m.memberId === id);
                return `🔄 ${member?.staffName} → REPLACE ${conflict?.currentManagerName}`;
            });
            
            const assignNames = membersWithoutConflict.map(m => {
                const member = availableUsers.find(u => u.id === m);
                return `✅ ${member?.staffName} → ASSIGN as primary (no existing manager)`;
            });
            
            const skipNames = membersWithConflictNotReplacing.map(m => 
                `⏭️ ${m.memberName} → SKIP (keeps ${m.currentManagerName})`
            );
            
            const detailsArray = [...replaceNames, ...assignNames, ...skipNames];
            
            showConfirmationModal(
                'Primary Manager Assignment',
                `Setting ${managerName} as primary manager for ${selectedMemberIds.length} team member(s).`,
                detailsArray,
                {
                    replaceMemberIds: membersToReplace,
                    memberIdsToAssign: membersWithoutConflict,
                    memberIdsToSkip: membersWithConflictNotReplacing.map(m => m.memberId)
                }
            );
        }
    };

    const handleConfirmSubmit = async () => {
        if (pendingSubmitData) {
            const formData = prepareFormData(
                true,
                pendingSubmitData.replaceMemberIds,
                pendingSubmitData.memberIdsToAssign,
                pendingSubmitData.memberIdsToSkip
            );
            setShowConfirmModal(false);
            setPendingSubmitData(null);
            await onSubmit(formData);
        }
    };

    const handleCancel = () => {
        setShowConfirmModal(false);
        setPendingSubmitData(null);
        onCancel();
    };

    const toggleMember = (memberId: number) => {
        setSelectedMemberIds(prev =>
            prev.includes(memberId) ? prev.filter(id => id !== memberId) : [...prev, memberId]
        );
        handleFieldBlur('members');
    };

    const selectAllMembers = () => {
        if (selectedMemberIds.length === filteredMembers.length) {
            setSelectedMemberIds([]);
        } else {
            setSelectedMemberIds(filteredMembers.map(m => m.id));
        }
        handleFieldBlur('members');
    };

    const clearAllMembers = () => {
        setSelectedMemberIds([]);
        handleFieldBlur('members');
    };

    const hasPrimaryConflict = (memberId: number) => {
        return membersWithPrimary.some(m => m.memberId === memberId);
    };

    const getManagerName = () => {
        const manager = filteredManagers.find(m => m.id === managerId);
        return manager?.staffName || 'Select Manager';
    };

    const getDepartmentName = () => {
        const dept = departments.find(d => d.id === departmentId);
        return dept?.name || 'Select Department';
    };

    const getMembersLevelLabel = () => {
        const manager = availableUsers.find(u => u.id === managerId);
        if (!manager) return '(Below manager level)';
        const managerLevel = getLevelNumberFromCode(manager.levelCode);
        return `(Level ${managerLevel + 1} and above)`;
    };

    // ==================== VIEW MODE ====================
    if (isViewMode) {
        return (
            <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                    <div><label className="text-xs text-gray-500">Team Name</label><p className="text-gray-900 font-medium">{teamName || '-'}</p></div>
                    <div><label className="text-xs text-gray-500">Department</label><p className="text-gray-900">{getDepartmentName()}</p></div>
                    <div><label className="text-xs text-gray-500">Manager</label><p className="text-gray-900">{getManagerName()}</p></div>
                    <div><label className="text-xs text-gray-500">Primary Manager</label><p className="text-gray-900">{isPrimaryManager ? 'Yes' : 'No'}</p></div>
                    <div><label className="text-xs text-gray-500">End Date</label><p className="text-gray-900">{effectiveTo || 'No end date'}</p></div>
                </div>
                <div>
                    <label className="text-xs text-gray-500">Team Members ({selectedMemberIds.length})</label>
                    <div className="mt-2 flex flex-wrap gap-2">
                        {selectedMemberIds.map(id => {
                            const member = availableUsers.find(u => u.id === id);
                            return member ? (
                                <span key={id} className="inline-flex items-center gap-1 px-2 py-1 bg-blue-100 text-blue-700 rounded-md text-sm">
                                    {member.staffName}
                                </span>
                            ) : null;
                        })}
                    </div>
                </div>
                {description && <div><label className="text-xs text-gray-500">Description</label><p className="text-sm text-gray-600 mt-1">{description}</p></div>}
            </div>
        );
    }

    // ==================== CREATE/EDIT MODE ====================
    return (
        <>
            <form onSubmit={handleSubmit} className="space-y-5">
                {/* Team Name */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Team Name <span className="text-red-500">*</span></label>
                    <input 
                        type="text" 
                        value={teamName} 
                        onChange={(e) => setTeamName(e.target.value)} 
                        onBlur={() => handleFieldBlur('teamName')}
                        className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 ${touchedFields.teamName && errors.teamName ? 'border-red-500' : 'border-gray-300'}`}
                        placeholder="Enter team name" 
                        disabled={loading} 
                    />
                    {touchedFields.teamName && errors.teamName && <p className="text-red-500 text-xs mt-1">{errors.teamName}</p>}
                </div>

                {/* Department */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Department <span className="text-red-500">*</span></label>
                    <select 
                        value={departmentId} 
                        onChange={(e) => { 
                            setDepartmentId(parseInt(e.target.value)); 
                            setManagerId(0); 
                            setSelectedMemberIds([]); 
                            setReplacePrimaryForMembers(new Set());
                            handleFieldBlur('departmentId'); 
                        }}
                        className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 ${touchedFields.departmentId && errors.departmentId ? 'border-red-500' : 'border-gray-300'}`} 
                        disabled={loading}
                    >
                        <option value={0}>Select Department</option>
                        {departments.map(dept => <option key={dept.id} value={dept.id}>{dept.name}</option>)}
                    </select>
                    {touchedFields.departmentId && errors.departmentId && <p className="text-red-500 text-xs mt-1">{errors.departmentId}</p>}
                </div>

                {/* Manager */}
                {departmentId > 0 && (
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Manager <span className="text-red-500">*</span><span className="text-xs text-gray-500 ml-2">(Level L04, L05, L06)</span></label>
                        <select 
                            value={managerId} 
                            onChange={(e) => { 
                                setManagerId(parseInt(e.target.value)); 
                                setSelectedMemberIds([]);
                                setReplacePrimaryForMembers(new Set());
                                handleFieldBlur('managerId'); 
                            }}
                            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 ${touchedFields.managerId && errors.managerId ? 'border-red-500' : 'border-gray-300'}`}
                            disabled={loading || filteredManagers.length === 0}
                        >
                            <option value={0}>Select Manager</option>
                            {filteredManagers.map(manager => <option key={manager.id} value={manager.id}>{manager.staffName} - {manager.staffNo} [{manager.levelCode}]</option>)}
                        </select>
                        {touchedFields.managerId && errors.managerId && <p className="text-red-500 text-xs mt-1">{errors.managerId}</p>}
                    </div>
                )}

                {/* Primary Manager Checkbox */}
                {managerId > 0 && (
                    <div className={`p-4 rounded-lg border ${isPrimaryManager ? 'bg-blue-50 border-blue-300' : 'bg-gray-50 border-gray-200'}`}>
                        <label className="flex items-start gap-3 cursor-pointer">
                            <input 
                                type="checkbox" 
                                checked={isPrimaryManager} 
                                onChange={(e) => {
                                    setIsPrimaryManager(e.target.checked);
                                    if (!e.target.checked) {
                                        setReplacePrimaryForMembers(new Set());
                                    }
                                }} 
                                className="w-4 h-4 text-blue-600 rounded mt-0.5" 
                                disabled={loading} 
                            />
                            <div>
                                <span className="text-sm font-medium text-gray-900">Set as Primary/Direct Manager</span>
                                <p className="text-xs text-gray-500 mt-0.5">
                                    {isEditMode 
                                        ? "Update primary manager status for team members"
                                        : "This manager will be the primary reporting manager for selected members."
                                    }
                                </p>
                            </div>
                        </label>
                    </div>
                )}

                {/* Start Date */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Start Date <span className="text-red-500">*</span></label>
                    <input 
                        type="date" 
                        value={new Date().toISOString().split('T')[0]} 
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg" 
                        disabled 
                    />
                    <p className="text-xs text-gray-500 mt-1">Auto-set to today's date</p>
                </div>

                {/* End Date */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">End Date (Optional)</label>
                    <input 
                        type="date" 
                        value={effectiveTo} 
                        onChange={(e) => setEffectiveTo(e.target.value)} 
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg" 
                        min={new Date().toISOString().split('T')[0]} 
                    />
                </div>

                {/* Team Members */}
                {managerId > 0 && (
                    <div>
                        <div className="flex justify-between items-center mb-2">
                            <label className="text-sm font-medium text-gray-700">
                                Team Members {!isEditMode && <span className="text-red-500">*</span>}
                                <span className="text-xs text-gray-500 ml-2">{getMembersLevelLabel()}</span>
                            </label>
                            <div className="flex gap-2">
                                {membersWithPrimary.length > 0 && isPrimaryManager && (
                                    <>
                                        <button type="button" onClick={selectAllToReplace} className="text-xs text-orange-600 hover:text-orange-700">Replace All</button>
                                        <button type="button" onClick={clearAllToReplace} className="text-xs text-gray-500 hover:text-gray-600">Clear Replace</button>
                                    </>
                                )}
                                {selectedMemberIds.length > 0 && (
                                    <button type="button" onClick={clearAllMembers} className="text-xs text-red-500 hover:text-red-600">Clear</button>
                                )}
                                {filteredMembers.length > 0 && (
                                    <button type="button" onClick={selectAllMembers} className="text-xs text-blue-600 hover:text-blue-700">
                                        {selectedMemberIds.length === filteredMembers.length && filteredMembers.length > 0 ? 'Deselect All' : 'Select All'}
                                    </button>
                                )}
                            </div>
                        </div>

                        {/* Search */}
                        <input 
                            type="text" 
                            placeholder="Search members by name or staff ID..." 
                            value={searchTerm} 
                            onChange={(e) => setSearchTerm(e.target.value)} 
                            className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg mb-3" 
                            disabled={loading} 
                        />

                        {/* Member List */}
                        <div className={`border rounded-lg max-h-80 overflow-y-auto ${touchedFields.members && errors.members ? 'border-red-500' : 'border-gray-300'}`}>
                            {filteredMembers.length === 0 ? (
                                <div className="p-4 text-center text-gray-500 text-sm">
                                    {managerId ? 'No members found below this manager' : 'Select a manager first'}
                                </div>
                            ) : (
                                filteredMembers
                                    .filter(m => searchTerm === '' || 
                                        m.staffName.toLowerCase().includes(searchTerm.toLowerCase()) || 
                                        m.staffNo.toLowerCase().includes(searchTerm.toLowerCase()))
                                    .map(member => {
                                        const isSelected = selectedMemberIds.includes(member.id);
                                        const hasPrimary = hasPrimaryConflict(member.id);
                                        const conflictInfo = getConflictInfo(member.id);
                                        
                                        // Check if current manager is already the selected manager
                                        const isAlreadyCurrentManager = conflictInfo?.currentManagerId === managerId;
                                        
                                        // For members already managed by current manager, the replace checkbox should be auto-selected
                                      // Simple normal checkbox behavior - just check the Set
const shouldReplace = replacePrimaryForMembers.has(member.id);
                                        
                                        const isReplaceAutoSelected = isSelected && isAlreadyCurrentManager && !replacePrimaryForMembers.has(member.id);
                                        
                                        return (
                                            <div key={member.id} className={`border-b border-gray-100 last:border-b-0 ${isSelected ? 'bg-blue-50' : 'hover:bg-gray-50'}`}>
                                                <label className="flex items-center gap-3 p-3 cursor-pointer">
                                                    <input 
                                                        type="checkbox" 
                                                        checked={isSelected} 
                                                        onChange={() => toggleMember(member.id)} 
                                                        className="w-4 h-4 text-blue-600 rounded" 
                                                        disabled={loading} 
                                                    />
                                                    <div className="flex-1">
                                                        <div className="flex justify-between items-center">
                                                            <span className="text-sm font-medium text-gray-900">{member.staffName}</span>
                                                            <div className="flex gap-2">
                                                                <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">
                                                                    {member.levelCode || 'No Level'}
                                                                </span>
                                                                {hasPrimary && (
                                                                    <span className={`text-xs px-2 py-0.5 rounded-full ${
                                                                        isAlreadyCurrentManager 
                                                                            ? 'bg-green-100 text-green-700' 
                                                                            : 'bg-yellow-100 text-yellow-700'
                                                                    }`}>
                                                                        {isAlreadyCurrentManager ? 'Current Manager ✓' : 'Has Other Manager'}
                                                                    </span>
                                                                )}
                                                            </div>
                                                        </div>
                                                        <p className="text-xs text-gray-500">{member.staffNo} • {member.position?.name || 'Staff'}</p>
                                                        {member.department && <p className="text-xs text-gray-400">{member.department.name}</p>}
                                                    </div>
                                                </label>
                                                
                                                {/* Show current manager info */}
                                                {hasPrimary && conflictInfo && (
                                                    <div className="px-3 pb-2 pl-10">
                                                        <div className="flex items-center gap-2 text-xs">
                                                            <svg className="w-3.5 h-3.5 text-orange-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                                            </svg>
                                                            <span className="text-gray-600">
                                                                Current Primary Manager: 
                                                                <strong className={`ml-1 ${isAlreadyCurrentManager ? 'text-green-700' : 'text-orange-700'}`}>
                                                                    {conflictInfo.currentManagerName}
                                                                </strong>
                                                            </span>
                                                        </div>
                                                    </div>
                                                )}
                                                
                                                {/* Show "No primary manager" for selected members without conflict */}
                                                {isSelected && !hasPrimary && isPrimaryManager && (
                                                    <div className="px-3 pb-3 pl-10">
                                                        <span className="text-xs text-green-600">
                                                            ✅ No existing primary manager - will be assigned to {getManagerName()}
                                                        </span>
                                                    </div>
                                                )}
                                                
                                                {/* Replace checkbox - ALWAYS show when member is selected AND isPrimaryManager is true */}
                                                {isSelected && hasPrimary && isPrimaryManager && (
                                                    <div className="px-3 pb-3 pl-10">
                                                        <label className="flex items-center gap-2 cursor-pointer">
                                                            <input 
    type="checkbox" 
    checked={shouldReplace}
    onChange={() => toggleReplaceForMember(member.id)} 
    className="w-3.5 h-3.5 text-orange-600 rounded" 
    disabled={loading}
/>
                                                            <span className="text-xs text-orange-700">
                                                                {isAlreadyCurrentManager 
                                                                    ? `Keep ${getManagerName()} as primary manager (currently assigned)`
                                                                    : `Replace existing primary manager (${conflictInfo?.currentManagerName}) with ${getManagerName()}`
                                                                }
                                                            </span>
                                                        </label>
                                                        {isAlreadyCurrentManager && !shouldReplace && !isReplaceAutoSelected && (
                                                            <div className="mt-1 text-xs text-red-600">
                                                                ⚠️ This will remove {getManagerName()} as primary manager for {member.staffName}
                                                            </div>
                                                        )}
                                                    </div>
                                                )}
                                                
                                                {/* Replacement confirmation */}
                                                {isSelected && hasPrimary && (shouldReplace || isReplaceAutoSelected) && !isAlreadyCurrentManager && (
                                                    <div className="px-3 pb-3 pl-10">
                                                        <span className="text-xs text-blue-600">
                                                            🔄 Will replace {conflictInfo?.currentManagerName} with {getManagerName()}
                                                        </span>
                                                    </div>
                                                )}
                                                
                                                {/* Keep confirmation for already managed members */}
                                                {isSelected && hasPrimary && (shouldReplace || isReplaceAutoSelected) && isAlreadyCurrentManager && (
                                                    <div className="px-3 pb-3 pl-10">
                                                        <span className="text-xs text-green-600">
                                                            ✅ Will keep {getManagerName()} as primary manager
                                                        </span>
                                                    </div>
                                                )}
                                                
                                                {/* Uncheck warning for already managed members */}
                                                {isSelected && hasPrimary && !shouldReplace && !isReplaceAutoSelected && isAlreadyCurrentManager && (
                                                    <div className="px-3 pb-3 pl-10">
                                                        <span className="text-xs text-red-600">
                                                            ❌ Will REMOVE {getManagerName()} as primary manager
                                                        </span>
                                                    </div>
                                                )}
                                            </div>
                                        );
                                    })
                            )}
                        </div>

                        {/* Summary Section */}
                        <div className="flex justify-between items-center mt-2">
                            <p className="text-xs text-gray-500">
                                Selected: <strong>{selectedMemberIds.length}</strong> members
                            </p>
                            {isPrimaryManager && (
                                <div className="text-right">
                                    {membersWithPrimary.length > 0 && (
                                        <p className="text-xs text-orange-600">
                                            ⚠️ {membersWithPrimary.filter(m => m.currentManagerId !== managerId).length} have other managers
                                        </p>
                                    )}
                                    {selectedMemberIds.length > 0 && (
                                        <p className="text-xs text-gray-500 mt-1">
                                            {(() => {
                                                let willReplace = 0;
                                                let willKeep = 0;
                                                let willRemove = 0;
                                                let willAssign = 0;
                                                
                                                selectedMemberIds.forEach(id => {
                                                    const conflict = getConflictInfo(id);
                                                    const isAlreadyCurrentManager = conflict?.currentManagerId === managerId;
                                                    const isReplaceSelected = replacePrimaryForMembers.has(id);
                                                    
                                                    if (!conflict) {
                                                        willAssign++;
                                                    } else if (isAlreadyCurrentManager) {
                                                        if (isReplaceSelected) {
                                                            willKeep++;
                                                        } else {
                                                            willRemove++;
                                                        }
                                                    } else {
                                                        if (isReplaceSelected) {
                                                            willReplace++;
                                                        }
                                                    }
                                                });
                                                
                                                const parts = [];
                                                if (willAssign > 0) parts.push(`${willAssign} new assignments`);
                                                if (willKeep > 0) parts.push(`${willKeep} will keep current manager`);
                                                if (willReplace > 0) parts.push(`${willReplace} replacements`);
                                                if (willRemove > 0) parts.push(`${willRemove} will be REMOVED`);
                                                
                                                return parts.length > 0 ? `Action: ${parts.join(', ')}` : 'No changes pending';
                                            })()}
                                        </p>
                                    )}
                                </div>
                            )}
                        </div>
                        {touchedFields.members && errors.members && <p className="text-red-500 text-xs mt-1">{errors.members}</p>}
                    </div>
                )}

                {/* Description */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Description (Optional)</label>
                    <textarea 
                        value={description} 
                        onChange={(e) => setDescription(e.target.value)} 
                        rows={3} 
                        className="w-full px-3 py-2 border border-gray-200 rounded-lg resize-none" 
                        placeholder="Describe the team's purpose, goals, or any additional information..." 
                        disabled={loading} 
                    />
                </div>

                {/* Buttons */}
                <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
                    <button 
                        type="button" 
                        onClick={handleCancel} 
                        className="px-4 py-2 bg-white text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 font-medium" 
                        disabled={loading}
                    >
                        Cancel
                    </button>
                    <button 
                        type="submit" 
                        disabled={loading || isCheckingConflicts} 
                        className="px-5 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium shadow-sm disabled:opacity-50"
                    >
                        {loading ? (mode === 'create' ? 'Creating...' : 'Saving...') : (mode === 'create' ? 'Create Team' : 'Save Changes')}
                    </button>
                </div>
            </form>

            {/* Confirm Modal */}
            <ConfirmationModal
                isOpen={showConfirmModal}
                title={confirmDetails.title}
                message={confirmDetails.message}
                details={confirmDetails.details}
                onConfirm={handleConfirmSubmit}
                onCancel={() => {
                    setShowConfirmModal(false);
                    setPendingSubmitData(null);
                }}
                confirmText="Confirm"
                cancelText="Cancel"
                confirmVariant="warning"
                isLoading={loading}
            />
        </>
    );
};

export default TeamAssignmentForm;