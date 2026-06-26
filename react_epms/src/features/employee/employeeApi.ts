
import { api } from "../../services/api";
import type {
  CreateEmployeeRequest,
  CreateEmployeeResponse,
} from "../permission/permissionTypes";
import type { Department, Employee, Position } from "./employeeTypes";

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
  positionId?: number; // ✅ Added
  departmentId?: number; // ✅ Added
  dateOfAppointment?: string;
  dateOfConfirmation?: string;
}

export interface FeedbackEmployeeDto {
  id: number;
  staffNo: string;
  staffName: string;
  email: string;
  departmentName?: string;
  positionName?: string;
}

export const employeeApi = api.injectEndpoints({
  endpoints: (builder) => ({
    // Create employee account
    createEmployee: builder.mutation<
      CreateEmployeeResponse,
      CreateEmployeeRequest
    >({
      query: (data) => ({
        url: "/user/create",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["Employees"],
    }),

    // Get all employees
    getAllEmployees: builder.query<Employee[], void>({
      query: () => "/user/users",
      providesTags: ["Employees"],
    }),

    // Get employee by ID
    getEmployeeById: builder.query<Employee, number>({
      query: (id) => `/user/${id}`,
      providesTags: (result, error, id) => [{ type: "Employees", id }],
    }),

    // Get all positions
    getAllPositions: builder.query<Position[], void>({
      query: () => "/positions",
      providesTags: ["Positions"],
    }),

    // Get all departments
    getAllDepartments: builder.query<Department[], void>({
      query: () => "/departments",
      providesTags: ["Departments"],
    }),

    // Get employee detail by staff number (for auto-fill)
    getEmployeeDetailByStaffNo: builder.query<EmployeeDetailResponse, string>({
      query: (staffNo) => `/employee-details/by-staff-no/${staffNo}`,
      providesTags: ["EmployeeDetails"],
    }),

    // Check if user already has account by staff number
    checkUserExistsByStaffNo: builder.query<
      { exists: boolean; staffNo: string },
      string
    >({
      query: (staffNo) => `/user/exists-by-staff-no/${staffNo}`,
      providesTags: ["UserExists"],
    }),

    // ========== Kyi Moe: Get employees for feedback dropdown ==========
        getEmployeesForFeedback: builder.query<FeedbackEmployeeDto[], void>({
          query: () => "continuous-feedback/subordinates",
          providesTags: ["Employee"],
        }),
  }),
});

export const {
  useCreateEmployeeMutation,
  useGetAllEmployeesQuery,
  useGetEmployeeByIdQuery,
  useGetAllPositionsQuery,
  useGetAllDepartmentsQuery,
  useGetEmployeeDetailByStaffNoQuery,
  useCheckUserExistsByStaffNoQuery,
  useGetEmployeesForFeedbackQuery,
} = employeeApi;
