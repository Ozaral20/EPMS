// // features/permission/permissionTypes.ts
// export interface Permission {
//   id: number;
//   module: string;
//   action: string;
//   dataScope: string;
//   description: string;
// }

// export interface PermissionAssignment {
//   permissionId: number;
//   action: "GRANT" | "DENY";
// }

// export interface PositionDto {
//   id: number;
//   name: string;
//   levelCode: string | null;
//   description: string | null;
//   isSystem: boolean;
//   permissions?: PermissionAssignmentInfo[];
// }
// export interface PermissionAssignmentInfo {
//   permissionId: number;
//   module: string;
//   action: string;
//   dataScope: string;
//   isGranted: boolean;
// }
// export interface CreateEmployeeRequest {
//   staffNo: string;
//   staffName: string;
//   email: string;
//   gender?: string;
//   phoneNo?: string;
//   contactAddress?: string;
//   permanentAddress?: string;
//   nrcNo?: string;
//   maritalStatus?: string;
//   nationality?: string;
//   staffType: string;
//   positionId?: number; // ✅ Optional
//   departmentId?: number; // ✅ Optional
//   dateOfAppointment?: string;
//   dateOfConfirmation?: string;
//   permissions: PermissionAssignment[];
// }

// export interface CreateEmployeeResponse {
//   id: number;
//   staffNo: string;
//   staffName: string;
//   email: string;
//   message: string;
//   temporaryPassword: string;
//   permissions: {
//     id: number;
//     module: string;
//     action: string;
//     dataScope: string;
//     permissionAction: string;
//   }[];
// }

// features/permission/permissionTypes.ts

export interface Permission {
  id: number;
  module: string;
  action: string;
  dataScope: string;
  description: string;
}

export interface PermissionAssignment {
  permissionId: number;
  action: "GRANT" | "DENY";
}

export interface PositionDto {
  id: number;
  name: string;
  levelCode: string | null;
  description: string | null;
  isSystem: boolean;
  permissions?: PermissionAssignmentInfo[];
}

export interface PermissionAssignmentInfo {
  permissionId: number;
  module: string;
  action: string;
  dataScope: string;
  isGranted: boolean;
}

// ✅ Add EmployeeDetailResponse interface here
export interface EmployeeDetailResponse {
  exists: boolean;
  staffName?: string;
  email?: string;
  gender?: string;
  phoneNo?: string;
  contactAddress?: string;
  permanentAddress?: string;
  nrcNo?: string;
  maritalStatus?: string;
  nationality?: string;
  staffType?: string;
  department?: string;
  position?: string;
  positionId?: number; // ✅ Add this
  departmentId?: number; // ✅ Add this
  dateOfAppointment?: string;
  dateOfConfirmation?: string;
}

export interface CreateEmployeeRequest {
  staffNo: string;
  staffName: string;
  email: string;
  gender?: string;
  phoneNo?: string;
  contactAddress?: string;
  permanentAddress?: string;
  nrcNo?: string;
  maritalStatus?: string;
  nationality?: string;
  staffType: string;
  positionId?: number;
  departmentId?: number;
  dateOfAppointment?: string;
  dateOfConfirmation?: string;
  permissions: PermissionAssignment[];
}

export interface CreateEmployeeResponse {
  id: number;
  staffNo: string;
  staffName: string;
  email: string;
  message: string;
  temporaryPassword: string;
  permissions: {
    id: number;
    module: string;
    action: string;
    dataScope: string;
    permissionAction: string;
  }[];
}
