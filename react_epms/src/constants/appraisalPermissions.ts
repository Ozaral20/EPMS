// src/constants/appraisalPermissions.ts

export const APPRAISAL_PERMISSIONS = {
  CREATE: "Appraisal:CREATE",
  READ: "Appraisal:READ",
  UPDATE: "Appraisal:UPDATE",
  DELETE: "Appraisal:DELETE",
} as const;

export type AppraisalDataScope = "OWN" | "TEAM" | "ALL" | "NONE";

// For backend response parsing from user.permissions array
export const parseAppraisalPermissions = (
  permissions: string[] = [],
): {
  canCreate: boolean;
  canUpdate: boolean;
  canDelete: boolean;
  canView: boolean;
  dataScope: AppraisalDataScope;
} => {
  let dataScope: AppraisalDataScope = "NONE";

  // Check for specific data scope patterns
  // Your backend might return like: "Appraisal:READ_OWN", "Appraisal:READ_TEAM", "Appraisal:READ_ALL"
  for (const perm of permissions) {
    if (perm === "Appraisal:READ_ALL") {
      dataScope = "ALL";
      break;
    } else if (perm === "Appraisal:READ_TEAM") {
      dataScope = "TEAM";
      break;
    } else if (perm === "Appraisal:READ_OWN") {
      dataScope = "OWN";
      break;
    }
  }

  // If no specific data scope found but has basic READ, default to OWN
  if (
    dataScope === "NONE" &&
    permissions.includes(APPRAISAL_PERMISSIONS.READ)
  ) {
    dataScope = "OWN";
  }

  return {
    canCreate: permissions.includes(APPRAISAL_PERMISSIONS.CREATE),
    canUpdate: permissions.includes(APPRAISAL_PERMISSIONS.UPDATE),
    canDelete: permissions.includes(APPRAISAL_PERMISSIONS.DELETE),
    canView: permissions.includes(APPRAISAL_PERMISSIONS.READ),
    dataScope,
  };
};
