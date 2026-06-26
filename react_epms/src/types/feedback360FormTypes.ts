// types/feedback360FormTypes.ts
export interface Feedback360Form {
    id: number;
    name: string;
    description: string;
    version: number;
    criteria: string[];
    ratingScale: Record<string, string>;
    includeComments: boolean;
    isEditable: boolean;
    isDeleted: boolean;
    createdByAdminId: number;
    createdByAdminName: string;
    createdAt: string;
    updatedAt: string;
}

export interface Feedback360FormVersion {
    id: number;
    formId: number;
    version: number;
    name: string;
    description: string;
    criteria: string[];
    ratingScale: Record<string, string>;
    includeComments: boolean;
    isEditable: boolean;
    changedByAdminId: number;
    changedByAdminName: string;
    changeReason: string;
    changedAt: string;
    isCurrent: boolean;
}