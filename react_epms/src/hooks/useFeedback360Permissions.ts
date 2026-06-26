


// // hooks/useFeedback360Permissions.ts
// import { useSelector } from "react-redux";
// import type { RootState } from "../app/store";

// interface Feedback360Permissions {
//     // Forms & Cycles permissions
//     canViewFormsCycles: boolean;
//     canCreateFormsCycles: boolean;
//     canEditFormsCycles: boolean;
//     canDeleteFormsCycles: boolean;
//     canRestoreFormsCycles: boolean;
    
//     // Results permissions
//     canViewOwnResults: boolean;
//     canViewTeamResults: boolean;
//     canViewAllResults: boolean;
//     canViewResults: boolean;  // Has ANY view permission
    
//     // Admin
//     isAdmin: boolean;
    
//     // Legacy aliases for backward compatibility
//     canViewForms: boolean;
//     canCreateForms: boolean;
//     canEditForms: boolean;
//     canDeleteForms: boolean;
//     canRestoreForms: boolean;
//     canViewCycles: boolean;
//     canCreateCycles: boolean;
//     canEditCycles: boolean;
//     canDeleteCycles: boolean;
//     canActivateCycles: boolean;
//     canManageProviders: boolean;
// }

// export const useFeedback360Permissions = (): Feedback360Permissions => {
//     const user = useSelector((state: RootState) => state.auth.user);
//     const permissions: string[] = user?.permissions || [];
//     const dataScopes: Record<string, string> = (user as any)?.dataScopes || (user as any)?.dataScope || {};
//     const role = user?.role;

//     const isAdminUser = role === 'ADMIN' || 
//                        (Array.isArray(user?.roles) && user.roles.includes('ROLE_ADMIN'));

//     const hasPermission = (module: string, action: string, dataScope?: string): boolean => {
//         if (isAdminUser) return true;
        
//         const permString = `${module}:${action}`;
//         const hasPerm = permissions.includes(permString);
        
//         if (!hasPerm) return false;
//         if (!dataScope) return true;
        
//         const userDataScope = dataScopes[module];
//         if (userDataScope === 'ALL') return true;
        
//         return userDataScope === dataScope;
//     };

//     // Forms & Cycles - need READ or CREATE
//     const canViewFormsCycles = hasPermission("360Feedback", "READ") || 
//                                hasPermission("360Feedback", "CREATE") || 
//                                isAdminUser;
//     const canCreateFormsCycles = hasPermission("360Feedback", "CREATE") || isAdminUser;
//     const canEditFormsCycles = hasPermission("360Feedback", "CREATE") || isAdminUser;
//     const canDeleteFormsCycles = hasPermission("360Feedback", "DELETE") || isAdminUser;
//     const canRestoreFormsCycles = hasPermission("360Feedback", "CREATE") || isAdminUser;

//     // Results - need any VIEW permission
//     const canViewOwnResults = hasPermission("360Feedback", "VIEW_OWN_SUMMARY", "OWN");
//     const canViewTeamResults = hasPermission("360Feedback", "VIEW_TEAM_SUMMARY", "TEAM");
//     const canViewAllResults = hasPermission("360Feedback", "VIEW_ALL_SUMMARY", "ALL");

//     const canActivateCycles = isAdminUser;
//     const canManageProviders = canEditFormsCycles || isAdminUser;

//     console.log("360 Permission check:", {
//         canViewFormsCycles,
//         canCreateFormsCycles,
//         canViewOwnResults,
//         canViewTeamResults,
//         canViewAllResults,
//         isAdminUser,
//         permissions,
//         dataScopes,
//         userDataScope: dataScopes["360Feedback"]
//     });

//     return {
//         canViewFormsCycles,
//         canCreateFormsCycles,
//         canEditFormsCycles,
//         canDeleteFormsCycles,
//         canRestoreFormsCycles,
        
//         canViewOwnResults,
//         canViewTeamResults,
//         canViewAllResults,
//         canViewResults: canViewOwnResults || canViewTeamResults || canViewAllResults || isAdminUser,
        
//         isAdmin: isAdminUser,
        
//         // Legacy aliases
//         canViewForms: canViewFormsCycles,
//         canCreateForms: canCreateFormsCycles,
//         canEditForms: canEditFormsCycles,
//         canDeleteForms: canDeleteFormsCycles,
//         canRestoreForms: canRestoreFormsCycles,
//         canViewCycles: canViewFormsCycles,
//         canCreateCycles: canCreateFormsCycles,
//         canEditCycles: canEditFormsCycles,
//         canDeleteCycles: canDeleteFormsCycles,
//         canActivateCycles,
//         canManageProviders,
//     };
// };

// hooks/useFeedback360Permissions.ts
import { useSelector } from "react-redux";
import type { RootState } from "../app/store";

interface Feedback360Permissions {
    // Forms & Cycles permissions
    canViewFormsCycles: boolean;
    canCreateFormsCycles: boolean;
    canEditFormsCycles: boolean;
    canDeleteFormsCycles: boolean;
    canRestoreFormsCycles: boolean;
    
    // Results permissions
    canViewOwnResults: boolean;
    canViewTeamResults: boolean;
    canViewDepartmentResults: boolean;
    canViewAllResults: boolean;
    canViewResults: boolean;  // Has ANY view permission
    
    // Admin
    isAdmin: boolean;
    
    // Legacy aliases
    canViewForms: boolean;
    canCreateForms: boolean;
    canEditForms: boolean;
    canDeleteForms: boolean;
    canRestoreForms: boolean;
    canViewCycles: boolean;
    canCreateCycles: boolean;
    canEditCycles: boolean;
    canDeleteCycles: boolean;
    canActivateCycles: boolean;
    canManageProviders: boolean;
    canExportResults: boolean;

}

export const useFeedback360Permissions = (): Feedback360Permissions => {
    const user = useSelector((state: RootState) => state.auth.user);
    const permissions: string[] = user?.permissions || [];
    const dataScopes: Record<string, string> = (user as any)?.dataScopes || (user as any)?.dataScope || {};
    const role = user?.role;

    const isAdminUser = role === 'ADMIN' || 
                       (Array.isArray(user?.roles) && user.roles.includes('ROLE_ADMIN')) ||
                       permissions.includes('ADMIN') || 
                       permissions.includes('ROLE_ADMIN');

    const hasPermission = (permission: string): boolean => {
        if (isAdminUser) return true;
        return permissions.some(p => p === permission);
    };

    // ✅ Forms & Cycles - need READ, CREATE, or UPDATE to view
    const canViewFormsCycles = hasPermission("360Feedback:READ") || 
                               hasPermission("360Feedback:CREATE") || 
                               hasPermission("360Feedback:UPDATE") || 
                               isAdminUser;
    
    // ✅ Create - need CREATE
    const canCreateFormsCycles = hasPermission("360Feedback:CREATE") || isAdminUser;
    
    // ✅ Edit - need CREATE or UPDATE
    const canEditFormsCycles = hasPermission("360Feedback:CREATE") || 
                               hasPermission("360Feedback:UPDATE") || 
                               isAdminUser;
    
    // ✅ Delete - need DELETE
    const canDeleteFormsCycles = hasPermission("360Feedback:DELETE") || isAdminUser;
    // Export - need EXPORT_ALL or be admin
    const canExportResults = hasPermission("360Feedback:EXPORT_ALL") || isAdminUser;
    
    // ✅ Restore - need CREATE or UPDATE
    const canRestoreFormsCycles = hasPermission("360Feedback:CREATE") || 
                                  hasPermission("360Feedback:UPDATE") || 
                                  isAdminUser;

    // ✅ Results - need specific VIEW permission
    const canViewOwnResults = hasPermission("360Feedback:VIEW_OWN_SUMMARY");
    const canViewTeamResults = hasPermission("360Feedback:VIEW_TEAM_SUMMARY");
    const canViewDepartmentResults = hasPermission("360Feedback:VIEW_DEPARTMENT_SUMMARY");
    const canViewAllResults = hasPermission("360Feedback:VIEW_ALL_SUMMARY");

    // ✅ Admin only actions
    const canActivateCycles = isAdminUser;
    
    // ✅ Manage providers - need CREATE to manage
    const canManageProviders = hasPermission("360Feedback:CREATE") || isAdminUser;
    
    console.log("360 Permission check:", {
        canViewFormsCycles,
        canCreateFormsCycles,
        canEditFormsCycles,
        canDeleteFormsCycles,
        canViewOwnResults,
        canViewTeamResults,
        canViewDepartmentResults,
        canViewAllResults,
        canExportResults,
        isAdminUser,
        permissions,
        dataScopes,
        userDataScope: dataScopes["360Feedback"]
    });

    return {
        canViewFormsCycles,
        canCreateFormsCycles,
        canEditFormsCycles,
        canDeleteFormsCycles,
        canRestoreFormsCycles,
        
        canViewOwnResults,
        canViewTeamResults,
        canViewAllResults,
        canViewDepartmentResults,
        canViewResults: canViewOwnResults || canViewTeamResults || canViewDepartmentResults || canViewAllResults || isAdminUser,
        canExportResults,
        isAdmin: isAdminUser,
        
        // Legacy aliases
        canViewForms: canViewFormsCycles,
        canCreateForms: canCreateFormsCycles,
        canEditForms: canEditFormsCycles,
        canDeleteForms: canDeleteFormsCycles,
        canRestoreForms: canRestoreFormsCycles,
        canViewCycles: canViewFormsCycles,
        canCreateCycles: canCreateFormsCycles,
        canEditCycles: canEditFormsCycles,
        canDeleteCycles: canDeleteFormsCycles,
        canActivateCycles,
        canManageProviders,
    };
};