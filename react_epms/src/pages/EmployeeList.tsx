// import { useSelector } from 'react-redux';
// import type { RootState } from '../app/store';
// import { useEmployeePermissions } from '../utils/permissions';
// import React, { useEffect, useState, useRef } from 'react';
// import { useNavigate } from 'react-router-dom';
// import { 
//   useGetEmployeeListQuery, 
//   useDeactivateUserMutation,
//   useActivateUserMutation
// } from '../services/employeeService';
// // ✅ Use existing department and position APIs (NOT from employeeService)
// import { useGetAllDepartmentsQuery } from '../features/department/departmentApi';
// import { useGetAllPositionsQuery } from '../features/position/positionApi';
// import { 
//   Search, Edit, ChevronLeft, ChevronRight, UserPlus, Eye, Upload, X, 
//   FileSpreadsheet, Loader2, AlertCircle, FileCheck, Users, Filter, 
//   ChevronDown, Building2, Briefcase, Mail, Calendar, 
//   UserCheck, UserX, Grid3x3, List, Power, PowerOff,
//   ArrowUpAZ, ArrowDownZA
// } from 'lucide-react';
// import Toast from '../components/Toast';
// import axios from 'axios';
// import {formatDate} from "../utils/dateUtils";
// const EmployeeList: React.FC = () => {
//   const navigate = useNavigate();
//   const [searchTerm, setSearchTerm] = useState('');
//   const [currentPage, setCurrentPage] = useState(0);
//   const [itemsPerPage, setItemsPerPage] = useState(10);
  
//   // Filter States
//   const [showFilters, setShowFilters] = useState(false);
//   const [filterDepartment, setFilterDepartment] = useState<string>('');
//   const [filterPosition, setFilterPosition] = useState<string>('');
//   const [filterStatus, setFilterStatus] = useState<string>('');
  
//   // Date filter states
//   const [startDate, setStartDate] = useState<string>('');
//   const [endDate, setEndDate] = useState<string>('');
//   const [showDateRange, setShowDateRange] = useState<boolean>(false);
  
//   // Sorting state
//   const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  
//   // Dynamic filter options
//   const [departments, setDepartments] = useState<string[]>([]);
//   const [positions, setPositions] = useState<string[]>([]);
  
//   // View Mode
//   const [viewMode, setViewMode] = useState<'table' | 'grid'>('table');
  
//   // Import Modal State
//   const [showImportModal, setShowImportModal] = useState(false);
//   const [importFile, setImportFile] = useState<File | null>(null);
//   const [importLoading, setImportLoading] = useState(false);
//   const [importMessage, setImportMessage] = useState<{ type: string; text: string }>({ type: '', text: '' });
//   const fileInputRef = useRef<HTMLInputElement>(null);
  
//   // Deactivate/Activate state
//   const [showConfirmModal, setShowConfirmModal] = useState(false);
//   const [selectedEmployee, setSelectedEmployee] = useState<any>(null);
//   const [actionType, setActionType] = useState<'activate' | 'deactivate'>('deactivate');
//   const [toast, setToast] = useState<{ message: string; title?: string; type: 'success' | 'error' | 'info' | 'warning' } | null>(null);
  
//   const user = useSelector((state: RootState) => state.auth.user);
//   const userPermissions = user?.permissions || [];
//   const { canRead, canCreate, canUpdate, canImport } = useEmployeePermissions(userPermissions);
//   const hasDeletePermission = userPermissions.includes('UserManagement:DELETE') || user?.role === 'ADMIN';
  
//   const [deactivateUser, { isLoading: isDeactivating }] = useDeactivateUserMutation();
//   const [activateUser, { isLoading: isActivating }] = useActivateUserMutation();
//   const isProcessing = isDeactivating || isActivating;
  
//   // ✅ Use existing department API from features (gets ALL departments from DB)
//   const { data: departmentsData, isLoading: deptLoading } = useGetAllDepartmentsQuery(undefined, {
//     skip: !canRead,
//   });
  
//   // ✅ Use existing position API from features (gets ALL positions from DB)
//   const { data: positionsData, isLoading: posLoading } = useGetAllPositionsQuery(undefined, {
//     skip: !canRead,
//   });
  
//   // Set departments from API (extract name from Department object)
//   useEffect(() => {
//     if (departmentsData && Array.isArray(departmentsData)) {
//       // departmentsData is array of Department objects with { id, name, ... }
//       const deptNames = departmentsData.map((dept: any) => dept.name || dept);
//       console.log('✅ Departments from DB:', deptNames);
//       setDepartments(deptNames);
//     }
//   }, [departmentsData]);
  
//   // Set positions from API (extract name from Position object)
//   useEffect(() => {
//     if (positionsData && Array.isArray(positionsData)) {
//       // positionsData is array of Position objects with { id, name, ... }
//       const posNames = positionsData.map((pos: any) => pos.name || pos);
//       console.log('✅ Positions from DB:', posNames);
//       setPositions(posNames);
//     }
//   }, [positionsData]);
  
//   // API call with sort parameters
//   const { 
//     data: response, 
//     isLoading, 
//     error,
//     refetch 
//   } = useGetEmployeeListQuery(
//     { 
//       page: currentPage, 
//       size: itemsPerPage,
//       search: searchTerm || undefined,
//       department: filterDepartment || undefined,
//       position: filterPosition || undefined,
//       status: filterStatus || undefined,
//       startDate: startDate || undefined,
//       endDate: endDate || undefined,
//       sortBy: 'staffName',
//       sortDir: sortOrder === 'asc' ? 'ASC' : 'DESC',
//     },
//     {
//       refetchOnMountOrArgChange: true,
//       skip: !canRead,
//     }
//   );
  
//   const employees = response?.content || [];
//   const totalPages = response?.totalPages || 1;
//   const totalElements = response?.totalElements || 0;
  
//   useEffect(() => {
//     setCurrentPage(0);
//   }, [searchTerm, filterDepartment, filterPosition, filterStatus, startDate, endDate, sortOrder, itemsPerPage]);
  
//   const handleEdit = (employeeId: number) => {
//     navigate(`/employee/edit/${employeeId}`);
//   };

//   const handleDetail = (employeeId: number) => {
//     navigate(`/employee/detail/${employeeId}`);
//   };
  
//   const handleDeactivate = (employee: any) => {
//     setSelectedEmployee(employee);
//     setActionType('deactivate');
//     setShowConfirmModal(true);
//   };

//   const handleActivate = (employee: any) => {
//     setSelectedEmployee(employee);
//     setActionType('activate');
//     setShowConfirmModal(true);
//   };

//   const handleSortByName = () => {
//     const newSortOrder = sortOrder === 'asc' ? 'desc' : 'asc';
//     setSortOrder(newSortOrder);
//     setCurrentPage(0);
//   };

//   const closeToast = () => {
//     setToast(null);
//   };

//   const confirmAction = async () => {
//     if (!selectedEmployee) return;

//     try {
//       if (actionType === 'deactivate') {
//         await deactivateUser(selectedEmployee.id).unwrap();
//         setToast({
//           title: 'Success',
//           message: `${selectedEmployee.staffName} has been deactivated successfully`,
//           type: 'success',
//         });
//       } else {
//         await activateUser(selectedEmployee.id).unwrap();
//         setToast({
//           title: 'Success',
//           message: `${selectedEmployee.staffName} has been activated successfully`,
//           type: 'success',
//         });
//       }
//       refetch();
//     } catch (error: any) {
//       console.error('Action error:', error);
//       setToast({
//         title: 'Error',
//         message: error?.data?.message || `Failed to ${actionType} employee`,
//         type: 'error',
//       });
//     } finally {
//       setShowConfirmModal(false);
//       setSelectedEmployee(null);
//     }
//   };
  
//   const handleImportClick = () => {
//     setShowImportModal(true);
//     setImportFile(null);
//     setImportMessage({ type: '', text: '' });
//   };
  
//   const handleCloseModal = () => {
//     setShowImportModal(false);
//     setImportFile(null);
//     setImportMessage({ type: '', text: '' });
//     if (fileInputRef.current) fileInputRef.current.value = '';
//   };
  
//   const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
//     if (e.target.files && e.target.files[0]) {
//       setImportFile(e.target.files[0]);
//       setImportMessage({ type: '', text: '' });
//     }
//   };
  
//   const handleImportSubmit = async () => {
//     if (!importFile) {
//       setImportMessage({ type: 'error', text: 'Please select an Excel file to proceed.' });
//       return;
//     }

//     const token = sessionStorage.getItem('accessToken');
    
//     if (!token) {
//       setImportMessage({ type: 'error', text: 'Session expired. Please log in again.' });
//       return;
//     }

//     const formData = new FormData();
//     formData.append('file', importFile);

//     setImportLoading(true);
//     setImportMessage({ type: '', text: '' });

//     try {
//       const response = await axios.post('http://localhost:8080/api/v1/employees/import', formData, {
//         headers: { 
//           'Content-Type': 'multipart/form-data',
//           'Authorization': `Bearer ${token}` 
//         }
//       });

//       setImportMessage({ 
//         type: 'success', 
//         text: typeof response.data === 'string' ? response.data : 'Employee data imported successfully!' 
//       });
      
//       setImportFile(null);
//       if (fileInputRef.current) fileInputRef.current.value = '';
      
//       setTimeout(() => {
//         refetch();
//         handleCloseModal();
//       }, 2000);
      
//     } catch (error: any) {
//       if (error.response) {
//         const status = error.response.status;
//         if (status === 403) {
//           setImportMessage({ type: 'error', text: 'Access Denied: Administrator privileges required.' });
//         } else if (status === 401) {
//           setImportMessage({ type: 'error', text: 'Authentication failed. Please log in again.' });
//         } else if (status === 400) {
//           setImportMessage({ type: 'error', text: error.response.data || 'Invalid file format or duplicate staff numbers detected.' });
//         } else {
//           setImportMessage({ type: 'error', text: error.response.data || 'Import failed. Please verify the Excel format.' });
//         }
//       } else {
//         setImportMessage({ type: 'error', text: 'Connection Error: Unable to reach the server.' });
//       }
//     } finally {
//       setImportLoading(false);
//     }
//   };
  
//   const handleResetFilters = () => {
//     setFilterDepartment('');
//     setFilterPosition('');
//     setFilterStatus('');
//     setSearchTerm('');
//     setStartDate('');
//     setEndDate('');
//     setCurrentPage(0);
//   };
  
//   const handleNextPage = () => {
//     if (currentPage < totalPages - 1) {
//       setCurrentPage(currentPage + 1);
//     }
//   };
  
//   const handlePrevPage = () => {
//     if (currentPage > 0) {
//       setCurrentPage(currentPage - 1);
//     }
//   };
  
//   const getActiveFilterCount = () => {
//     let count = 0;
//     if (filterDepartment) count++;
//     if (filterPosition) count++;
//     if (filterStatus) count++;
//     if (searchTerm) count++;
//     if (startDate) count++;
//     if (endDate) count++;
//     return count;
//   };
  
//   const getStatusBadge = (isActive: boolean) => {
//     if (isActive) {
//       return (
//         <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
//           <UserCheck className="w-3 h-3 mr-1" />
//           Active
//         </span>
//       );
//     } else {
//       return (
//         <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800">
//           <UserX className="w-3 h-3 mr-1" />
//           Inactive
//         </span>
//       );
//     }
//   };
  
//   // Show loading for employees or departments/positions
//   if (isLoading || deptLoading || posLoading) {
//     return (
//       <div className="flex items-center justify-center h-64">
//         <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#044f76]"></div>
//       </div>
//     );
//   }

//   if (!canRead) {
//     return (
//       <div className="max-w-7xl mx-auto px-4">
//         <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-red-700">
//           <p>You don't have permission to view employee records.</p>
//           <p className="text-sm mt-1">Please contact your administrator.</p>
//         </div>
//       </div>
//     );
//   }

//   if (error) {
//     console.error('API Error:', error);
//     return (
//       <div className="max-w-7xl mx-auto px-4">
//         <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-red-700">
//           <p>Failed to load employee data.</p>
//           <button 
//             onClick={() => refetch()} 
//             className="mt-2 px-3 py-1 bg-red-100 text-red-700 rounded hover:bg-red-200"
//           >
//             Retry
//           </button>
//         </div>
//       </div>
//     );
//   }
  
//   return (
//     <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
//       {/* Toast Notification */}
//       {toast && (
//         <Toast
//           message={toast.message}
//           title={toast.title}
//           type={toast.type}
//           onClose={closeToast}
//           duration={4000}
//         />
//       )}

//       {/* Header */}
//       <div className="mb-6">
//         <div className="flex items-center justify-between flex-wrap gap-4">
//           <div className="flex items-center gap-3">
//             <div className="p-2 rounded-lg" style={{ backgroundColor: '#044f76' }}>
//               <Users className="w-6 h-6 text-white" />
//             </div>
//             <div>
//               <h1 className="text-2xl font-bold text-gray-800">Employee Directory</h1>
//               <p className="text-gray-500 text-sm mt-0.5">View, manage, and access employee records</p>
//             </div>
//           </div>
          
//           {/* Sort Button + View Toggle */}
//           <div className="flex items-center gap-2">
//             <button
//               onClick={handleSortByName}
//               className="flex items-center gap-2 px-3 py-2 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50 transition-all"
//               title={sortOrder === 'asc' ? 'Sort A to Z' : 'Sort Z to A'}
//             >
//               {sortOrder === 'asc' ? (
//                 <ArrowUpAZ className="w-4 h-4" />
//               ) : (
//                 <ArrowDownZA className="w-4 h-4" />
//               )}
//               <span className="text-sm font-medium">Sort by Name</span>
//             </button>
            
//             <div className="flex items-center gap-2 bg-gray-100 rounded-lg p-1">
//               <button
//                 onClick={() => setViewMode('table')}
//                 className={`p-2 rounded-md transition-colors ${viewMode === 'table' ? 'bg-white shadow-sm text-[#044f76]' : 'text-gray-500 hover:text-gray-700'}`}
//               >
//                 <List className="w-4 h-4" />
//               </button>
//               <button
//                 onClick={() => setViewMode('grid')}
//                 className={`p-2 rounded-md transition-colors ${viewMode === 'grid' ? 'bg-white shadow-sm text-[#044f76]' : 'text-gray-500 hover:text-gray-700'}`}
//               >
//                 <Grid3x3 className="w-4 h-4" />
//               </button>
//             </div>
//           </div>
//         </div>
//       </div>
      
//       {/* Search and Filter Bar */}
//       <div className="bg-white rounded-xl shadow-sm border border-gray-200 mb-6">
//         <div className="p-4">
//           <div className="flex flex-col lg:flex-row gap-4">
//             {/* Search Input */}
//             <div className="flex-1 relative">
//               <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
//               <input
//                 type="text"
//                 placeholder="Search by name, staff number, or email..."
//                 value={searchTerm}
//                 onChange={(e) => setSearchTerm(e.target.value)}
//                 className="w-full pl-9 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#044f76]/20 focus:border-[#044f76] transition-all"
//               />
//             </div>
            
//             {/* Action Buttons */}
//             <div className="flex gap-3">
//               <button
//                 onClick={() => setShowFilters(!showFilters)}
//                 className={`px-4 py-2.5 rounded-lg border transition-all flex items-center gap-2 ${
//                   showFilters || getActiveFilterCount() > 0
//                     ? 'bg-[#044f76] text-white border-[#044f76]'
//                     : 'border-gray-300 text-gray-700 hover:bg-gray-50'
//                 }`}
//               >
//                 <Filter className="w-4 h-4" />
//                 <span>Filters</span>
//                 {getActiveFilterCount() > 0 && (
//                   <span className="ml-1 bg-white text-[#044f76] rounded-full px-1.5 py-0.5 text-xs font-semibold">
//                     {getActiveFilterCount()}
//                   </span>
//                 )}
//                 <ChevronDown className={`w-4 h-4 transition-transform ${showFilters ? 'rotate-180' : ''}`} />
//               </button>
              
//               {canImport && (
//                 <button
//                   onClick={handleImportClick}
//                   className="px-4 py-2.5 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-all flex items-center gap-2"
//                 >
//                   <Upload className="w-4 h-4" />
//                   Import
//                 </button>
//               )}
              
//               {canCreate && (
//                 <button
//                   onClick={() => navigate('/employee/add')}
//                   className="px-4 py-2.5 bg-[#044f76] text-white rounded-lg hover:bg-[#033d5a] transition-all flex items-center gap-2"
//                 >
//                   <UserPlus className="w-4 h-4" />
//                   Add Employee
//                 </button>
//               )}
//             </div>
//           </div>
          
//           {/* Advanced Filters Panel */}
//           {showFilters && (
//             <div className="mt-4 pt-4 border-t border-gray-100">
//               <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
//                 <div>
//                   <label className="block text-xs font-medium text-gray-700 mb-1">Department</label>
//                   <div className="relative">
//                     <Building2 className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
//                     <select
//                       value={filterDepartment}
//                       onChange={(e) => setFilterDepartment(e.target.value)}
//                       className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#044f76]/20 focus:border-[#044f76]"
//                     >
//                       <option value="">All Departments</option>
//                       {departments.map((dept) => (
//                         <option key={dept} value={dept}>{dept}</option>
//                       ))}
//                     </select>
//                   </div>
//                 </div>
                
//                 <div>
//                   <label className="block text-xs font-medium text-gray-700 mb-1">Position</label>
//                   <div className="relative">
//                     <Briefcase className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
//                     <select
//                       value={filterPosition}
//                       onChange={(e) => setFilterPosition(e.target.value)}
//                       className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#044f76]/20 focus:border-[#044f76]"
//                     >
//                       <option value="">All Positions</option>
//                       {positions.map((pos) => (
//                         <option key={pos} value={pos}>{pos}</option>
//                       ))}
//                     </select>
//                   </div>
//                 </div>
                
//                 <div>
//                   <label className="block text-xs font-medium text-gray-700 mb-1">Status</label>
//                   <div className="relative">
//                     <UserCheck className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
//                     <select
//                       value={filterStatus}
//                       onChange={(e) => setFilterStatus(e.target.value)}
//                       className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#044f76]/20 focus:border-[#044f76]"
//                     >
//                       <option value="">All Status</option>
//                       <option value="true">Active</option>
//                       <option value="false">Inactive</option>
//                     </select>
//                   </div>
//                 </div>
//               </div>
              
//               {/* Date Filter Section */}
//               <div className="mt-4 pt-3 border-t border-gray-100">
//                 <div className="flex items-center justify-between mb-2">
//                   <label className="block text-xs font-medium text-gray-700">
//                     Join Date (Appointment Date)
//                   </label>
//                   <button
//                     type="button"
//                     onClick={() => setShowDateRange(!showDateRange)}
//                     className="text-xs text-[#044f76] hover:underline"
//                   >
//                     {showDateRange ? 'Single Date' : 'Date Range'}
//                   </button>
//                 </div>
                
//                 {!showDateRange ? (
//                   <div className="relative w-64">
//                     <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
//                     <input
//                       type="date"
//                       value={startDate}
//                       onChange={(e) => {
//                         setStartDate(e.target.value);
//                         setEndDate('');
//                       }}
//                       className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#044f76]/20 focus:border-[#044f76]"
//                     />
//                   </div>
//                 ) : (
//                   <div className="flex gap-2">
//                     <div className="relative w-56">
//                       <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
//                       <input
//                         type="date"
//                         placeholder="From"
//                         value={startDate}
//                         onChange={(e) => setStartDate(e.target.value)}
//                         className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#044f76]/20 focus:border-[#044f76]"
//                       />
//                     </div>
//                     <span className="text-gray-400 self-center">to</span>
//                     <div className="relative w-56">
//                       <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
//                       <input
//                         type="date"
//                         placeholder="To"
//                         value={endDate}
//                         onChange={(e) => setEndDate(e.target.value)}
//                         min={startDate}
//                         className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#044f76]/20 focus:border-[#044f76]"
//                       />
//                     </div>
//                   </div>
//                 )}
                
//                 {(startDate || endDate) && (
//                   <div className="mt-2 flex flex-wrap gap-2">
//                     {startDate && (
//                       <span className="inline-flex items-center gap-1 px-2 py-1 bg-cyan-100 text-cyan-700 rounded-full text-xs">
//                         From: {new Date(startDate).toLocaleDateString()}
//                         <button onClick={() => { setStartDate(''); setEndDate(''); }} className="hover:text-cyan-900">
//                           <X className="w-3 h-3" />
//                         </button>
//                       </span>
//                     )}
//                     {endDate && (
//                       <span className="inline-flex items-center gap-1 px-2 py-1 bg-cyan-100 text-cyan-700 rounded-full text-xs">
//                         To: {new Date(endDate).toLocaleDateString()}
//                         <button onClick={() => setEndDate('')} className="hover:text-cyan-900">
//                           <X className="w-3 h-3" />
//                         </button>
//                       </span>
//                     )}
//                     <button
//                       onClick={() => { setStartDate(''); setEndDate(''); }}
//                       className="inline-flex items-center gap-1 px-2 py-1 bg-gray-100 text-gray-700 rounded-full text-xs hover:bg-gray-200"
//                     >
//                       Clear dates
//                     </button>
//                   </div>
//                 )}
//               </div>
              
//               {/* Active Filters Display */}
//               {getActiveFilterCount() > 0 && (
//                 <div className="mt-3 flex flex-wrap gap-2">
//                   {searchTerm && (
//                     <span className="inline-flex items-center gap-1 px-2 py-1 bg-blue-100 text-blue-700 rounded-full text-xs">
//                       Search: {searchTerm}
//                       <button onClick={() => setSearchTerm('')} className="hover:text-blue-900">
//                         <X className="w-3 h-3" />
//                       </button>
//                     </span>
//                   )}
//                   {filterDepartment && (
//                     <span className="inline-flex items-center gap-1 px-2 py-1 bg-green-100 text-green-700 rounded-full text-xs">
//                       Dept: {filterDepartment}
//                       <button onClick={() => setFilterDepartment('')} className="hover:text-green-900">
//                         <X className="w-3 h-3" />
//                       </button>
//                     </span>
//                   )}
//                   {filterPosition && (
//                     <span className="inline-flex items-center gap-1 px-2 py-1 bg-purple-100 text-purple-700 rounded-full text-xs">
//                       Position: {filterPosition}
//                       <button onClick={() => setFilterPosition('')} className="hover:text-purple-900">
//                         <X className="w-3 h-3" />
//                       </button>
//                     </span>
//                   )}
//                   {filterStatus && (
//                     <span className="inline-flex items-center gap-1 px-2 py-1 bg-orange-100 text-orange-700 rounded-full text-xs">
//                       Status: {filterStatus === 'true' ? 'Active' : 'Inactive'}
//                       <button onClick={() => setFilterStatus('')} className="hover:text-orange-900">
//                         <X className="w-3 h-3" />
//                       </button>
//                     </span>
//                   )}
//                   <button
//                     onClick={handleResetFilters}
//                     className="inline-flex items-center gap-1 px-2 py-1 bg-gray-100 text-gray-700 rounded-full text-xs hover:bg-gray-200"
//                   >
//                     Clear all filters
//                   </button>
//                 </div>
//               )}
//             </div>
//           )}
//         </div>
//       </div>
      
//       {/* Rows per page selector - Top Left Corner of Table */}
//       <div className="flex items-center justify-between mb-3">
//         <div className="flex items-center gap-3">
//           <label className="text-sm text-gray-600">Rows per page:</label>
//           <select
//             value={itemsPerPage}
//             onChange={(e) => {
//               setItemsPerPage(Number(e.target.value));
//               setCurrentPage(0);
//             }}
//             className="px-2 py-1.5 border border-gray-300 rounded-md text-sm focus:ring-[#044f76] focus:border-[#044f76] bg-white"
//           >
//             <option value={5}>5</option>
//             <option value={10}>10</option>
//             <option value={20}>20</option>
//             <option value={50}>50</option>
//           </select>
//         </div>
//         <div className="text-sm text-gray-500">
//           Total: {totalElements} employees
//         </div>
//       </div>
      
//       {/* Employee Table/Grid View */}
//       <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
//         {viewMode === 'table' ? (
//           <>
//             {/* <div className="overflow-x-auto">
//               <table className="w-full">
//                 <thead className="bg-gray-50 border-b border-gray-200">
//                   <tr>
//                     <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Staff No.</th>
//                     <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Staff Name</th>
//                     <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Email</th>
//                     <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Department</th>
//                     <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Position</th>
//                     <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Join Date</th>
//                     <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
//                     <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
//                   </tr>
//                 </thead> */}
//                 <div className="overflow-x-auto">
//         <table className="w-full">
//           <thead className="bg-gray-50 border-b border-gray-200">
//             <tr>
//               <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//                 <div className="min-w-[80px]">Staff No.</div>
//               </th>
//               <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//                 <div className="min-w-[150px]">Staff Name</div>
//               </th>
//               <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//                 <div className="min-w-[180px]">Email</div>
//               </th>
//               <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//                 <div className="min-w-[100px]">Department</div>
//               </th>
//               <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//                 <div className="min-w-[100px]">Position</div>
//               </th>
//               <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//                 <div className="min-w-[90px]">Join Date</div>
//               </th>
//               <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//                 <div className="min-w-[70px]">Status</div>
//               </th>
//               <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
//                 <div className="min-w-[100px] text-right">Actions</div>
//               </th>
//             </tr>
//           </thead>
//                 <tbody className="divide-y divide-gray-200">
//                   {employees.length === 0 && (
//                     <tr>
//                       <td colSpan={8} className="px-6 py-10 text-center text-sm text-gray-500">
//                         No employee records found.
//                       </td>
//                     </tr>
//                   )}
//                   {employees.map((employee: any) => (
//                     <tr key={employee.id} className="hover:bg-gray-50 transition-colors">
//                       <td className="px-6 py-4 text-sm font-medium text-gray-900">{employee.staffNo}</td>
//                       <td className="px-6 py-4 text-sm font-medium text-gray-900">{employee.staffName}</td>
//                       <td className="px-6 py-4 text-sm text-gray-600">{employee.email}</td>
//                       <td className="px-6 py-4 text-sm text-gray-600">{employee.department || '-'}</td>
//                       <td className="px-6 py-4 text-sm text-gray-600">{employee.position || '-'}</td>
//                       <td className="px-6 py-4 text-sm text-gray-600">
//                         {employee.joinDate ? formatDate(employee.joinDate) : '-'}
//                       </td>
//                       <td className="px-6 py-4">{getStatusBadge(employee.isActive)}</td>
//                       <td className="px-6 py-4 text-right">
//                         <div className="flex items-center justify-end gap-3">
//                           <button
//                             onClick={() => handleDetail(employee.id)}
//                             className="p-1.5 text-gray-600 hover:text-blue-600 transition-colors rounded-lg hover:bg-blue-50"
//                             title="View Details"
//                           >
//                             <Eye className="w-4 h-4" />
//                           </button>
//                           {canUpdate && (
//                             <button
//                               onClick={() => handleEdit(employee.id)}
//                               className="p-1.5 text-blue-600 hover:text-blue-800 transition-colors rounded-lg hover:bg-blue-50"
//                               title="Edit Employee"
//                             >
//                               <Edit className="w-4 h-4" />
//                             </button>
//                           )}
//                           {hasDeletePermission && employee.isActive && (
//                             <button
//                               onClick={() => handleDeactivate(employee)}
//                               className="p-1.5 text-red-600 hover:text-red-800 rounded-lg hover:bg-red-50"
//                               title="Deactivate Account"
//                               disabled={isProcessing}
//                             >
//                               <PowerOff className="w-4 h-4" />
//                             </button>
//                           )}
//                           {hasDeletePermission && !employee.isActive && (
//                             <button
//                               onClick={() => handleActivate(employee)}
//                               className="p-1.5 text-green-600 hover:text-green-800 rounded-lg hover:bg-green-50"
//                               title="Activate Account"
//                               disabled={isProcessing}
//                             >
//                               <Power className="w-4 h-4" />
//                             </button>
//                           )}
//                         </div>
//                       </td>
//                     </tr>
//                   ))}
//                 </tbody>
//               </table>
//             </div>
//           </>
//         ) : (
//           <div className="p-6">
//             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
//               {employees.length === 0 && (
//                 <div className="col-span-full text-center py-10 text-sm text-gray-500">
//                   No employee records found.
//                 </div>
//               )}
//               {employees.map((employee: any) => (
//                 <div key={employee.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-lg transition-all hover:border-[#044f76]/20">
//                   <div className="flex items-start justify-between mb-3">
//                     <div className="flex items-center gap-3">
//                       <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#044f76] to-[#066a9e] flex items-center justify-center text-white font-semibold">
//                         {employee.staffName?.charAt(0) || 'E'}
//                       </div>
//                       <div>
//                         <h3 className="font-semibold text-gray-900">{employee.staffName}</h3>
//                         <p className="text-xs text-gray-500">{employee.staffNo}</p>
//                         <p className="text-xs text-gray-400 mt-1">
//                           Joined: {employee.joinDate ? new Date(employee.joinDate).toLocaleDateString('en-GB') : '-'}
//                         </p>
//                       </div>
//                     </div>
//                     {getStatusBadge(employee.isActive)}
//                   </div>
                  
//                   <div className="space-y-2 mt-3">
//                     <div className="flex items-center gap-2 text-sm">
//                       <Mail className="w-3.5 h-3.5 text-gray-400" />
//                       <span className="text-gray-600 truncate">{employee.email}</span>
//                     </div>
//                     <div className="flex items-center gap-2 text-sm">
//                       <Building2 className="w-3.5 h-3.5 text-gray-400" />
//                       <span className="text-gray-600">{employee.department || '-'}</span>
//                     </div>
//                     <div className="flex items-center gap-2 text-sm">
//                       <Briefcase className="w-3.5 h-3.5 text-gray-400" />
//                       <span className="text-gray-600">{employee.position || '-'}</span>
//                     </div>
//                   </div>
                  
//                   <div className="flex gap-2 mt-4 pt-3 border-t border-gray-100">
//                     <button
//                       onClick={() => handleDetail(employee.id)}
//                       className="flex-1 px-3 py-1.5 text-sm text-gray-600 hover:text-blue-600 border border-gray-200 rounded-lg hover:border-blue-200 transition-colors flex items-center justify-center gap-1"
//                     >
//                       <Eye className="w-3.5 h-3.5" />
//                       View
//                     </button>
//                     {canUpdate && (
//                       <button
//                         onClick={() => handleEdit(employee.id)}
//                         className="flex-1 px-3 py-1.5 text-sm text-blue-600 border border-blue-200 rounded-lg hover:bg-blue-50 transition-colors flex items-center justify-center gap-1"
//                       >
//                         <Edit className="w-3.5 h-3.5" />
//                         Edit
//                       </button>
//                     )}
//                     {hasDeletePermission && employee.isActive && (
//                       <button
//                         onClick={() => handleDeactivate(employee)}
//                         className="p-1.5 text-red-600 hover:text-red-800 rounded-lg hover:bg-red-50"
//                         title="Deactivate Account"
//                         disabled={isProcessing}
//                       >
//                         <PowerOff className="w-4 h-4" />
//                       </button>
//                     )}
//                     {hasDeletePermission && !employee.isActive && (
//                       <button
//                         onClick={() => handleActivate(employee)}
//                         className="p-1.5 text-green-600 hover:text-green-800 rounded-lg hover:bg-green-50"
//                         title="Activate Account"
//                         disabled={isProcessing}
//                       >
//                         <Power className="w-4 h-4" />
//                       </button>
//                     )}
//                   </div>
//                 </div>
//               ))}
//             </div>
//           </div>
//         )}
        
//         {/* Pagination */}
//         {totalPages > 1 && (
//           <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-between flex-wrap gap-3 bg-gray-50">
//             <div className="text-sm text-gray-600">
//               Showing {currentPage * itemsPerPage + 1} to {Math.min((currentPage + 1) * itemsPerPage, totalElements)} of {totalElements} employees
//             </div>
//             <div className="flex gap-2">
//               <button
//                 onClick={handlePrevPage}
//                 disabled={currentPage === 0}
//                 className="px-3 py-1.5 rounded-md border border-gray-300 disabled:opacity-50 hover:bg-white transition-colors flex items-center gap-1"
//               >
//                 <ChevronLeft className="w-4 h-4" />
//                 Previous
//               </button>
//               <button
//                 onClick={handleNextPage}
//                 disabled={currentPage >= totalPages - 1}
//                 className="px-3 py-1.5 rounded-md border border-gray-300 disabled:opacity-50 hover:bg-white transition-colors flex items-center gap-1"
//               >
//                 Next
//                 <ChevronRight className="w-4 h-4" />
//               </button>
//             </div>
//           </div>
//         )}
//       </div>

//       {/* Import Modal */}
//       {showImportModal && (
//         <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
//           <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg">
//             <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
//               <h2 className="text-xl font-bold text-gray-800">Bulk Import Employee Data</h2>
//               <button onClick={handleCloseModal} className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors">
//                 <X className="w-5 h-5 text-gray-500" />
//               </button>
//             </div>
            
//             <div className="p-6">
//               <p className="text-sm text-gray-600 mb-4">
//                 Upload an Excel file (.xlsx or .xls) containing employee records for bulk registration.
//               </p>
              
//               <label className={`flex flex-col items-center justify-center border-2 border-dashed rounded-xl p-8 transition-all cursor-pointer bg-gray-50/50 
//                 ${importFile ? 'border-green-400 bg-green-50/20' : 'border-gray-300 hover:border-[#044f76] hover:bg-gray-50'}`}>
                
//                 <input type="file" ref={fileInputRef} accept=".xlsx, .xls" onChange={handleFileChange} className="hidden" />
                
//                 {importFile ? (
//                   <FileSpreadsheet className="w-16 h-16 text-green-600 mb-3" />
//                 ) : (
//                   <Upload className="w-16 h-16 text-gray-400 mb-3" />
//                 )}
                
//                 <p className="text-base text-gray-700 mb-1 font-medium text-center">
//                   {importFile ? importFile.name : "Click to select an Excel file"}
//                 </p>
//                 <p className="text-xs text-gray-400">Supports .xlsx and .xls formats</p>
//               </label>

//               {importMessage.text && (
//                 <div className={`mt-5 p-4 rounded-lg flex items-start space-x-3 border-l-4 ${
//                   importMessage.type === 'success' 
//                     ? 'bg-green-50 text-green-800 border-green-500' 
//                     : 'bg-red-50 text-red-800 border-red-500'
//                 }`}>
//                   {importMessage.type === 'success' ? (
//                     <FileCheck className="w-5 h-5 mt-0.5 text-green-600 shrink-0" />
//                   ) : (
//                     <AlertCircle className="w-5 h-5 mt-0.5 text-red-600 shrink-0" />
//                   )}
//                   <div>
//                     <p className="font-semibold text-sm">{importMessage.type === 'success' ? 'Import Successful' : 'Import Failed'}</p>
//                     <p className="text-xs opacity-90 mt-0.5">{importMessage.text}</p>
//                   </div>
//                 </div>
//               )}

//               <div className="mt-5 p-3 bg-amber-50 rounded-lg border border-amber-200">
//                 <p className="text-xs text-amber-700">
//                   <span className="font-semibold">Important:</span> Ensure staff numbers in the Excel file are unique and do not already exist in the system.
//                 </p>
//               </div>
//             </div>
            
//             <div className="px-6 py-4 border-t border-gray-200 bg-gray-50 rounded-b-2xl flex justify-end gap-3">
//               <button onClick={handleCloseModal} className="px-5 py-2.5 border border-gray-300 rounded-lg text-gray-700 font-medium hover:bg-gray-100 transition-colors">
//                 Cancel
//               </button>
//               <button
//                 onClick={handleImportSubmit}
//                 disabled={importLoading || !importFile}
//                 className={`px-5 py-2.5 rounded-lg text-white font-medium flex items-center gap-2 transition-colors ${
//                   importLoading || !importFile 
//                     ? 'bg-gray-400 cursor-not-allowed' 
//                     : 'bg-[#044f76] hover:bg-[#033d5a]'
//                 }`}
//               >
//                 {importLoading ? (
//                   <>
//                     <Loader2 className="w-4 h-4 animate-spin" />
//                     Processing...
//                   </>
//                 ) : (
//                   <>
//                     <Upload className="w-4 h-4" />
//                     Import Data
//                   </>
//                 )}
//               </button>
//             </div>
//           </div>
//         </div>
//       )}

//       {/* Confirm Modal for Deactivate/Activate */}
//       {showConfirmModal && selectedEmployee && (
//         <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
//           <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full mx-4 overflow-hidden">
//             <div className="flex items-center justify-between p-5 border-b bg-gradient-to-r from-gray-50 to-white">
//               <div className="flex items-center gap-3">
//                 <div className={`p-2 rounded-full ${actionType === 'activate' ? 'bg-green-100' : 'bg-red-100'}`}>
//                   {actionType === 'activate' ? (
//                     <Power className="w-5 h-5 text-green-600" />
//                   ) : (
//                     <PowerOff className="w-5 h-5 text-red-600" />
//                   )}
//                 </div>
//                 <h3 className="text-lg font-semibold text-gray-800">
//                   {actionType === 'activate' ? 'Activate Account' : 'Deactivate Account'}
//                 </h3>
//               </div>
//               <button
//                 onClick={() => setShowConfirmModal(false)}
//                 className="text-gray-400 hover:text-gray-600"
//               >
//                 <X className="w-5 h-5" />
//               </button>
//             </div>

//             <div className="p-5">
//               <p className="text-gray-700 mb-4">
//                 Are you sure you want to {actionType}{' '}
//                 <span className="font-semibold">{selectedEmployee.staffName}</span>'s account?
//               </p>

//               <div className="bg-gray-50 rounded-lg p-3 text-sm space-y-1">
//                 <div className="flex justify-between">
//                   <span className="text-gray-500">Staff Number:</span>
//                   <span className="font-medium">{selectedEmployee.staffNo}</span>
//                 </div>
//                 <div className="flex justify-between">
//                   <span className="text-gray-500">Staff Name:</span>
//                   <span className="font-medium">{selectedEmployee.staffName}</span>
//                 </div>
//                 <div className="flex justify-between">
//                   <span className="text-gray-500">Email:</span>
//                   <span className="font-medium">{selectedEmployee.email}</span>
//                 </div>
//                 <div className="flex justify-between">
//                   <span className="text-gray-500">Current Status:</span>
//                   <span className={`font-medium ${selectedEmployee.isActive ? 'text-green-600' : 'text-red-600'}`}>
//                     {selectedEmployee.isActive ? 'Active' : 'Inactive'}
//                   </span>
//                 </div>
//               </div>

//               <div className={`mt-4 p-3 rounded-lg border ${actionType === 'activate' ? 'bg-green-50 border-green-200' : 'bg-yellow-50 border-yellow-200'}`}>
//                 <p className={`text-sm ${actionType === 'activate' ? 'text-green-800' : 'text-yellow-800'}`}>
//                   {actionType === 'activate'
//                     ? '✅ The user will be able to log in again.'
//                     : '⚠️ After deactivation, this user will not be able to log in until reactivated.'}
//                 </p>
//               </div>
//             </div>

//             <div className="flex justify-end gap-3 p-5 border-t bg-gray-50">
//               <button
//                 onClick={() => setShowConfirmModal(false)}
//                 className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-100"
//               >
//                 Cancel
//               </button>
//               <button
//                 onClick={confirmAction}
//                 disabled={isProcessing}
//                 className={`px-4 py-2 rounded-lg text-white flex items-center gap-2 disabled:opacity-50 ${
//                   actionType === 'activate'
//                     ? 'bg-green-600 hover:bg-green-700'
//                     : 'bg-red-600 hover:bg-red-700'
//                 }`}
//               >
//                 {isProcessing ? (
//                   <>
//                     <Loader2 className="w-4 h-4 animate-spin" />
//                     Processing...
//                   </>
//                 ) : (
//                   <>
//                     {actionType === 'activate' ? (
//                       <>
//                         <Power className="w-4 h-4" />
//                         Yes, Activate
//                       </>
//                     ) : (
//                       <>
//                         <PowerOff className="w-4 h-4" />
//                         Yes, Deactivate
//                       </>
//                     )}
//                   </>
//                 )}
//               </button>
//             </div>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// };

// export default EmployeeList;

import { useSelector } from 'react-redux';
import type { RootState } from '../app/store';
import { useEmployeePermissions } from '../utils/permissions';
import React, { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  useGetEmployeeListQuery, 
  useDeactivateUserMutation,
  useActivateUserMutation
} from '../services/employeeService';
// ✅ Use existing department and position APIs (NOT from employeeService)
import { useGetAllDepartmentsQuery } from '../features/department/departmentApi';
import { useGetAllPositionsQuery } from '../features/position/positionApi';
import { 
  Search, Edit, ChevronLeft, ChevronRight, UserPlus, Eye, Upload, X, 
  FileSpreadsheet, Loader2, AlertCircle, FileCheck, Users, Filter, 
  ChevronDown, Building2, Briefcase, Mail, Calendar, 
  UserCheck, UserX, Grid3x3, List, Power, PowerOff,
  ArrowUpAZ, ArrowDownZA
} from 'lucide-react';
import Toast from '../components/Toast';
import axios from 'axios';
import {formatDate} from "../utils/dateUtils";
const EmployeeList: React.FC = () => {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(0);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  
  // Filter States
  const [showFilters, setShowFilters] = useState(false);
  const [filterDepartment, setFilterDepartment] = useState<string>('');
  const [filterPosition, setFilterPosition] = useState<string>('');
  const [filterStatus, setFilterStatus] = useState<string>('');
  
  // Date filter states
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');
  const [showDateRange, setShowDateRange] = useState<boolean>(false);
  
  // Sorting state
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  
  // Dynamic filter options
  const [departments, setDepartments] = useState<string[]>([]);
  const [positions, setPositions] = useState<string[]>([]);
  
  // View Mode
  const [viewMode, setViewMode] = useState<'table' | 'grid'>('table');
  
  // Import Modal State
  const [showImportModal, setShowImportModal] = useState(false);
  const [importFile, setImportFile] = useState<File | null>(null);
  const [importLoading, setImportLoading] = useState(false);
  const [importMessage, setImportMessage] = useState<{ type: string; text: string }>({ type: '', text: '' });
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // Deactivate/Activate state
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState<any>(null);
  const [actionType, setActionType] = useState<'activate' | 'deactivate'>('deactivate');
  const [toast, setToast] = useState<{ message: string; title?: string; type: 'success' | 'error' | 'info' | 'warning' } | null>(null);
  
  const user = useSelector((state: RootState) => state.auth.user);
  const userPermissions = user?.permissions || [];
  const { canRead, canCreate, canUpdate, canImport } = useEmployeePermissions(userPermissions);
  const hasDeletePermission = userPermissions.includes('UserManagement:DELETE') || user?.role === 'ADMIN';
  
  const [deactivateUser, { isLoading: isDeactivating }] = useDeactivateUserMutation();
  const [activateUser, { isLoading: isActivating }] = useActivateUserMutation();
  const isProcessing = isDeactivating || isActivating;
  
  // ✅ Use existing department API from features (gets ALL departments from DB)
  const { data: departmentsData, isLoading: deptLoading } = useGetAllDepartmentsQuery(undefined, {
    skip: !canRead,
  });
  
  // ✅ Use existing position API from features (gets ALL positions from DB)
  const { data: positionsData, isLoading: posLoading } = useGetAllPositionsQuery(undefined, {
    skip: !canRead,
  });
  
  // Set departments from API (extract name from Department object)
  useEffect(() => {
    if (departmentsData && Array.isArray(departmentsData)) {
      // departmentsData is array of Department objects with { id, name, ... }
      const deptNames = departmentsData.map((dept: any) => dept.name || dept);
      console.log('✅ Departments from DB:', deptNames);
      setDepartments(deptNames);
    }
  }, [departmentsData]);
  
  // Set positions from API (extract name from Position object)
  useEffect(() => {
    if (positionsData && Array.isArray(positionsData)) {
      // positionsData is array of Position objects with { id, name, ... }
      const posNames = positionsData.map((pos: any) => pos.name || pos);
      console.log('✅ Positions from DB:', posNames);
      setPositions(posNames);
    }
  }, [positionsData]);
  
  // API call with sort parameters
  const { 
    data: response, 
    isLoading, 
    error,
    refetch 
  } = useGetEmployeeListQuery(
    { 
      page: currentPage, 
      size: itemsPerPage,
      search: searchTerm || undefined,
      department: filterDepartment || undefined,
      position: filterPosition || undefined,
      status: filterStatus || undefined,
      startDate: startDate || undefined,
      endDate: endDate || undefined,
      sortBy: 'staffName',
      sortDir: sortOrder === 'asc' ? 'ASC' : 'DESC',
    },
    {
      refetchOnMountOrArgChange: true,
      skip: !canRead,
    }
  );
  
  const employees = response?.content || [];
  const totalPages = response?.totalPages || 1;
  const totalElements = response?.totalElements || 0;
  
  useEffect(() => {
    setCurrentPage(0);
  }, [searchTerm, filterDepartment, filterPosition, filterStatus, startDate, endDate, sortOrder, itemsPerPage]);
  
  const handleEdit = (employeeId: number) => {
    navigate(`/employee/edit/${employeeId}`);
  };

  const handleDetail = (employeeId: number) => {
    navigate(`/employee/detail/${employeeId}`);
  };
  
  const handleDeactivate = (employee: any) => {
    setSelectedEmployee(employee);
    setActionType('deactivate');
    setShowConfirmModal(true);
  };

  const handleActivate = (employee: any) => {
    setSelectedEmployee(employee);
    setActionType('activate');
    setShowConfirmModal(true);
  };

  const handleSortByName = () => {
    const newSortOrder = sortOrder === 'asc' ? 'desc' : 'asc';
    setSortOrder(newSortOrder);
    setCurrentPage(0);
  };

  const closeToast = () => {
    setToast(null);
  };

  const confirmAction = async () => {
    if (!selectedEmployee) return;

    try {
      if (actionType === 'deactivate') {
        await deactivateUser(selectedEmployee.id).unwrap();
        setToast({
          title: 'Success',
          message: `${selectedEmployee.staffName} has been deactivated successfully`,
          type: 'success',
        });
      } else {
        await activateUser(selectedEmployee.id).unwrap();
        setToast({
          title: 'Success',
          message: `${selectedEmployee.staffName} has been activated successfully`,
          type: 'success',
        });
      }
      refetch();
    } catch (error: any) {
      console.error('Action error:', error);
      setToast({
        title: 'Error',
        message: error?.data?.message || `Failed to ${actionType} employee`,
        type: 'error',
      });
    } finally {
      setShowConfirmModal(false);
      setSelectedEmployee(null);
    }
  };
  
  const handleImportClick = () => {
    setShowImportModal(true);
    setImportFile(null);
    setImportMessage({ type: '', text: '' });
  };
  
  const handleCloseModal = () => {
    setShowImportModal(false);
    setImportFile(null);
    setImportMessage({ type: '', text: '' });
    if (fileInputRef.current) fileInputRef.current.value = '';
  };
  
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setImportFile(e.target.files[0]);
      setImportMessage({ type: '', text: '' });
    }
  };
  
  const handleImportSubmit = async () => {
    if (!importFile) {
      setImportMessage({ type: 'error', text: 'Please select an Excel file to proceed.' });
      return;
    }

    const token = sessionStorage.getItem('accessToken');
    
    if (!token) {
      setImportMessage({ type: 'error', text: 'Session expired. Please log in again.' });
      return;
    }

    const formData = new FormData();
    formData.append('file', importFile);

    setImportLoading(true);
    setImportMessage({ type: '', text: '' });

    try {
      const response = await axios.post('http://localhost:8080/api/v1/employees/import', formData, {
        headers: { 
          'Content-Type': 'multipart/form-data',
          'Authorization': `Bearer ${token}` 
        }
      });

      setImportMessage({ 
        type: 'success', 
        text: typeof response.data === 'string' ? response.data : 'Employee data imported successfully!' 
      });
      
      setImportFile(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
      
      setTimeout(() => {
        refetch();
        handleCloseModal();
      }, 2000);
      
    } catch (error: any) {
      if (error.response) {
        const status = error.response.status;
        if (status === 403) {
          setImportMessage({ type: 'error', text: 'Access Denied: Administrator privileges required.' });
        } else if (status === 401) {
          setImportMessage({ type: 'error', text: 'Authentication failed. Please log in again.' });
        } else if (status === 400) {
          setImportMessage({ type: 'error', text: error.response.data || 'Invalid file format or duplicate staff numbers detected.' });
        } else {
          setImportMessage({ type: 'error', text: error.response.data || 'Import failed. Please verify the Excel format.' });
        }
      } else {
        setImportMessage({ type: 'error', text: 'Connection Error: Unable to reach the server.' });
      }
    } finally {
      setImportLoading(false);
    }
  };
  
  const handleResetFilters = () => {
    setFilterDepartment('');
    setFilterPosition('');
    setFilterStatus('');
    setSearchTerm('');
    setStartDate('');
    setEndDate('');
    setCurrentPage(0);
  };
  
  const handleNextPage = () => {
    if (currentPage < totalPages - 1) {
      setCurrentPage(currentPage + 1);
    }
  };
  
  const handlePrevPage = () => {
    if (currentPage > 0) {
      setCurrentPage(currentPage - 1);
    }
  };
  
  const getActiveFilterCount = () => {
    let count = 0;
    if (filterDepartment) count++;
    if (filterPosition) count++;
    if (filterStatus) count++;
    if (searchTerm) count++;
    if (startDate) count++;
    if (endDate) count++;
    return count;
  };
  
  const getStatusBadge = (isActive: boolean) => {
    if (isActive) {
      return (
        <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
          <UserCheck className="w-3 h-3 mr-1" />
          Active
        </span>
      );
    } else {
      return (
        <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800">
          <UserX className="w-3 h-3 mr-1" />
          Inactive
        </span>
      );
    }
  };
  
  // Show loading for employees or departments/positions
  if (isLoading || deptLoading || posLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#044f76]"></div>
      </div>
    );
  }

  if (!canRead) {
    return (
      <div className="max-w-7xl mx-auto px-4">
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-red-700">
          <p>You don't have permission to view employee records.</p>
          <p className="text-sm mt-1">Please contact your administrator.</p>
        </div>
      </div>
    );
  }

  if (error) {
    console.error('API Error:', error);
    return (
      <div className="max-w-7xl mx-auto px-4">
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-red-700">
          <p>Failed to load employee data.</p>
          <button 
            onClick={() => refetch()} 
            className="mt-2 px-3 py-1 bg-red-100 text-red-700 rounded hover:bg-red-200"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }
  
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      {/* Toast Notification */}
      {toast && (
        <Toast
          message={toast.message}
          title={toast.title}
          type={toast.type}
          onClose={closeToast}
          duration={4000}
        />
      )}

      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-lg" style={{ backgroundColor: '#044f76' }}>
              <Users className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-800">Employee Directory</h1>
              <p className="text-gray-500 text-sm mt-0.5">View, manage, and access employee records</p>
            </div>
          </div>
          
          {/* Sort Button + View Toggle */}
          <div className="flex items-center gap-2">
            <button
              onClick={handleSortByName}
              className="flex items-center gap-2 px-3 py-2 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50 transition-all"
              title={sortOrder === 'asc' ? 'Sort A to Z' : 'Sort Z to A'}
            >
              {sortOrder === 'asc' ? (
                <ArrowUpAZ className="w-4 h-4" />
              ) : (
                <ArrowDownZA className="w-4 h-4" />
              )}
              <span className="text-sm font-medium">Sort by Name</span>
            </button>
            
            <div className="flex items-center gap-2 bg-gray-100 rounded-lg p-1">
              <button
                onClick={() => setViewMode('table')}
                className={`p-2 rounded-md transition-colors ${viewMode === 'table' ? 'bg-white shadow-sm text-[#044f76]' : 'text-gray-500 hover:text-gray-700'}`}
              >
                <List className="w-4 h-4" />
              </button>
              <button
                onClick={() => setViewMode('grid')}
                className={`p-2 rounded-md transition-colors ${viewMode === 'grid' ? 'bg-white shadow-sm text-[#044f76]' : 'text-gray-500 hover:text-gray-700'}`}
              >
                <Grid3x3 className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
      
      {/* Search and Filter Bar */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 mb-6">
        <div className="p-4">
          <div className="flex flex-col lg:flex-row gap-4">
            {/* Search Input */}
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search by name, staff number, or email..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#044f76]/20 focus:border-[#044f76] transition-all"
              />
            </div>
            
            {/* Action Buttons */}
            <div className="flex gap-3">
              <button
                onClick={() => setShowFilters(!showFilters)}
                className={`px-4 py-2.5 rounded-lg border transition-all flex items-center gap-2 ${
                  showFilters || getActiveFilterCount() > 0
                    ? 'bg-[#044f76] text-white border-[#044f76]'
                    : 'border-gray-300 text-gray-700 hover:bg-gray-50'
                }`}
              >
                <Filter className="w-4 h-4" />
                <span>Filters</span>
                {getActiveFilterCount() > 0 && (
                  <span className="ml-1 bg-white text-[#044f76] rounded-full px-1.5 py-0.5 text-xs font-semibold">
                    {getActiveFilterCount()}
                  </span>
                )}
                <ChevronDown className={`w-4 h-4 transition-transform ${showFilters ? 'rotate-180' : ''}`} />
              </button>
              
              {canImport && (
                <button
                  onClick={handleImportClick}
                  className="px-4 py-2.5 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-all flex items-center gap-2"
                >
                  <Upload className="w-4 h-4" />
                  Import
                </button>
              )}
              
              {canCreate && (
                <button
                  onClick={() => navigate('/employee/add')}
                  className="px-4 py-2.5 bg-[#044f76] text-white rounded-lg hover:bg-[#033d5a] transition-all flex items-center gap-2"
                >
                  <UserPlus className="w-4 h-4" />
                  Add Employee
                </button>
              )}
            </div>
          </div>
          
          {/* Advanced Filters Panel */}
          {showFilters && (
            <div className="mt-4 pt-4 border-t border-gray-100">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Department</label>
                  <div className="relative">
                    <Building2 className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <select
                      value={filterDepartment}
                      onChange={(e) => setFilterDepartment(e.target.value)}
                      className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#044f76]/20 focus:border-[#044f76]"
                    >
                      <option value="">All Departments</option>
                      {departments.map((dept) => (
                        <option key={dept} value={dept}>{dept}</option>
                      ))}
                    </select>
                  </div>
                </div>
                
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Position</label>
                  <div className="relative">
                    <Briefcase className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <select
                      value={filterPosition}
                      onChange={(e) => setFilterPosition(e.target.value)}
                      className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#044f76]/20 focus:border-[#044f76]"
                    >
                      <option value="">All Positions</option>
                      {positions.map((pos) => (
                        <option key={pos} value={pos}>{pos}</option>
                      ))}
                    </select>
                  </div>
                </div>
                
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Status</label>
                  <div className="relative">
                    <UserCheck className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <select
                      value={filterStatus}
                      onChange={(e) => setFilterStatus(e.target.value)}
                      className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#044f76]/20 focus:border-[#044f76]"
                    >
                      <option value="">All Status</option>
                      <option value="true">Active</option>
                      <option value="false">Inactive</option>
                    </select>
                  </div>
                </div>
              </div>
              
              {/* Date Filter Section */}
              <div className="mt-4 pt-3 border-t border-gray-100">
                <div className="flex items-center justify-between mb-2">
                  <label className="block text-xs font-medium text-gray-700">
                    Join Date (Appointment Date)
                  </label>
                  <button
                    type="button"
                    onClick={() => setShowDateRange(!showDateRange)}
                    className="text-xs text-[#044f76] hover:underline"
                  >
                    {showDateRange ? 'Single Date' : 'Date Range'}
                  </button>
                </div>
                
                {!showDateRange ? (
                  <div className="relative w-64">
                    <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type="date"
                      value={startDate}
                      onChange={(e) => {
                        setStartDate(e.target.value);
                        setEndDate('');
                      }}
                      className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#044f76]/20 focus:border-[#044f76]"
                    />
                  </div>
                ) : (
                  <div className="flex gap-2">
                    <div className="relative w-56">
                      <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <input
                        type="date"
                        placeholder="From"
                        value={startDate}
                        onChange={(e) => setStartDate(e.target.value)}
                        className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#044f76]/20 focus:border-[#044f76]"
                      />
                    </div>
                    <span className="text-gray-400 self-center">to</span>
                    <div className="relative w-56">
                      <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <input
                        type="date"
                        placeholder="To"
                        value={endDate}
                        onChange={(e) => setEndDate(e.target.value)}
                        min={startDate}
                        className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#044f76]/20 focus:border-[#044f76]"
                      />
                    </div>
                  </div>
                )}
                
                {(startDate || endDate) && (
                  <div className="mt-2 flex flex-wrap gap-2">
                    {startDate && (
                      <span className="inline-flex items-center gap-1 px-2 py-1 bg-cyan-100 text-cyan-700 rounded-full text-xs">
                        From: {new Date(startDate).toLocaleDateString()}
                        <button onClick={() => { setStartDate(''); setEndDate(''); }} className="hover:text-cyan-900">
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    )}
                    {endDate && (
                      <span className="inline-flex items-center gap-1 px-2 py-1 bg-cyan-100 text-cyan-700 rounded-full text-xs">
                        To: {new Date(endDate).toLocaleDateString()}
                        <button onClick={() => setEndDate('')} className="hover:text-cyan-900">
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    )}
                    <button
                      onClick={() => { setStartDate(''); setEndDate(''); }}
                      className="inline-flex items-center gap-1 px-2 py-1 bg-gray-100 text-gray-700 rounded-full text-xs hover:bg-gray-200"
                    >
                      Clear dates
                    </button>
                  </div>
                )}
              </div>
              
              {/* Active Filters Display */}
              {getActiveFilterCount() > 0 && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {searchTerm && (
                    <span className="inline-flex items-center gap-1 px-2 py-1 bg-blue-100 text-blue-700 rounded-full text-xs">
                      Search: {searchTerm}
                      <button onClick={() => setSearchTerm('')} className="hover:text-blue-900">
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  )}
                  {filterDepartment && (
                    <span className="inline-flex items-center gap-1 px-2 py-1 bg-green-100 text-green-700 rounded-full text-xs">
                      Dept: {filterDepartment}
                      <button onClick={() => setFilterDepartment('')} className="hover:text-green-900">
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  )}
                  {filterPosition && (
                    <span className="inline-flex items-center gap-1 px-2 py-1 bg-purple-100 text-purple-700 rounded-full text-xs">
                      Position: {filterPosition}
                      <button onClick={() => setFilterPosition('')} className="hover:text-purple-900">
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  )}
                  {filterStatus && (
                    <span className="inline-flex items-center gap-1 px-2 py-1 bg-orange-100 text-orange-700 rounded-full text-xs">
                      Status: {filterStatus === 'true' ? 'Active' : 'Inactive'}
                      <button onClick={() => setFilterStatus('')} className="hover:text-orange-900">
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  )}
                  <button
                    onClick={handleResetFilters}
                    className="inline-flex items-center gap-1 px-2 py-1 bg-gray-100 text-gray-700 rounded-full text-xs hover:bg-gray-200"
                  >
                    Clear all filters
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
      
      {/* Rows per page selector - Top Left Corner of Table */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-3">
          <label className="text-sm text-gray-600">Rows per page:</label>
          <select
            value={itemsPerPage}
            onChange={(e) => {
              setItemsPerPage(Number(e.target.value));
              setCurrentPage(0);
            }}
            className="px-2 py-1.5 border border-gray-300 rounded-md text-sm focus:ring-[#044f76] focus:border-[#044f76] bg-white"
          >
            <option value={5}>5</option>
            <option value={10}>10</option>
            <option value={20}>20</option>
            <option value={50}>50</option>
          </select>
        </div>
        <div className="text-sm text-gray-500">
          Total: {totalElements} employees
        </div>
      </div>
      
      {/* Employee Table/Grid View */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        {viewMode === 'table' ? (
          <>
            {/* <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Staff No.</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Staff Name</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Email</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Department</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Position</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Join Date</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead> */}
                <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50 border-b border-gray-200">
  <tr>
    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
      <div className="min-w-[70px] w-[70px]">Staff No.</div>
    </th>
    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
      <div className="min-w-[160px] w-[160px]">Staff Name</div>
    </th>
    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
      <div className="min-w-[110px] w-[110px]">Email</div>
    </th>
    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
      <div className="min-w-[90px] w-[90px]">Department</div>
    </th>
    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
      <div className="min-w-[90px] w-[90px]">Position</div>
    </th>
    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
      <div className="min-w-[85px] w-[85px]">Join Date</div>
    </th>
    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
      <div className="min-w-[65px] w-[65px]">Status</div>
    </th>
    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
      <div className="min-w-[95px] w-[95px] text-right">Actions</div>
    </th>
  </tr>
</thead>
                <tbody className="divide-y divide-gray-200">
                  {employees.length === 0 && (
                    <tr>
                      <td colSpan={8} className="px-6 py-10 text-center text-sm text-gray-500">
                        No employee records found.
                      </td>
                    </tr>
                  )}
                  {employees.map((employee: any) => (
                    <tr key={employee.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4 text-sm font-medium text-gray-900">{employee.staffNo}</td>
                      <td className="px-6 py-4 text-sm font-medium text-gray-900">{employee.staffName}</td>
                     <td className="px-6 py-4 text-sm text-gray-600">
  <span 
    className="cursor-pointer hover:text-[#044f76] transition-colors"
    title="Click to reveal full email"
    onClick={(e) => {
      const target = e.currentTarget;
      if (target.textContent === employee.email) {
        // If showing full email, go back to masked (username + ***** + .com)
        const [username, domain] = employee.email.split('@');
        const masked = `${username}*****.${domain.split('.')[1]}`;
        target.textContent = masked;
      } else {
        // Show full email
        target.textContent = employee.email;
      }
    }}
  >
    {(() => {
      const [username, domain] = employee.email.split('@');
      return `${username}*****.${domain.split('.')[1]}`;
    })()}
  </span>
</td>
                      <td className="px-6 py-4 text-sm text-gray-600">{employee.department || '-'}</td>
                      <td className="px-6 py-4 text-sm text-gray-600">{employee.position || '-'}</td>
                      <td className="px-6 py-4 text-sm text-gray-600">
                        {employee.joinDate ? formatDate(employee.joinDate) : '-'}
                      </td>
                      <td className="px-6 py-4">{getStatusBadge(employee.isActive)}</td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-3">
                          <button
                            onClick={() => handleDetail(employee.id)}
                            className="p-1.5 text-gray-600 hover:text-blue-600 transition-colors rounded-lg hover:bg-blue-50"
                            title="View Details"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          {canUpdate && (
                            <button
                              onClick={() => handleEdit(employee.id)}
                              className="p-1.5 text-blue-600 hover:text-blue-800 transition-colors rounded-lg hover:bg-blue-50"
                              title="Edit Employee"
                            >
                              <Edit className="w-4 h-4" />
                            </button>
                          )}
                          {hasDeletePermission && employee.isActive && (
                            <button
                              onClick={() => handleDeactivate(employee)}
                              className="p-1.5 text-red-600 hover:text-red-800 rounded-lg hover:bg-red-50"
                              title="Deactivate Account"
                              disabled={isProcessing}
                            >
                              <PowerOff className="w-4 h-4" />
                            </button>
                          )}
                          {hasDeletePermission && !employee.isActive && (
                            <button
                              onClick={() => handleActivate(employee)}
                              className="p-1.5 text-green-600 hover:text-green-800 rounded-lg hover:bg-green-50"
                              title="Activate Account"
                              disabled={isProcessing}
                            >
                              <Power className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        ) : (
          <div className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {employees.length === 0 && (
                <div className="col-span-full text-center py-10 text-sm text-gray-500">
                  No employee records found.
                </div>
              )}
              {employees.map((employee: any) => (
                <div key={employee.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-lg transition-all hover:border-[#044f76]/20">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#044f76] to-[#066a9e] flex items-center justify-center text-white font-semibold">
                        {employee.staffName?.charAt(0) || 'E'}
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-900">{employee.staffName}</h3>
                        <p className="text-xs text-gray-500">{employee.staffNo}</p>
                        <p className="text-xs text-gray-400 mt-1">
                          Joined: {employee.joinDate ? new Date(employee.joinDate).toLocaleDateString('en-GB') : '-'}
                        </p>
                      </div>
                    </div>
                    {getStatusBadge(employee.isActive)}
                  </div>
                  
                  <div className="space-y-2 mt-3">
                    <div className="flex items-center gap-2 text-sm">
  <Mail className="w-3.5 h-3.5 text-gray-400" />
  <span 
    className="text-gray-600 truncate cursor-pointer hover:text-[#044f76] transition-colors"
    title="Click to reveal full email"
    onClick={(e) => {
      const target = e.currentTarget;
      if (target.textContent === employee.email) {
        const [username, domain] = employee.email.split('@');
        const masked = `${username}*****.${domain.split('.')[1]}`;
        target.textContent = masked;
      } else {
        target.textContent = employee.email;
      }
    }}
  >
    {(() => {
      const [username, domain] = employee.email.split('@');
      return `${username}*****.${domain.split('.')[1]}`;
    })()}
  </span>
</div>
                    <div className="flex items-center gap-2 text-sm">
                      <Building2 className="w-3.5 h-3.5 text-gray-400" />
                      <span className="text-gray-600">{employee.department || '-'}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <Briefcase className="w-3.5 h-3.5 text-gray-400" />
                      <span className="text-gray-600">{employee.position || '-'}</span>
                    </div>
                  </div>
                  
                  <div className="flex gap-2 mt-4 pt-3 border-t border-gray-100">
                    <button
                      onClick={() => handleDetail(employee.id)}
                      className="flex-1 px-3 py-1.5 text-sm text-gray-600 hover:text-blue-600 border border-gray-200 rounded-lg hover:border-blue-200 transition-colors flex items-center justify-center gap-1"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      View
                    </button>
                    {canUpdate && (
                      <button
                        onClick={() => handleEdit(employee.id)}
                        className="flex-1 px-3 py-1.5 text-sm text-blue-600 border border-blue-200 rounded-lg hover:bg-blue-50 transition-colors flex items-center justify-center gap-1"
                      >
                        <Edit className="w-3.5 h-3.5" />
                        Edit
                      </button>
                    )}
                    {hasDeletePermission && employee.isActive && (
                      <button
                        onClick={() => handleDeactivate(employee)}
                        className="p-1.5 text-red-600 hover:text-red-800 rounded-lg hover:bg-red-50"
                        title="Deactivate Account"
                        disabled={isProcessing}
                      >
                        <PowerOff className="w-4 h-4" />
                      </button>
                    )}
                    {hasDeletePermission && !employee.isActive && (
                      <button
                        onClick={() => handleActivate(employee)}
                        className="p-1.5 text-green-600 hover:text-green-800 rounded-lg hover:bg-green-50"
                        title="Activate Account"
                        disabled={isProcessing}
                      >
                        <Power className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
        
        {/* Pagination */}
        {totalPages > 1 && (
          <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-between flex-wrap gap-3 bg-gray-50">
            <div className="text-sm text-gray-600">
              Showing {currentPage * itemsPerPage + 1} to {Math.min((currentPage + 1) * itemsPerPage, totalElements)} of {totalElements} employees
            </div>
            <div className="flex gap-2">
              <button
                onClick={handlePrevPage}
                disabled={currentPage === 0}
                className="px-3 py-1.5 rounded-md border border-gray-300 disabled:opacity-50 hover:bg-white transition-colors flex items-center gap-1"
              >
                <ChevronLeft className="w-4 h-4" />
                Previous
              </button>
              <button
                onClick={handleNextPage}
                disabled={currentPage >= totalPages - 1}
                className="px-3 py-1.5 rounded-md border border-gray-300 disabled:opacity-50 hover:bg-white transition-colors flex items-center gap-1"
              >
                Next
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Import Modal */}
      {showImportModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
              <h2 className="text-xl font-bold text-gray-800">Bulk Import Employee Data</h2>
              <button onClick={handleCloseModal} className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors">
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>
            
            <div className="p-6">
              <p className="text-sm text-gray-600 mb-4">
                Upload an Excel file (.xlsx or .xls) containing employee records for bulk registration.
              </p>
              
              <label className={`flex flex-col items-center justify-center border-2 border-dashed rounded-xl p-8 transition-all cursor-pointer bg-gray-50/50 
                ${importFile ? 'border-green-400 bg-green-50/20' : 'border-gray-300 hover:border-[#044f76] hover:bg-gray-50'}`}>
                
                <input type="file" ref={fileInputRef} accept=".xlsx, .xls" onChange={handleFileChange} className="hidden" />
                
                {importFile ? (
                  <FileSpreadsheet className="w-16 h-16 text-green-600 mb-3" />
                ) : (
                  <Upload className="w-16 h-16 text-gray-400 mb-3" />
                )}
                
                <p className="text-base text-gray-700 mb-1 font-medium text-center">
                  {importFile ? importFile.name : "Click to select an Excel file"}
                </p>
                <p className="text-xs text-gray-400">Supports .xlsx and .xls formats</p>
              </label>

              {importMessage.text && (
                <div className={`mt-5 p-4 rounded-lg flex items-start space-x-3 border-l-4 ${
                  importMessage.type === 'success' 
                    ? 'bg-green-50 text-green-800 border-green-500' 
                    : 'bg-red-50 text-red-800 border-red-500'
                }`}>
                  {importMessage.type === 'success' ? (
                    <FileCheck className="w-5 h-5 mt-0.5 text-green-600 shrink-0" />
                  ) : (
                    <AlertCircle className="w-5 h-5 mt-0.5 text-red-600 shrink-0" />
                  )}
                  <div>
                    <p className="font-semibold text-sm">{importMessage.type === 'success' ? 'Import Successful' : 'Import Failed'}</p>
                    <p className="text-xs opacity-90 mt-0.5">{importMessage.text}</p>
                  </div>
                </div>
              )}

              <div className="mt-5 p-3 bg-amber-50 rounded-lg border border-amber-200">
                <p className="text-xs text-amber-700">
                  <span className="font-semibold">Important:</span> Ensure staff numbers in the Excel file are unique and do not already exist in the system.
                </p>
              </div>
            </div>
            
            <div className="px-6 py-4 border-t border-gray-200 bg-gray-50 rounded-b-2xl flex justify-end gap-3">
              <button onClick={handleCloseModal} className="px-5 py-2.5 border border-gray-300 rounded-lg text-gray-700 font-medium hover:bg-gray-100 transition-colors">
                Cancel
              </button>
              <button
                onClick={handleImportSubmit}
                disabled={importLoading || !importFile}
                className={`px-5 py-2.5 rounded-lg text-white font-medium flex items-center gap-2 transition-colors ${
                  importLoading || !importFile 
                    ? 'bg-gray-400 cursor-not-allowed' 
                    : 'bg-[#044f76] hover:bg-[#033d5a]'
                }`}
              >
                {importLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Processing...
                  </>
                ) : (
                  <>
                    <Upload className="w-4 h-4" />
                    Import Data
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirm Modal for Deactivate/Activate */}
      {showConfirmModal && selectedEmployee && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full mx-4 overflow-hidden">
            <div className="flex items-center justify-between p-5 border-b bg-gradient-to-r from-gray-50 to-white">
              <div className="flex items-center gap-3">
                <div className={`p-2 rounded-full ${actionType === 'activate' ? 'bg-green-100' : 'bg-red-100'}`}>
                  {actionType === 'activate' ? (
                    <Power className="w-5 h-5 text-green-600" />
                  ) : (
                    <PowerOff className="w-5 h-5 text-red-600" />
                  )}
                </div>
                <h3 className="text-lg font-semibold text-gray-800">
                  {actionType === 'activate' ? 'Activate Account' : 'Deactivate Account'}
                </h3>
              </div>
              <button
                onClick={() => setShowConfirmModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5">
              <p className="text-gray-700 mb-4">
                Are you sure you want to {actionType}{' '}
                <span className="font-semibold">{selectedEmployee.staffName}</span>'s account?
              </p>

              <div className="bg-gray-50 rounded-lg p-3 text-sm space-y-1">
                <div className="flex justify-between">
                  <span className="text-gray-500">Staff Number:</span>
                  <span className="font-medium">{selectedEmployee.staffNo}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Staff Name:</span>
                  <span className="font-medium">{selectedEmployee.staffName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Email:</span>
                  <span className="font-medium">{selectedEmployee.email}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Current Status:</span>
                  <span className={`font-medium ${selectedEmployee.isActive ? 'text-green-600' : 'text-red-600'}`}>
                    {selectedEmployee.isActive ? 'Active' : 'Inactive'}
                  </span>
                </div>
              </div>

              <div className={`mt-4 p-3 rounded-lg border ${actionType === 'activate' ? 'bg-green-50 border-green-200' : 'bg-yellow-50 border-yellow-200'}`}>
                <p className={`text-sm ${actionType === 'activate' ? 'text-green-800' : 'text-yellow-800'}`}>
                  {actionType === 'activate'
                    ? '✅ The user will be able to log in again.'
                    : '⚠️ After deactivation, this user will not be able to log in until reactivated.'}
                </p>
              </div>
            </div>

            <div className="flex justify-end gap-3 p-5 border-t bg-gray-50">
              <button
                onClick={() => setShowConfirmModal(false)}
                className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-100"
              >
                Cancel
              </button>
              <button
                onClick={confirmAction}
                disabled={isProcessing}
                className={`px-4 py-2 rounded-lg text-white flex items-center gap-2 disabled:opacity-50 ${
                  actionType === 'activate'
                    ? 'bg-green-600 hover:bg-green-700'
                    : 'bg-red-600 hover:bg-red-700'
                }`}
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Processing...
                  </>
                ) : (
                  <>
                    {actionType === 'activate' ? (
                      <>
                        <Power className="w-4 h-4" />
                        Yes, Activate
                      </>
                    ) : (
                      <>
                        <PowerOff className="w-4 h-4" />
                        Yes, Deactivate
                      </>
                    )}
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default EmployeeList;