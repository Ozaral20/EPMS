import { api } from "./api";

export const employeeApi = api.injectEndpoints({
   
  endpoints: (builder) => ({

    getEmployeeList: builder.query({
      query: (params) => ({
        url: "/user/employees",
        params: {
          page: params?.page,
          size: params?.size,
          search: params?.search,
          department: params?.department,
          position: params?.position,
          status: params?.status, // 'true' for active, 'false' for inactive
          employmentType: params?.employmentType,
//TDS add
          startDate: params?.startDate,     // ✅ ADD THIS
          endDate: params?.endDate,         // ✅ ADD THIS
          sortBy: params?.sortBy,           // ✅ ADD THIS
          sortDir: params?.sortDir,  
        },
      }),
      providesTags: ["EmployeeList"],
      transformResponse: (response: any) => {
        // Handle paginated response (Page object from Spring)
        if (response && response.content !== undefined) {
          return {
            content: response.content.map((employee: any) => ({
              id: employee.id,
              staffNo: employee.staffNo || "",
              staffName: employee.staffName || "",
              email: employee.email || "",
              department: employee.department || employee.currentDepartment || "",
              position: employee.position || "",
              isActive: employee.isActive !== undefined ? employee.isActive : true,


              //TDS

              joinDate: employee.joinDate || null,

              employmentType: employee.employmentType || "fulltime",
            })),
            totalPages: response.totalPages,
            totalElements: response.totalElements,
            currentPage: response.number,
            size: response.size,
            first: response.first,
            last: response.last,
          };
        }

        // Fallback for array response
        const rawEmployees = Array.isArray(response) ? response : [];
        return {
          content: rawEmployees.map((employee: any) => ({
            id: employee.id,
            staffNo: employee.staffNo || "",
            staffName: employee.staffName || "",
            email: employee.email || "",
            department: employee.department || employee.currentDepartment || "",
            position: employee.position || "",
            isActive: employee.isActive !== undefined ? employee.isActive : true,
            employmentType: employee.employmentType || "fulltime",
          })),
          totalPages: 1,
          totalElements: rawEmployees.length,
          currentPage: 0,
          size: rawEmployees.length,
          first: true,
          last: true,
        };
      },
    }),

    getEmployeeDetailByUserId: builder.query({
      query: (userId) => `/employee-details/user/${userId}`,
      providesTags: (_result, _error, userId) => [
        { type: "Employee", id: userId },
      ],
    }),

    updateEmployeeDetail: builder.mutation({
      query: (data) => ({
        url: "/employee-details/update",
        method: "PUT",
        body: data,
      }),
      invalidatesTags: (_result, _error, { employeeDetail }) => [
        { type: "Employee", id: employeeDetail.id },
        "EmployeeList",
      ],
    }),

    uploadEmployeeFingerprint: builder.mutation({
      query: ({ file, userId }) => {
        const formData = new FormData();
        formData.append("file", file);
        formData.append("userId", String(userId));

        return {
          url: "/employee-details/upload",
          method: "POST",
          body: formData,
          formData: true,
        };
      },
      invalidatesTags: (_result, _error, { userId }) => [
        { type: "Employee", id: userId },
      ],
    }),
//TDS
    getDepartments: builder.query({
  query: () => "/employee-details/departments",
  providesTags: ["Department"],
  transformResponse: (response: any) => {
    // Handle different response formats
    if (Array.isArray(response)) return response;
    if (response?.data && Array.isArray(response.data)) return response.data;
    if (response?.content && Array.isArray(response.content)) return response.content;
    // Fallback: return empty array
    return [];
  },
}),

getPositions: builder.query({
  query: () => "/employee-details/positions",
  providesTags: ["Position"],
  transformResponse: (response: any) => {
    // Handle different response formats
    if (Array.isArray(response)) return response;
    if (response?.data && Array.isArray(response.data)) return response.data;
    if (response?.content && Array.isArray(response.content)) return response.content;
    // Fallback: return empty array
    return [];
  },
}),


    //TDS
       // ==================== ✅✅✅ NEW: Deactivate/Activate Mutations ✅✅✅ ====================
    
    // ✅ Deactivate user mutation
    deactivateUser: builder.mutation({
      query: (userId) => ({
        url: `/user/${userId}/deactivate`,
        method: 'PUT',
      }),
      invalidatesTags: ["EmployeeList"],
    }),

    // ✅ Activate user mutation
    activateUser: builder.mutation({
      query: (userId) => ({
        url: `/user/${userId}/activate`,
        method: 'PUT',
      }),
      invalidatesTags: ["EmployeeList"],
    }),

    // ✅ Toggle user status mutation (optional)
    toggleUserStatus: builder.mutation({
      query: (userId) => ({
        url: `/user/${userId}/toggle-status`,
        method: 'PUT',
      }),
      invalidatesTags: ["EmployeeList"],
    }),

    // ✅ Get all active users
    getActiveUsers: builder.query({
      query: () => `/user/active`,
      providesTags: ["EmployeeList"],
    }),

    // ✅ Get all inactive users
    getInactiveUsers: builder.query({
      query: () => `/user/inactive`,
      providesTags: ["EmployeeList"],
    }),

  }),
  overrideExisting: false,
});
 

export const {
  useGetEmployeeListQuery,
  useGetEmployeeDetailByUserIdQuery,
  useUpdateEmployeeDetailMutation,
  useUploadEmployeeFingerprintMutation,
  useGetDepartmentsQuery,
  useGetPositionsQuery,

  //TDS 
  // ✅ NEW: Export deactivate/activate hooks
  useDeactivateUserMutation,
  useActivateUserMutation,
  useToggleUserStatusMutation,
  useGetActiveUsersQuery,
  useGetInactiveUsersQuery,
} = employeeApi;




