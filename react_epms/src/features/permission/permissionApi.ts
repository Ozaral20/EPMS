// features/permission/permissionApi.ts
import { api } from "../../services/api";
import type {
  Permission,
  PermissionAssignmentInfo,
  PositionDto,
} from "./permissionTypes";

export const permissionApi = api.injectEndpoints({
  endpoints: (builder) => ({
    // Get all permissions
    getAllPermissions: builder.query<Permission[], void>({
      query: () => "/permissions",
      providesTags: ["Permissions"],
    }),

    // Get permissions by module
    getPermissionsByModule: builder.query<Permission[], string>({
      query: (module) => `/permissions/module/${module}`,
      providesTags: ["Permissions"],
    }),

    // ✅ Get position with its permissions (returns PositionDto)
    getPositionWithPermissions: builder.query<PositionDto, number>({
      query: (positionId) => `/permissions/position/${positionId}`,
      providesTags: (result, error, positionId) =>
        result ? [{ type: "PositionPermissions", id: positionId }] : [],
    }),

    // Update position permissions
    updatePositionPermissions: builder.mutation<
      void,
      { positionId: number; permissionIds: number[] }
    >({
      query: ({ positionId, permissionIds }) => ({
        url: `/permissions/position/${positionId}`,
        method: "PUT",
        body: { permissionIds },
      }),
      invalidatesTags: (result, error, { positionId }) => [
        { type: "PositionPermissions", id: positionId },
      ],
    }),

    // Get default permission IDs for a position
    getDefaultPermissionIds: builder.query<number[], number>({
      query: (positionId) => `/permissions/position/${positionId}/defaults`,
      providesTags: ["Permissions"],
    }),
  }),
});

export const {
  useGetAllPermissionsQuery,
  useGetPermissionsByModuleQuery,
  useGetPositionWithPermissionsQuery,
  useUpdatePositionPermissionsMutation,
  useGetDefaultPermissionIdsQuery,
} = permissionApi;
