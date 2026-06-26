// // src/pages/admin/AccountUnlock.tsx
// import React, { useState } from "react";
// import {
//   Unlock,
//   Loader2,
//   Search,
//   AlertCircle,
//   CheckCircle,
// } from "lucide-react";
// // ✅ Change import from employeeApi to userApi
// import {
//   useGetAllUsersQuery,
//   useUnlockUserMutation,
// } from "../../features/user/userApi";
// import Toast from "../../components/Toast";

// interface User {
//   id: number;
//   staffNo: string;
//   staffName: string;
//   email: string;
//   isActive: boolean;
//   lockedUntil?: string;
//   failedLoginAttempts?: number;
// }

// const AccountUnlock: React.FC = () => {
//   const [searchTerm, setSearchTerm] = useState("");
//   const [selectedUser, setSelectedUser] = useState<User | null>(null);
//   const [showConfirmDialog, setShowConfirmDialog] = useState(false);
//   const [toast, setToast] = useState<{
//     message: string;
//     type: "success" | "error" | "info";
//   } | null>(null);

//   const { data: users = [], refetch, isLoading } = useGetAllUsersQuery();
//   const [unlockUser, { isLoading: isUnlocking }] = useUnlockUserMutation();

//   // Filter locked users only
//   const lockedUsers = users.filter((user: User) => {
//     const isLocked =
//       user.lockedUntil !== null || (user.failedLoginAttempts || 0) >= 5;
//     const matchesSearch =
//       user.staffNo?.toLowerCase().includes(searchTerm.toLowerCase()) ||
//       user.staffName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
//       user.email?.toLowerCase().includes(searchTerm.toLowerCase());
//     return isLocked && matchesSearch;
//   });

//   const handleUnlock = async () => {
//     if (!selectedUser) return;

//     try {
//       await unlockUser(selectedUser.id).unwrap();
//       setToast({
//         message: `User "${selectedUser.staffName}" has been successfully unlocked.`,
//         type: "success",
//       });
//       setShowConfirmDialog(false);
//       setSelectedUser(null);
//       refetch();
//     } catch (error: any) {
//       setToast({
//         message:
//           error?.data?.message || "Failed to unlock user. Please try again.",
//         type: "error",
//       });
//     }
//   };

//   const getLockStatus = (user: User) => {
//     if (user.lockedUntil && new Date(user.lockedUntil) > new Date()) {
//       return {
//         status: "locked",
//         text: "Locked",
//         color: "text-red-600",
//         bgColor: "bg-red-100",
//       };
//     }
//     if ((user.failedLoginAttempts || 0) >= 5) {
//       return {
//         status: "locked",
//         text: "Locked (Exceeded attempts)",
//         color: "text-orange-600",
//         bgColor: "bg-orange-100",
//       };
//     }
//     return {
//       status: "active",
//       text: "Active",
//       color: "text-green-600",
//       bgColor: "bg-green-100",
//     };
//   };

//   return (
//     <div className="p-6">
//       {/* Toast Notification */}
//       {toast && (
//         <Toast
//           message={toast.message}
//           type={toast.type}
//           onClose={() => setToast(null)}
//           duration={5000}
//         />
//       )}

//       {/* Header */}
//       <div className="mb-6">
//         <div className="flex items-center space-x-3">
//           <div className="p-2 bg-blue-100 rounded-lg">
//             <Unlock className="w-6 h-6 text-blue-600" />
//           </div>
//           <div>
//             <h2 className="text-xl font-semibold text-gray-800">
//               Account Unlock Management
//             </h2>
//             <p className="text-gray-500 text-sm mt-1">
//               View and unlock user accounts that are currently locked due to
//               failed login attempts
//             </p>
//           </div>
//         </div>
//       </div>

//       {/* Search Bar */}
//       <div className="mb-6">
//         <div className="relative max-w-md">
//           <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
//           <input
//             type="text"
//             placeholder="Search by Staff No, Name, or Email..."
//             value={searchTerm}
//             onChange={(e) => setSearchTerm(e.target.value)}
//             className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#044f76] focus:border-transparent"
//           />
//         </div>
//       </div>

//       {/* Loading State */}
//       {isLoading && (
//         <div className="flex justify-center py-12">
//           <Loader2 className="w-8 h-8 animate-spin text-gray-400" />
//         </div>
//       )}

//       {/* Empty State */}
//       {!isLoading && lockedUsers.length === 0 && (
//         <div className="text-center py-12 bg-gray-50 rounded-lg border">
//           <CheckCircle className="w-12 h-12 text-green-400 mx-auto mb-3" />
//           <h3 className="text-lg font-medium text-gray-800">
//             No Locked Accounts
//           </h3>
//           <p className="text-gray-500 mt-1">
//             All user accounts are currently active and unlocked.
//           </p>
//         </div>
//       )}

//       {/* Users Table */}
//       {!isLoading && lockedUsers.length > 0 && (
//         <div className="overflow-x-auto border rounded-lg">
//           <table className="min-w-full divide-y divide-gray-200">
//             <thead className="bg-gray-50">
//               <tr>
//                 <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//                   Staff No
//                 </th>
//                 <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//                   Name
//                 </th>
//                 <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//                   Email
//                 </th>
//                 <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//                   Status
//                 </th>
//                 <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//                   Failed Attempts
//                 </th>
//                 <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
//                   Action
//                 </th>
//               </tr>
//             </thead>
//             <tbody className="bg-white divide-y divide-gray-200">
//               {lockedUsers.map((user: User) => {
//                 const lockStatus = getLockStatus(user);
//                 return (
//                   <tr key={user.id} className="hover:bg-gray-50">
//                     <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
//                       {user.staffNo}
//                     </td>
//                     <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
//                       {user.staffName}
//                     </td>
//                     <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
//                       {user.email}
//                     </td>
//                     <td className="px-6 py-4 whitespace-nowrap">
//                       <span
//                         className={`px-2 py-1 text-xs font-semibold rounded-full ${lockStatus.bgColor} ${lockStatus.color}`}
//                       >
//                         {lockStatus.text}
//                       </span>
//                     </td>
//                     <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
//                       {user.failedLoginAttempts || 0} / 5
//                     </td>
//                     <td className="px-6 py-4 whitespace-nowrap text-right">
//                       <button
//                         onClick={() => {
//                           setSelectedUser(user);
//                           setShowConfirmDialog(true);
//                         }}
//                         className="inline-flex items-center px-3 py-1.5 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors"
//                       >
//                         <Unlock className="w-3.5 h-3.5 mr-1" />
//                         Unlock
//                       </button>
//                     </td>
//                   </tr>
//                 );
//               })}
//             </tbody>
//           </table>
//         </div>
//       )}

//       {/* Confirm Dialog */}
//       {showConfirmDialog && selectedUser && (
//         <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
//           <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
//             <div className="flex items-center space-x-3 mb-4">
//               <div className="p-2 bg-yellow-100 rounded-full">
//                 <AlertCircle className="w-6 h-6 text-yellow-600" />
//               </div>
//               <h3 className="text-lg font-semibold text-gray-800">
//                 Confirm Unlock
//               </h3>
//             </div>
//             <p className="text-gray-600 mb-2">
//               Are you sure you want to unlock the following account?
//             </p>
//             <div className="bg-gray-50 p-3 rounded-lg mb-4">
//               <p className="text-sm">
//                 <span className="font-medium">Staff No:</span>{" "}
//                 {selectedUser.staffNo}
//               </p>
//               <p className="text-sm mt-1">
//                 <span className="font-medium">Name:</span>{" "}
//                 {selectedUser.staffName}
//               </p>
//               <p className="text-sm mt-1">
//                 <span className="font-medium">Email:</span> {selectedUser.email}
//               </p>
//             </div>
//             <p className="text-sm text-gray-500 mb-4">
//               After unlocking, the user will be able to log in again with their
//               credentials.
//             </p>
//             <div className="flex justify-end space-x-3">
//               <button
//                 onClick={() => {
//                   setShowConfirmDialog(false);
//                   setSelectedUser(null);
//                 }}
//                 className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
//                 disabled={isUnlocking}
//               >
//                 Cancel
//               </button>
//               <button
//                 onClick={handleUnlock}
//                 disabled={isUnlocking}
//                 className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2 disabled:opacity-50"
//               >
//                 {isUnlocking ? (
//                   <>
//                     <Loader2 className="w-4 h-4 animate-spin" />
//                     <span>Unlocking...</span>
//                   </>
//                 ) : (
//                   <>
//                     <Unlock className="w-4 h-4" />
//                     <span>Unlock Account</span>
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

// export default AccountUnlock;

// // src/pages/admin/AccountUnlock.tsx
// import React, { useState } from "react";
// import {
//   Unlock,
//   Loader2,
//   Search,
//   AlertCircle,
//   CheckCircle,
// } from "lucide-react";
// import {
//   useGetLockedUsersQuery, // ✅ Change to useGetLockedUsersQuery
//   useUnlockUserMutation,
// } from "../../features/user/userApi";
// import Toast from "../../components/Toast";

// interface User {
//   id: number;
//   staffNo: string;
//   staffName: string;
//   email: string;
//   isActive: boolean;
//   lockedUntil?: string;
//   failedLoginAttempts?: number;
//   department?: string;
//   position?: string;
// }

// const AccountUnlock: React.FC = () => {
//   const [searchTerm, setSearchTerm] = useState("");
//   const [selectedUser, setSelectedUser] = useState<User | null>(null);
//   const [showConfirmDialog, setShowConfirmDialog] = useState(false);
//   const [toast, setToast] = useState<{
//     message: string;
//     type: "success" | "error" | "info";
//   } | null>(null);

//   // ✅ Use getLockedUsersQuery instead
//   const {
//     data: users = [],
//     refetch,
//     isLoading,
//     error,
//   } = useGetLockedUsersQuery();

//   // ✅ Log for debugging
//   console.log("🔍 Locked users data:", users);
//   console.log("🔍 Loading state:", isLoading);
//   console.log("🔍 Error state:", error);

//   const [unlockUser, { isLoading: isUnlocking }] = useUnlockUserMutation();

//   // Filter locked users only (already filtered by backend, but keep search)
//   const filteredUsers = users.filter((user: User) => {
//     const matchesSearch =
//       user.staffNo?.toLowerCase().includes(searchTerm.toLowerCase()) ||
//       user.staffName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
//       user.email?.toLowerCase().includes(searchTerm.toLowerCase());
//     return matchesSearch;
//   });

//   const handleUnlock = async () => {
//     if (!selectedUser) return;

//     try {
//       await unlockUser(selectedUser.id).unwrap();
//       setToast({
//         message: `User "${selectedUser.staffName}" has been successfully unlocked.`,
//         type: "success",
//       });
//       setShowConfirmDialog(false);
//       setSelectedUser(null);
//       refetch();
//     } catch (error: any) {
//       setToast({
//         message:
//           error?.data?.message || "Failed to unlock user. Please try again.",
//         type: "error",
//       });
//     }
//   };

//   const getLockStatus = (user: User) => {
//     if (user.lockedUntil && new Date(user.lockedUntil) > new Date()) {
//       return {
//         status: "locked",
//         text: "Locked",
//         color: "text-red-600",
//         bgColor: "bg-red-100",
//       };
//     }
//     if ((user.failedLoginAttempts || 0) >= 5) {
//       return {
//         status: "locked",
//         text: "Locked (Exceeded attempts)",
//         color: "text-orange-600",
//         bgColor: "bg-orange-100",
//       };
//     }
//     return {
//       status: "active",
//       text: "Active",
//       color: "text-green-600",
//       bgColor: "bg-green-100",
//     };
//   };

//   return (
//     <div className="p-6">
//       {/* Toast Notification */}
//       {toast && (
//         <Toast
//           message={toast.message}
//           type={toast.type}
//           onClose={() => setToast(null)}
//           duration={5000}
//         />
//       )}

//       {/* Header */}
//       <div className="mb-6">
//         <div className="flex items-center space-x-3">
//           <div className="p-2 bg-blue-100 rounded-lg">
//             <Unlock className="w-6 h-6 text-blue-600" />
//           </div>
//           <div>
//             <h2 className="text-xl font-semibold text-gray-800">
//               Account Unlock Management
//             </h2>
//             <p className="text-gray-500 text-sm mt-1">
//               View and unlock user accounts that are currently locked due to
//               failed login attempts
//             </p>
//           </div>
//         </div>
//       </div>

//       {/* Search Bar */}
//       <div className="mb-6">
//         <div className="relative max-w-md">
//           <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
//           <input
//             type="text"
//             placeholder="Search by Staff No, Name, or Email..."
//             value={searchTerm}
//             onChange={(e) => setSearchTerm(e.target.value)}
//             className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#044f76] focus:border-transparent"
//           />
//         </div>
//       </div>

//       {/* Loading State */}
//       {isLoading && (
//         <div className="flex justify-center py-12">
//           <Loader2 className="w-8 h-8 animate-spin text-gray-400" />
//         </div>
//       )}

//       {/* Error State */}
//       {error && (
//         <div className="text-center py-12 bg-red-50 rounded-lg border border-red-200">
//           <AlertCircle className="w-12 h-12 text-red-400 mx-auto mb-3" />
//           <h3 className="text-lg font-medium text-red-800">
//             Error Loading Data
//           </h3>
//           <p className="text-red-600 mt-1">
//             Failed to load locked users. Please try again later.
//           </p>
//         </div>
//       )}

//       {/* Empty State */}
//       {!isLoading && !error && filteredUsers.length === 0 && (
//         <div className="text-center py-12 bg-gray-50 rounded-lg border">
//           <CheckCircle className="w-12 h-12 text-green-400 mx-auto mb-3" />
//           <h3 className="text-lg font-medium text-gray-800">
//             No Locked Accounts
//           </h3>
//           <p className="text-gray-500 mt-1">
//             All user accounts are currently active and unlocked.
//           </p>
//         </div>
//       )}

//       {/* Users Table */}
//       {!isLoading && !error && filteredUsers.length > 0 && (
//         <div className="overflow-x-auto border rounded-lg">
//           <table className="min-w-full divide-y divide-gray-200">
//             <thead className="bg-gray-50">
//               <tr>
//                 <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//                   Staff No
//                 </th>
//                 <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//                   Name
//                 </th>
//                 <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//                   Email
//                 </th>
//                 <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//                   Department
//                 </th>
//                 <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//                   Position
//                 </th>
//                 <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//                   Status
//                 </th>
//                 <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//                   Failed Attempts
//                 </th>
//                 <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
//                   Action
//                 </th>
//               </tr>
//             </thead>
//             <tbody className="bg-white divide-y divide-gray-200">
//               {filteredUsers.map((user: User) => {
//                 const lockStatus = getLockStatus(user);
//                 return (
//                   <tr key={user.id} className="hover:bg-gray-50">
//                     <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
//                       {user.staffNo}
//                     </td>
//                     <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
//                       {user.staffName}
//                     </td>
//                     <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
//                       {user.email}
//                     </td>
//                     <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
//                       {user.department || "-"}
//                     </td>
//                     <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
//                       {user.position || "-"}
//                     </td>
//                     <td className="px-6 py-4 whitespace-nowrap">
//                       <span
//                         className={`px-2 py-1 text-xs font-semibold rounded-full ${lockStatus.bgColor} ${lockStatus.color}`}
//                       >
//                         {lockStatus.text}
//                       </span>
//                     </td>
//                     <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
//                       {user.failedLoginAttempts || 0} / 5
//                     </td>
//                     <td className="px-6 py-4 whitespace-nowrap text-right">
//                       <button
//                         onClick={() => {
//                           setSelectedUser(user);
//                           setShowConfirmDialog(true);
//                         }}
//                         className="inline-flex items-center px-3 py-1.5 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors"
//                       >
//                         <Unlock className="w-3.5 h-3.5 mr-1" />
//                         Unlock
//                       </button>
//                     </td>
//                   </tr>
//                 );
//               })}
//             </tbody>
//           </table>
//         </div>
//       )}

//       {/* Confirm Dialog - same as before */}
//       {showConfirmDialog && selectedUser && (
//         <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
//           <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
//             <div className="flex items-center space-x-3 mb-4">
//               <div className="p-2 bg-yellow-100 rounded-full">
//                 <AlertCircle className="w-6 h-6 text-yellow-600" />
//               </div>
//               <h3 className="text-lg font-semibold text-gray-800">
//                 Confirm Unlock
//               </h3>
//             </div>
//             <p className="text-gray-600 mb-2">
//               Are you sure you want to unlock the following account?
//             </p>
//             <div className="bg-gray-50 p-3 rounded-lg mb-4">
//               <p className="text-sm">
//                 <span className="font-medium">Staff No:</span>{" "}
//                 {selectedUser.staffNo}
//               </p>
//               <p className="text-sm mt-1">
//                 <span className="font-medium">Name:</span>{" "}
//                 {selectedUser.staffName}
//               </p>
//               <p className="text-sm mt-1">
//                 <span className="font-medium">Email:</span> {selectedUser.email}
//               </p>
//             </div>
//             <p className="text-sm text-gray-500 mb-4">
//               After unlocking, the user will be able to log in again with their
//               credentials.
//             </p>
//             <div className="flex justify-end space-x-3">
//               <button
//                 onClick={() => {
//                   setShowConfirmDialog(false);
//                   setSelectedUser(null);
//                 }}
//                 className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
//                 disabled={isUnlocking}
//               >
//                 Cancel
//               </button>
//               <button
//                 onClick={handleUnlock}
//                 disabled={isUnlocking}
//                 className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2 disabled:opacity-50"
//               >
//                 {isUnlocking ? (
//                   <>
//                     <Loader2 className="w-4 h-4 animate-spin" />
//                     <span>Unlocking...</span>
//                   </>
//                 ) : (
//                   <>
//                     <Unlock className="w-4 h-4" />
//                     <span>Unlock Account</span>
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

// export default AccountUnlock;

// src/pages/admin/AccountUnlock.tsx
import React, { useState } from "react";
import {
  Unlock,
  Loader2,
  Search,
  AlertCircle,
  CheckCircle,
  X,
} from "lucide-react";
import {
  useGetLockedUsersQuery,
  useUnlockUserMutation,
} from "../../features/user/userApi";
import Toast from "../../components/Toast";

interface User {
  id: number;
  staffNo: string;
  staffName: string;
  email: string;
  isActive: boolean;
  lockedUntil?: string;
  failedLoginAttempts?: number;
  department?: string;
  position?: string;
}

const AccountUnlock: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [toast, setToast] = useState<{
    message: string;
    type: "success" | "error" | "info";
  } | null>(null);

  const {
    data: users = [],
    refetch,
    isLoading,
    error,
  } = useGetLockedUsersQuery();

  const [unlockUser, { isLoading: isUnlocking }] = useUnlockUserMutation();

  // Filter by search term
  const filteredUsers = users.filter((user: User) => {
    const matchesSearch =
      user.staffNo?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.staffName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email?.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesSearch;
  });

  const handleUnlock = async () => {
    if (!selectedUser) return;

    try {
      await unlockUser(selectedUser.id).unwrap();

      setToast({
        message: `✅ User "${selectedUser.staffName}" has been successfully unlocked.`,
        type: "success",
      });

      setShowConfirmDialog(false);
      setSelectedUser(null);
      refetch();
    } catch (error: any) {
      console.error("Unlock error:", error);

      let errorMessage = "Failed to unlock user. Please try again.";

      if (error?.data) {
        errorMessage = error.data;
      } else if (error?.message) {
        errorMessage = error.message;
      } else if (error?.status === 403) {
        errorMessage = "You don't have permission to unlock users.";
      } else if (error?.status === 404) {
        errorMessage = "User not found.";
      }

      setToast({
        message: errorMessage,
        type: "error",
      });

      setShowConfirmDialog(false);
      setSelectedUser(null);
    }
  };

  const getLockStatus = (user: User) => {
    if (user.lockedUntil && new Date(user.lockedUntil) > new Date()) {
      return {
        status: "locked",
        text: "Locked",
        color: "text-red-600",
        bgColor: "bg-red-100",
      };
    }
    if ((user.failedLoginAttempts || 0) >= 5) {
      return {
        status: "locked",
        text: "Locked (Exceeded attempts)",
        color: "text-orange-600",
        bgColor: "bg-orange-100",
      };
    }
    return {
      status: "active",
      text: "Active",
      color: "text-green-600",
      bgColor: "bg-green-100",
    };
  };

  // Close modal when clicking outside
  const handleOverlayClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget) {
      setShowConfirmDialog(false);
      setSelectedUser(null);
    }
  };

  return (
    <div className="p-6">
      {/* Toast Notification */}
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
          duration={5000}
        />
      )}

      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-blue-100 rounded-lg">
            <Unlock className="w-6 h-6 text-blue-600" />
          </div>
          <div>
            <h2 className="text-xl font-semibold text-gray-800">
              Account Unlock Management
            </h2>
            <p className="text-gray-500 text-sm mt-1">
              View and unlock user accounts that are currently locked due to
              failed login attempts
            </p>
          </div>
        </div>
      </div>

      {/* Search Bar */}
      <div className="mb-6">
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search by Staff No, Name, or Email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#044f76] focus:border-transparent"
          />
        </div>
      </div>

      {/* Loading State */}
      {isLoading && (
        <div className="flex justify-center py-12">
          <Loader2 className="w-8 h-8 animate-spin text-gray-400" />
        </div>
      )}

      {/* Error State */}
      {error && (
        <div className="text-center py-12 bg-red-50 rounded-lg border border-red-200">
          <AlertCircle className="w-12 h-12 text-red-400 mx-auto mb-3" />
          <h3 className="text-lg font-medium text-red-800">
            Error Loading Data
          </h3>
          <p className="text-red-600 mt-1">
            Failed to load locked users. Please try again later.
          </p>
          <button
            onClick={() => refetch()}
            className="mt-4 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
          >
            Retry
          </button>
        </div>
      )}

      {/* Empty State */}
      {!isLoading && !error && filteredUsers.length === 0 && (
        <div className="text-center py-12 bg-gray-50 rounded-lg border">
          <CheckCircle className="w-12 h-12 text-green-400 mx-auto mb-3" />
          <h3 className="text-lg font-medium text-gray-800">
            No Locked Accounts
          </h3>
          <p className="text-gray-500 mt-1">
            All user accounts are currently active and unlocked.
          </p>
        </div>
      )}

      {/* Users Table */}
      {!isLoading && !error && filteredUsers.length > 0 && (
        <div className="overflow-x-auto border rounded-lg">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Staff No
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Name
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Email
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Department
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Position
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Failed Attempts
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Action
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredUsers.map((user: User) => {
                const lockStatus = getLockStatus(user);
                return (
                  <tr key={user.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {user.staffNo}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                      {user.staffName}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                      {user.email}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                      {user.department || "-"}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                      {user.position || "-"}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span
                        className={`px-2 py-1 text-xs font-semibold rounded-full ${lockStatus.bgColor} ${lockStatus.color}`}
                      >
                        {lockStatus.text}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                      {user.failedLoginAttempts || 0} / 5
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right">
                      <button
                        onClick={() => {
                          setSelectedUser(user);
                          setShowConfirmDialog(true);
                        }}
                        className="inline-flex items-center px-3 py-1.5 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors"
                      >
                        <Unlock className="w-3.5 h-3.5 mr-1" />
                        Unlock
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* ✅ Modal Dialog - Stays within current page (Settings) */}
      {showConfirmDialog && selectedUser && (
        <div className="fixed inset-0 z-[9999]">
          {/* Backdrop - Light color */}
          <div
            className="fixed inset-0 bg-black/40"
            onClick={handleOverlayClick}
          />

          {/* Modal */}
          <div className="flex min-h-full items-center justify-center p-4">
            <div className="relative bg-white rounded-xl shadow-2xl max-w-md w-full">
              {/* Close button */}
              <button
                onClick={() => {
                  setShowConfirmDialog(false);
                  setSelectedUser(null);
                }}
                className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>

              {/* Modal Content */}
              <div className="p-6">
                <div className="flex items-center space-x-3 mb-4">
                  <div className="p-2 bg-blue-100 rounded-full">
                    <AlertCircle className="w-6 h-6 text-blue-600" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-800">
                    Confirm Unlock
                  </h3>
                </div>

                <p className="text-gray-600 mb-3">
                  Are you sure you want to unlock the following account?
                </p>

                <div className="bg-blue-50 p-3 rounded-lg mb-4">
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div className="font-medium text-gray-500">Staff No:</div>
                    <div className="text-gray-800">{selectedUser.staffNo}</div>

                    <div className="font-medium text-gray-500">Name:</div>
                    <div className="text-gray-800">
                      {selectedUser.staffName}
                    </div>

                    <div className="font-medium text-gray-500">Email:</div>
                    <div className="text-gray-800 break-words">
                      {selectedUser.email}
                    </div>

                    <div className="font-medium text-gray-500">Department:</div>
                    <div className="text-gray-800">
                      {selectedUser.department || "-"}
                    </div>

                    <div className="font-medium text-gray-500">Position:</div>
                    <div className="text-gray-800">
                      {selectedUser.position || "-"}
                    </div>
                  </div>
                </div>

                <p className="text-sm text-gray-500 mb-6">
                  After unlocking, the user will be able to log in again with
                  their credentials.
                </p>

                <div className="flex justify-end space-x-3">
                  <button
                    onClick={() => {
                      setShowConfirmDialog(false);
                      setSelectedUser(null);
                    }}
                    className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
                    disabled={isUnlocking}
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleUnlock}
                    disabled={isUnlocking}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2 disabled:opacity-50"
                  >
                    {isUnlocking ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Unlocking...</span>
                      </>
                    ) : (
                      <>
                        <Unlock className="w-4 h-4" />
                        <span>Unlock Account</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AccountUnlock;
