// // src/hooks/useAppraisalPermissions.ts

// import { useSelector } from "react-redux";
// import type { RootState } from "../app/store";
// import { parseAppraisalPermissions } from "../constants/appraisalPermissions";
// import type { AppraisalDataScope } from "../constants/appraisalPermissions";
// interface AppraisalPermissionsResult {
//   // Permission checks - based on your database permissions
//   canCreate: boolean; // Appraisal:CREATE (id: 8)
//   canUpdate: boolean; // Appraisal:UPDATE (id: 12)
//   canDelete: boolean; // Appraisal:DELETE (id: 13)
//   canView: boolean; // Appraisal:READ (id: 9, 10, 11)

//   // Data scope for READ permission
//   dataScope: AppraisalDataScope;

//   // Advanced permission functions
//   hasPermission: (permission: string) => boolean;
//   canAccessEmployeeData: (
//     targetEmployeeId: number,
//     currentUserId: number,
//     isSubordinate: boolean,
//   ) => boolean;
//   canViewAppraisalFor: (
//     targetEmployeeId: number,
//     currentUserId: number,
//     isSubordinate: boolean,
//   ) => boolean;
//   canUpdateAppraisalFor: (
//     targetEmployeeId: number,
//     currentUserId: number,
//     isSubordinate: boolean,
//   ) => boolean;
// }

// export const useAppraisalPermissions = (): AppraisalPermissionsResult => {
//   const { user } = useSelector((state: RootState) => state.auth);

//   const getUserRole = (): string => {
//     if (!user) return "";
//     if (typeof user.role === "string") return user.role;
//     return user.role?.role || "";
//   };

//   const getUserPermissions = (): string[] => {
//     if (!user) return [];
//     return user.permissions || [];
//   };

//   const hasPermission = (permission: string): boolean => {
//     if (!user) return false;

//     const role = getUserRole();
//     if (role === "ADMIN") return true;

//     const userPermissions = getUserPermissions();
//     return userPermissions.includes(permission);
//   };

//   // Parse permissions from user object
//   const getParsedPermissions = () => {
//     if (!user) {
//       return {
//         canCreate: false,
//         canUpdate: false,
//         canDelete: false,
//         canView: false,
//         dataScope: "NONE" as AppraisalDataScope,
//       };
//     }

//     const role = getUserRole();
//     if (role === "ADMIN") {
//       return {
//         canCreate: true,
//         canUpdate: true,
//         canDelete: true,
//         canView: true,
//         dataScope: "ALL" as AppraisalDataScope,
//       };
//     }

//     return parseAppraisalPermissions(getUserPermissions());
//   };

//   const { canCreate, canUpdate, canDelete, canView, dataScope } =
//     getParsedPermissions();

//   const canAccessEmployeeData = (
//     targetEmployeeId: number,
//     currentUserId: number,
//     isSubordinate: boolean,
//   ): boolean => {
//     const role = getUserRole();

//     // Admin can access all
//     if (role === "ADMIN") return true;

//     switch (dataScope) {
//       case "ALL":
//         return true;
//       case "TEAM":
//         return isSubordinate || targetEmployeeId === currentUserId;
//       case "OWN":
//         return targetEmployeeId === currentUserId;
//       default:
//         return false;
//     }
//   };

//   // For viewing appraisal data
//   const canViewAppraisalFor = (
//     targetEmployeeId: number,
//     currentUserId: number,
//     isSubordinate: boolean,
//   ): boolean => {
//     if (!canView) return false;
//     return canAccessEmployeeData(
//       targetEmployeeId,
//       currentUserId,
//       isSubordinate,
//     );
//   };

//   // For updating/evaluating team members
//   const canUpdateAppraisalFor = (
//     targetEmployeeId: number,
//     currentUserId: number,
//     isSubordinate: boolean,
//   ): boolean => {
//     // Appraisal:UPDATE has TEAM data scope (id 12)
//     if (!canUpdate) return false;
//     // UPDATE is for evaluating team members
//     return isSubordinate || targetEmployeeId === currentUserId;
//   };

//   return {
//     canCreate,
//     canUpdate,
//     canDelete,
//     canView,
//     dataScope,
//     hasPermission,
//     canAccessEmployeeData,
//     canViewAppraisalFor,
//     canUpdateAppraisalFor,
//   };
// };

// src/hooks/useAppraisalPermissions.ts

import { useSelector } from "react-redux";
import type { RootState } from "../app/store";
import type { AppraisalDataScope } from "../constants/appraisalPermissions";

interface AppraisalPermissionsResult {
  // Permission checks - based on your database permissions
  canCreate: boolean; // Appraisal:CREATE (id: 8)
  canUpdate: boolean; // Appraisal:UPDATE (id: 12)
  canDelete: boolean; // Appraisal:DELETE (id: 13)
  canView: boolean; // Appraisal:READ (id: 9, 10, 11)
  canViewAssignments: boolean; // Can view form assignments page
  canCreateAssignment: boolean; // Can create form assignments

  // Data scope for READ permission
  dataScope: AppraisalDataScope;

  // Advanced permission functions
  hasPermission: (permission: string) => boolean;
  hasAnyPermission: (permissions: string[]) => boolean;
  canAccessEmployeeData: (
    targetEmployeeId: number,
    currentUserId: number,
    isSubordinate: boolean,
  ) => boolean;
  canViewAppraisalFor: (
    targetEmployeeId: number,
    currentUserId: number,
    isSubordinate: boolean,
  ) => boolean;
  canUpdateAppraisalFor: (
    targetEmployeeId: number,
    currentUserId: number,
    isSubordinate: boolean,
  ) => boolean;
}

// Helper to parse permissions from token
const parsePermissions = (permissions: string[] = []) => {
  let dataScope: AppraisalDataScope = "NONE";

  // Check for data scope in permissions
  if (permissions.includes("Appraisal:READ_ALL")) {
    dataScope = "ALL";
  } else if (permissions.includes("Appraisal:READ_TEAM")) {
    dataScope = "TEAM";
  } else if (permissions.includes("Appraisal:READ_OWN")) {
    dataScope = "OWN";
  } else if (permissions.some((p) => p.startsWith("Appraisal:READ"))) {
    dataScope = "OWN";
  }

  return {
    canCreate: permissions.includes("Appraisal:CREATE"),
    canUpdate: permissions.includes("Appraisal:UPDATE"),
    canDelete: permissions.includes("Appraisal:DELETE"),
    canView: permissions.some((p) => p.startsWith("Appraisal:READ")),
    dataScope,
  };
};

export const useAppraisalPermissions = (): AppraisalPermissionsResult => {
  const { user } = useSelector((state: RootState) => state.auth);

  // Debug logging
  console.log("=== useAppraisalPermissions Debug ===");
  console.log("User:", user);
  console.log("User permissions:", user?.permissions);
  console.log("User role:", user?.role);

  const getUserRole = (): string => {
    if (!user) return "";
    if (typeof user.role === "string") return user.role;
    return user.role?.role || "";
  };

  const getUserPermissions = (): string[] => {
    if (!user) return [];
    return user.permissions || [];
  };

  const hasPermission = (permission: string): boolean => {
    if (!user) return false;
    const role = getUserRole();
    if (role === "ADMIN") return true;
    const userPermissions = getUserPermissions();
    return userPermissions.includes(permission);
  };

  const hasAnyPermission = (permissions: string[]): boolean => {
    if (!user) return false;
    const role = getUserRole();
    if (role === "ADMIN") return true;
    const userPermissions = getUserPermissions();
    return permissions.some((p) => userPermissions.includes(p));
  };

  // Parse permissions from user object
  const getParsedPermissions = () => {
    if (!user) {
      return {
        canCreate: false,
        canUpdate: false,
        canDelete: false,
        canView: false,
        dataScope: "NONE" as AppraisalDataScope,
      };
    }

    const role = getUserRole();
    if (role === "ADMIN") {
      return {
        canCreate: true,
        canUpdate: true,
        canDelete: true,
        canView: true,
        dataScope: "ALL" as AppraisalDataScope,
      };
    }

    return parsePermissions(getUserPermissions());
  };

  const { canCreate, canUpdate, canDelete, canView, dataScope } =
    getParsedPermissions();

  // Check if can view assignments page
  const canViewAssignments = (): boolean => {
    if (!user) return false;
    const role = getUserRole();
    if (role === "ADMIN") return true;
    const permissions = getUserPermissions();
    // Can view assignments if has any Appraisal READ permission
    return permissions.some((p) => p.startsWith("Appraisal:READ"));
  };

  // Check if can create assignments
  const canCreateAssignment = (): boolean => {
    return canCreate; // Same as canCreate
  };

  const canAccessEmployeeData = (
    targetEmployeeId: number,
    currentUserId: number,
    isSubordinate: boolean,
  ): boolean => {
    const role = getUserRole();
    if (role === "ADMIN") return true;

    switch (dataScope) {
      case "ALL":
        return true;
      case "TEAM":
        return isSubordinate || targetEmployeeId === currentUserId;
      case "OWN":
        return targetEmployeeId === currentUserId;
      default:
        return false;
    }
  };

  const canViewAppraisalFor = (
    targetEmployeeId: number,
    currentUserId: number,
    isSubordinate: boolean,
  ): boolean => {
    if (!canView) return false;
    return canAccessEmployeeData(
      targetEmployeeId,
      currentUserId,
      isSubordinate,
    );
  };

  const canUpdateAppraisalFor = (
    targetEmployeeId: number,
    currentUserId: number,
    isSubordinate: boolean,
  ): boolean => {
    if (!canUpdate) return false;
    return isSubordinate || targetEmployeeId === currentUserId;
  };

  // Debug output
  console.log("=== Appraisal Permissions Result ===");
  console.log("canCreate:", canCreate);
  console.log("canUpdate:", canUpdate);
  console.log("canDelete:", canDelete);
  console.log("canView:", canView);
  console.log("canViewAssignments:", canViewAssignments());
  console.log("canCreateAssignment:", canCreateAssignment());
  console.log("dataScope:", dataScope);

  return {
    canCreate,
    canUpdate,
    canDelete,
    canView,
    canViewAssignments: canViewAssignments(),
    canCreateAssignment: canCreateAssignment(),
    dataScope,
    hasPermission,
    hasAnyPermission,
    canAccessEmployeeData,
    canViewAppraisalFor,
    canUpdateAppraisalFor,
  };
};
