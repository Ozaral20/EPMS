// // utils/permissions.ts
// // Permission constants
// export const PERMISSIONS = {
//   EMPLOYEE: {
//     READ: 'UserManagement:READ',  // Use existing permission
//     CREATE: 'UserManagement:CREATE',
//     UPDATE: 'UserManagement:UPDATE',
//     DELETE: 'UserManagement:DELETE',
//     IMPORT: 'EmployeeManagement:IMPORT',
//   },
//   USER_MANAGEMENT: {
//     READ: 'UserManagement:READ',
//     CREATE: 'UserManagement:CREATE',
//     UPDATE: 'UserManagement:UPDATE',
//     DELETE: 'UserManagement:DELETE',
//   }
// } as const;
// // Check if user has a specific permission (format: "MODULE:ACTION")
// export const hasPermission = (userPermissions: string[] | undefined, permission: string): boolean => {
//     if (!userPermissions) return false;
//     return userPermissions.includes(permission);
// };

// // Check if user has any of the required permissions
// export const hasAnyPermission = (userPermissions: string[] | undefined, requiredPermissions: string[]): boolean => {
//     if (!userPermissions || userPermissions.length === 0) return false;
//     if (!requiredPermissions || requiredPermissions.length === 0) return true;
    
//     return requiredPermissions.some(required => 
//         userPermissions.some(userPerm => userPerm === required || userPerm.startsWith(required.split(':')[0]))
//     );
// };

// // Check user's data scope for a module (OWN, TEAM, DEPARTMENT, ALL)
// export const getDataScope = (user: any, module: string): string => {
//     return user?.dataScopes?.[module] || 'OWN';
// };

// // Check if user can view ALL data for a module
// export const canViewAll = (user: any, module: string): boolean => {
//     return getDataScope(user, module) === 'ALL';
// };

// // Check if user can view TEAM data for a module
// export const canViewTeam = (user: any, module: string): boolean => {
//     const scope = getDataScope(user, module);
//     return scope === 'TEAM' || scope === 'DEPARTMENT' || scope === 'ALL';
// };

// // Check if user can view a specific module
// export const canViewModule = (userPermissions: string[] | undefined, module: string): boolean => {
//     if (!userPermissions) return false;
    
//     const modulePatterns: { [key: string]: string[] } = {
//         'KPI': ['KPI:READ'],
//         'APPRAISAL': ['Appraisal:READ'],
//         'FEEDBACK': ['ContinuousFeedback:READ', '360Feedback:READ'],
//         'PIP': ['PIP:READ'],
//         'REPORTING': ['Reporting:READ'],
//         'USER_MANAGEMENT': ['UserManagement:READ'],
//     };
    
//     const patterns = modulePatterns[module];
//     if (!patterns) return false;
    
//     return patterns.some(pattern => userPermissions.includes(pattern));


// };

// utils/permissions.ts
// utils/permissions.ts

// Permission constants
export const PERMISSIONS = {
  EMPLOYEE: {
    READ: 'UserManagement:READ',  // Use existing permission
    CREATE: 'UserManagement:CREATE',
    UPDATE: 'UserManagement:UPDATE',
    DELETE: 'UserManagement:DELETE',
    IMPORT: 'EmployeeManagement:IMPORT',
  },
  USER_MANAGEMENT: {
    READ: 'UserManagement:READ',
    CREATE: 'UserManagement:CREATE',
    UPDATE: 'UserManagement:UPDATE',
    DELETE: 'UserManagement:DELETE',
  }
} as const;


// Check if user has a specific permission (format: "MODULE:ACTION")
export const hasPermission = (userPermissions: string[] | undefined, permission: string): boolean => {
    if (!userPermissions) return false;
    return userPermissions.includes(permission);
};

// Check if user has any of the required permissions
export const hasAnyPermission = (userPermissions: string[] | undefined, requiredPermissions: string[]): boolean => {
    if (!userPermissions || userPermissions.length === 0) return false;
    if (!requiredPermissions || requiredPermissions.length === 0) return true;
    
    return requiredPermissions.some(required => 
        userPermissions.some(userPerm => userPerm === required || userPerm.startsWith(required.split(':')[0]))
    );
};

// Check user's data scope for a module (OWN, TEAM, DEPARTMENT, ALL)
export const getDataScope = (user: any, module: string): string => {
    return user?.dataScopes?.[module] || 'OWN';
};

// Check if user can view ALL data for a module
export const canViewAll = (user: any, module: string): boolean => {
    return getDataScope(user, module) === 'ALL';
};

// Check if user can view TEAM data for a module
export const canViewTeam = (user: any, module: string): boolean => {
    const scope = getDataScope(user, module);
    return scope === 'TEAM' || scope === 'DEPARTMENT' || scope === 'ALL';
};

// Check if user can view a specific module
export const canViewModule = (userPermissions: string[] | undefined, module: string): boolean => {
    if (!userPermissions) return false;
    
    const modulePatterns: { [key: string]: string[] } = {
        'KPI': ['KPI:READ'],
        'APPRAISAL': ['Appraisal:READ'],
        'FEEDBACK': ['ContinuousFeedback:READ', '360Feedback:READ'],
        'PIP': ['PIP:READ'],
        'REPORTING': ['Reporting:READ'],
        'USER_MANAGEMENT': ['UserManagement:READ'],
        'EMPLOYEE': ['Employee:READ'],
    };
    
    const patterns = modulePatterns[module];
    if (!patterns) return false;
    
    return patterns.some(pattern => userPermissions.includes(pattern));
};

    // Helper function for employee permissions
export const useEmployeePermissions = (userPermissions: string[] | undefined) => {
       
///TDS add 
  // ✅ Can read if has READ, DELETE, UPDATE, or CREATE permission
    const canRead = hasPermission(userPermissions, PERMISSIONS.EMPLOYEE.READ) ||
                    hasPermission(userPermissions, PERMISSIONS.EMPLOYEE.DELETE) ||
                    hasPermission(userPermissions, PERMISSIONS.EMPLOYEE.UPDATE) ||
                    hasPermission(userPermissions, PERMISSIONS.EMPLOYEE.CREATE);
    
    const canCreate = hasPermission(userPermissions, PERMISSIONS.EMPLOYEE.CREATE);
    const canUpdate = hasPermission(userPermissions, PERMISSIONS.EMPLOYEE.UPDATE);
    const canDelete = hasPermission(userPermissions, PERMISSIONS.EMPLOYEE.DELETE);
    const canImport = hasPermission(userPermissions, PERMISSIONS.EMPLOYEE.IMPORT);
     return {
        canRead,
        canCreate,
        canUpdate,
        canDelete,
        canImport,
    };

};