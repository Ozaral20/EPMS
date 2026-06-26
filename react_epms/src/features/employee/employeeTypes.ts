// features/employee/employeeTypes.ts
export interface Department {
  id: number;
  code: string;
  name: string;
  parentDepartmentId?: number;
  parentDepartmentName?: string;
}

export interface Position {
  id: number;
  name: string;
  levelCode: string | null;
  description: string | null;
  isSystem?: boolean;
}

export interface Employee {
  id: number;
  staffNo: string;
  staffName: string;
  email: string;
  gender: string | null;
  phoneNo: string | null;
  staffType: string;
  isActive: boolean;
  roleId: number;
  roleName: string;
  positionId: number | null;
  positionName: string | null;
  departmentId: number | null;
  departmentName: string | null;
  createdAt: string;
}
