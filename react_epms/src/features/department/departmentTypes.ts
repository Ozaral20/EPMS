// src/features/department/departmentTypes.ts
export interface Department {
  id: number;
  code: string;
  name: string;
  parentDepartmentId: number | null;
  parentDepartmentName?: string;
  createdAt: string;
  updatedAt?: string;
  employeeCount?: number;
  kpiAssignmentCount?: number;
  isInUse?: boolean;
  isActive?: boolean;  // ✅ Add this for soft delete
}

export interface DepartmentRequest {
  code: string;
  name: string;
  parentDepartmentId?: number | null;
  isActive?: boolean;  // ✅ Add this
}

export interface DepartmentResponse {
  success: boolean;
  message: string;
  data: Department;
}

export interface DepartmentListResponse {
  success: boolean;
  message: string;
  data: Department[];
}

export interface DeleteValidationResponse {
  success: boolean;
  message: string;
  data: {
    canDelete: boolean;
    employeeCount: number;
    message: string;
    isInUse?: boolean;
  };
}