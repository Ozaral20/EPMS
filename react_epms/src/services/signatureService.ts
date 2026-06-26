// services/signatureService.ts

import { api } from "./api";

export interface SignatureDto {
  id: number;
  responseId: number;
  signerId: number;
  signerName: string;
  signerType: string; // APPRAISEE, APPRAISER, HR, MANAGER
  signatureType: "UPLOAD" | "DRAW" | "TYPE" | "STAMP";
  signatureData: string;
  signatureText?: string;
  fontFamily?: string;
  ipAddress?: string;
  userAgent?: string;
  signedAt: string;
  verifiedAt?: string;
  verifiedBy?: number;
  verifiedByName?: string;
  createdAt: string;
}

export interface SaveSignatureRequest {
  responseId: number;
  signerType: string;
  signatureType: "UPLOAD" | "DRAW" | "TYPE" | "STAMP";
  signatureData: string;
  signatureText?: string;
  fontFamily?: string;
}

export const signatureApi = api.injectEndpoints({
  endpoints: (builder) => ({
    // ==================== SAVE SIGNATURE ====================
    saveSignature: builder.mutation<SignatureDto, SaveSignatureRequest>({
      query: (data) => ({
        url: "/signatures",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["Signature"],
    }),

    // ==================== GET SIGNATURES ====================
    getSignaturesByResponse: builder.query<SignatureDto[], number>({
      query: (responseId) => `/signatures/response/${responseId}`,
      providesTags: (result) =>
        result
          ? [
              ...result.map(({ id }) => ({ type: "Signature" as const, id })),
              { type: "Signature", id: "LIST" },
            ]
          : [{ type: "Signature", id: "LIST" }],
    }),

    getSignatureByResponseAndType: builder.query<
      SignatureDto | null,
      { responseId: number; signerType: string }
    >({
      query: ({ responseId, signerType }) =>
        `/signatures/response/${responseId}/type/${signerType}`,
      providesTags: (result, error, { responseId, signerType }) => [
        { type: "Signature", id: `${responseId}-${signerType}` },
      ],
    }),

    getSignaturesBySigner: builder.query<SignatureDto[], number>({
      query: (signerId) => `/signatures/signer/${signerId}`,
      providesTags: (result) =>
        result
          ? [
              ...result.map(({ id }) => ({ type: "Signature" as const, id })),
              { type: "Signature", id: "LIST" },
            ]
          : [{ type: "Signature", id: "LIST" }],
    }),

    checkSignatureExists: builder.query<
      { exists: boolean },
      { responseId: number; signerType: string }
    >({
      query: ({ responseId, signerType }) =>
        `/signatures/exists?responseId=${responseId}&signerType=${signerType}`,
      providesTags: (result, error, { responseId, signerType }) => [
        { type: "Signature", id: `exists-${responseId}-${signerType}` },
      ],
    }),

    // ==================== VERIFY SIGNATURE ====================
    verifySignature: builder.mutation<SignatureDto, number>({
      query: (signatureId) => ({
        url: `/signatures/${signatureId}/verify`,
        method: "PUT",
      }),
      invalidatesTags: (result, error, signatureId) => [
        { type: "Signature", id: signatureId },
      ],
    }),

    // ==================== DELETE SIGNATURES ====================
    deleteSignaturesByResponse: builder.mutation<void, number>({
      query: (responseId) => ({
        url: `/signatures/response/${responseId}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Signature"],
    }),

    deleteSignature: builder.mutation<void, number>({
      query: (signatureId) => ({
        url: `/signatures/${signatureId}`,
        method: "DELETE",
      }),
      invalidatesTags: (result, error, signatureId) => [
        { type: "Signature", id: signatureId },
      ],
    }),
  }),
  overrideExisting: false,
});

// Export hooks
export const {
  // Save hooks
  useSaveSignatureMutation,

  // Get hooks
  useGetSignaturesByResponseQuery,
  useGetSignatureByResponseAndTypeQuery,
  useGetSignaturesBySignerQuery,
  useCheckSignatureExistsQuery,
  useLazyGetSignatureByResponseAndTypeQuery,

  // Verify hook
  useVerifySignatureMutation,

  // Delete hooks
  useDeleteSignaturesByResponseMutation,
  useDeleteSignatureMutation,
} = signatureApi;
