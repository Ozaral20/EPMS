

// // hooks/useFeedback360FormPermissions.ts
// import { useSelector } from "react-redux";
// import type { RootState } from "../app/store";

// interface Feedback360FormPermissions {
//     canView: boolean;
//     canCreate: boolean;
//     canEdit: boolean;
//     canDelete: boolean;
//     canViewVersions: boolean;
//     canRestore: boolean;
//     canImport: boolean;
//     canExport: boolean;
// }

// export const useFeedback360FormPermissions = (): Feedback360FormPermissions => {
//     const user = useSelector((state: RootState) => state.auth.user);
//     const permissions = user?.permissions || [];
//     const role = user?.role;

//     const isAdmin = (): boolean => {
//         if (typeof role === 'string') return role === 'ADMIN';
//         if (role && typeof role === 'object' && 'role' in role) {
//             return (role as any).role === 'ADMIN';
//         }
//         if (Array.isArray(user?.roles) && user.roles.includes('ADMIN')) return true;
//         if (permissions.includes('ADMIN') || permissions.includes('ROLE_ADMIN')) return true;
//         return false;
//     };

//     const isAdminUser = isAdmin();

//     const hasPermission = (permission: string): boolean => {
//         if (isAdminUser) return true;
//         return permissions.includes(permission);
//     };

//     return {
//         canView: hasPermission("360Feedback:READ") || hasPermission("360Feedback:CREATE") || isAdminUser,
//         canCreate: hasPermission("360Feedback:CREATE") || isAdminUser,
//         canEdit: hasPermission("360Feedback:CREATE") || isAdminUser,
//         canDelete: hasPermission("360Feedback:DELETE") || isAdminUser,
//         canViewVersions: hasPermission("360Feedback:READ") || hasPermission("360Feedback:CREATE") || isAdminUser,
//         canRestore: hasPermission("360Feedback:CREATE") || isAdminUser,
//         canImport: isAdminUser,  // Only admin can import
//         canExport: hasPermission("360Feedback:READ") || hasPermission("360Feedback:CREATE") || isAdminUser,
//     };
// };


// hooks/useFeedback360FormPermissions.ts
import { useSelector } from "react-redux";
import type { RootState } from "../app/store";

interface Feedback360FormPermissions {
    canView: boolean;
    canCreate: boolean;
    canEdit: boolean;
    canDelete: boolean;
    canViewVersions: boolean;
    canRestore: boolean;
    canImport: boolean;
    canExport: boolean;
}

export const useFeedback360FormPermissions = (): Feedback360FormPermissions => {
    const user = useSelector((state: RootState) => state.auth.user);
    const permissions = user?.permissions || [];
    const role = user?.role;

    const isAdmin = (): boolean => {
        if (typeof role === 'string') return role === 'ADMIN';
        if (role && typeof role === 'object' && 'role' in role) {
            return (role as any).role === 'ADMIN';
        }
        if (Array.isArray(user?.roles) && user.roles.includes('ADMIN')) return true;
        if (permissions.includes('ADMIN') || permissions.includes('ROLE_ADMIN')) return true;
        return false;
    };

    const isAdminUser = isAdmin();

    const hasPermission = (permission: string): boolean => {
        if (isAdminUser) return true;
        return permissions.some(p => p === permission);
    };

    return {
        // ✅ View forms - need READ, CREATE, or UPDATE
        canView: hasPermission("360Feedback:READ") || hasPermission("360Feedback:CREATE") || hasPermission("360Feedback:UPDATE") || isAdminUser,
        
        // ✅ Create forms - need CREATE
        canCreate: hasPermission("360Feedback:CREATE") || isAdminUser,
        
        // ✅ Edit forms - need CREATE or UPDATE
        canEdit: hasPermission("360Feedback:CREATE") || hasPermission("360Feedback:UPDATE") || isAdminUser,
        
        // ✅ Delete forms - need DELETE
        canDelete: hasPermission("360Feedback:DELETE") || isAdminUser,
        
        // ✅ View versions - need READ, CREATE, or UPDATE
        canViewVersions: hasPermission("360Feedback:READ") || hasPermission("360Feedback:CREATE") || hasPermission("360Feedback:UPDATE") || isAdminUser,
        
        // ✅ Restore forms - need CREATE or UPDATE
        canRestore: hasPermission("360Feedback:CREATE") || hasPermission("360Feedback:UPDATE") || isAdminUser,
        
        // ✅ Import forms - ADMIN only
        canImport: isAdminUser,
        
        // ✅ Export forms - need READ, CREATE, UPDATE, or EXPORT
        canExport: hasPermission("360Feedback:READ") || hasPermission("360Feedback:CREATE") || hasPermission("360Feedback:UPDATE") || hasPermission("360Feedback:EXPORT") || isAdminUser,
    };
};