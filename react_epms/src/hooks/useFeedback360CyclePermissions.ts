// // hooks/useFeedback360CyclePermissions.ts
// import { useSelector } from "react-redux";
// import type { RootState } from "../app/store";

// interface Feedback360CyclePermissions {
//     canView: boolean;
//     canCreate: boolean;
//     canEdit: boolean;
//     canDelete: boolean;
//     canActivate: boolean;
//     canManageProviders: boolean;
// }

// export const useFeedback360CyclePermissions = (): Feedback360CyclePermissions => {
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
//         return permissions.some(p => p === permission);
//     };

//     return {
//         canView: hasPermission("360Feedback:READ") || isAdminUser,
//         canCreate: hasPermission("360Feedback:CREATE") || isAdminUser,
//         canEdit: hasPermission("360Feedback:UPDATE") || isAdminUser,
//         canDelete: hasPermission("360Feedback:DELETE") || isAdminUser,
//         canActivate: isAdminUser,
//         canManageProviders: hasPermission("360Feedback:UPDATE") || isAdminUser,
//     };
// };


// hooks/useFeedback360CyclePermissions.ts
import { useSelector } from "react-redux";
import type { RootState } from "../app/store";

interface Feedback360CyclePermissions {
    canView: boolean;
    canCreate: boolean;
    canEdit: boolean;
    canDelete: boolean;
    canActivate: boolean;
    canManageProviders: boolean;
}

export const useFeedback360CyclePermissions = (): Feedback360CyclePermissions => {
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
        return permissions.includes(permission);
    };

    return {
        canView: hasPermission("360Feedback:READ") || hasPermission("360Feedback:CREATE") || isAdminUser,
        canCreate: hasPermission("360Feedback:CREATE") || isAdminUser,
        canEdit: hasPermission("360Feedback:CREATE") || isAdminUser,
        canDelete: hasPermission("360Feedback:DELETE") || isAdminUser,
        canActivate: isAdminUser,
        canManageProviders: hasPermission("360Feedback:CREATE") || isAdminUser,
    };
};