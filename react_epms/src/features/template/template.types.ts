// src/types/template.types.ts
export interface TemplateRequest {
  title: string;
  suggestedContent: string;
  type: string;
  isActive?: boolean;
}

export interface TemplateResponse {
  id: number;
  title: string;
  suggestedContent: string;
  type: string;
  usageCount: number;
  createdByAdminId: number;
  createdByAdminName: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface TemplateUsageStats {
  templateId: number;
  templateTitle: string;
  usageCount: number;
  usagePercentage: number;
}
