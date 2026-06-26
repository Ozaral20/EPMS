// services/formulaService.ts
import { api } from "./api";

export interface FormulaConfigDTO {
    id: number;
    moduleType: string;  // 'FEEDBACK_360', 'KPI', 'APPRAISAL', 'SURVEY'
    name: string;
    formula: string;
    description: string;
    variables: Record<string, string>;
    isDefault: boolean;
    isActive: boolean;
    maxRating: number;
    minScore: number;
    maxScore: number;
    clampMin: number;
    clampMax: number;
    decimalPlaces: number;
    createdAt: string;
    updatedAt: string;
    createdBy: number;
    updatedBy: number;
    createdByName?: string;
    updatedByName?: string;
}

export interface FormulaTestDTO {
    formula: string;
    variables: Record<string, number>;
    moduleType?: string;
}

export const formulaApi = api.injectEndpoints({
    endpoints: (builder) => ({
        // ==================== GET ENDPOINTS ====================
        
        // Get active formula for a module
        getActiveFormula: builder.query<FormulaConfigDTO, string>({
            query: (moduleType) => `/formulas/module/${moduleType}/active`,
            providesTags: ["Formula"],
        }),
        
        // Get default formula for a module
        getDefaultFormula: builder.query<FormulaConfigDTO, string>({
            query: (moduleType) => `/formulas/module/${moduleType}/default`,
            providesTags: ["Formula"],
        }),
        
        // Get all formulas for a module
        getFormulasByModule: builder.query<FormulaConfigDTO[], string>({
            query: (moduleType) => `/formulas/module/${moduleType}`,
            providesTags: ["Formula"],
        }),
        
        // Get formula by ID
        getFormulaById: builder.query<FormulaConfigDTO, number>({
            query: (id) => `/formulas/${id}`,
            providesTags: (_result, _error, id) => [{ type: "Formula", id }],
        }),

        // ==================== ADMIN ENDPOINTS ====================
        
        // Create new formula
        createFormula: builder.mutation<FormulaConfigDTO, Partial<FormulaConfigDTO>>({
            query: (data) => ({
                url: "/formulas",
                method: "POST",
                body: data,
            }),
            invalidatesTags: ["Formula"],
        }),
        
        // Update formula
        updateFormula: builder.mutation<FormulaConfigDTO, { id: number; data: Partial<FormulaConfigDTO> }>({
            query: ({ id, data }) => ({
                url: `/formulas/${id}`,
                method: "PUT",
                body: data,
            }),
            invalidatesTags: (_result, _error, { id }) => [{ type: "Formula", id }],
        }),
        
        // Set formula as active
        setActiveFormula: builder.mutation<void, number>({
            query: (id) => ({
                url: `/formulas/${id}/activate`,
                method: "PUT",
            }),
            invalidatesTags: ["Formula"],
        }),
        
        // Delete formula
        deleteFormula: builder.mutation<void, number>({
            query: (id) => ({
                url: `/formulas/${id}`,
                method: "DELETE",
            }),
            invalidatesTags: ["Formula"],
        }),

        // ==================== CALCULATION ENDPOINTS ====================
        
        // Calculate using stored formula by ID
        calculateById: builder.mutation<number, { formulaId: number; variables: Record<string, number> }>({
            query: ({ formulaId, variables }) => ({
                url: `/formulas/calculate/${formulaId}`,
                method: "POST",
                body: variables,
            }),
        }),
        
        // Calculate using active formula for module
        calculateByModule: builder.mutation<number, { moduleType: string; variables: Record<string, number> }>({
            query: ({ moduleType, variables }) => ({
                url: `/formulas/module/${moduleType}/calculate`,
                method: "POST",
                body: variables,
            }),
        }),
        
        // Test formula calculation
        testFormula: builder.mutation<number, FormulaTestDTO>({
            query: (data) => ({
                url: "/formulas/test",
                method: "POST",
                body: data,
            }),
        }),
    }),
    overrideExisting: false,
});

// Export hooks
export const {
    // Get hooks
    useGetActiveFormulaQuery,
    useGetDefaultFormulaQuery,
    useGetFormulasByModuleQuery,
    useGetFormulaByIdQuery,
    useLazyGetActiveFormulaQuery,
    useLazyGetDefaultFormulaQuery,
    useLazyGetFormulasByModuleQuery,
    useLazyGetFormulaByIdQuery,
    
    // Mutation hooks
    useCreateFormulaMutation,
    useUpdateFormulaMutation,
    useSetActiveFormulaMutation,
    useDeleteFormulaMutation,
    
    // Calculation hooks
    useCalculateByIdMutation,
    useCalculateByModuleMutation,
    useTestFormulaMutation,
} = formulaApi;