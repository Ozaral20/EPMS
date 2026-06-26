// src/features/position/positionTypes.ts
export interface Position {
  id: number;
  name: string;
  description: string | null;
  levelCode: string;
  isSystem: boolean;
  createdAt: string;
  updatedAt?: string;
  employeeCount?: number;
  isInUse?: boolean;
  isActive?: boolean; // ✅ Add for soft delete
}

export interface PositionRequest {
  name: string;
  description?: string;
  levelCode: string;
  isActive?: boolean; // ✅ Add for restore
}

export interface PositionResponse {
  success: boolean;
  message: string;
  data: Position;
}

export interface PositionListResponse {
  success: boolean;
  message: string;
  data: Position[];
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

export const LEVEL_CODES = [
  { value: "L01", label: "L01 - Chairman/CEO Level" },
  { value: "L02", label: "L02 - C-Level Executive" },
  { value: "L03", label: "L03 - Senior Vice President" },
  { value: "L04", label: "L04 - Head of Department" },
  { value: "L05", label: "L05 - Senior Manager" },
  { value: "L06", label: "L06 - Manager/Team Leader" },
  { value: "L07", label: "L07 - Senior Staff" },
  { value: "L08", label: "L08 - Junior Staff" },
  { value: "L09", label: "L09 - Entry Level" },
];