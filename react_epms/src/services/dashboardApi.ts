// // src/services/dashboardApi.ts
// import { api } from "./api";

// // ==================== Types ====================

// export interface DepartmentKpi {
//   departmentId: number;
//   departmentName: string;
//   averageKpiScore: number;
//   employeeCount: number;
//   averageScorePercent: number;
// }

// export interface DepartmentComparisonData {
//   kpiData: DepartmentKpi[];
//   availableYears: number[];
//   selectedYear: number;
// }

// export interface MonthlyDataPoint {
//   month: string;
//   monthNumber: number;
//   averageScore: number;
//   scorePercent: number;
// }

// export interface MonthlyKpiData {
//   monthlyData: MonthlyDataPoint[];
//   availableYears: number[];
//   selectedYear: number;
//   departmentId: number;
//   departmentName: string;
// }

// export interface Performer {
//   employeeId: number;
//   employeeName: string;
//   staffNo: string;
//   departmentName: string;
//   positionName: string;
//   averageScore: number;
//   scorePercent: number;
//   performanceLevel: string;
// }

// export interface PerformersData {
//   highPerformers: Performer[];
//   lowPerformers: Performer[];
//   departments: { id: number; name: string }[];
//   selectedDepartmentId: number | null;
//   canViewAll: boolean;
// }

// export interface SummaryCard {
//   title: string;
//   averageScore: number;
//   scorePercent: number;
//   trend: 'up' | 'down' | 'stable';
//   percentageChange: number;
//   ratingLabel: string;
//   totalRecords: number;
// }

// export interface SummaryCardsData {
//   kpiAverage: SummaryCard;
//   appraisalAverage: SummaryCard;
//   feedback360Average: SummaryCard;
//   availableYears: number[];
//   selectedYear: number;
// }

// export interface UserInfo {
//   id: number;
//   staffName: string;
//   email: string;
//   departmentId: number;
//   departmentName: string;
//   role: string;
// }

// export interface DashboardData {
//   admin: boolean;
//   hasAllReportingPermission: boolean;
//   hasTeamReportingPermission: boolean;
//   departmentComparison: DepartmentComparisonData | null;
//   monthlyKpiData: MonthlyKpiData | null;
//   performers: PerformersData;
//   summaryCards: SummaryCardsData;
//   userInfo: UserInfo;
//   generatedAt: string;
// }

// // ==================== API Endpoints ====================

// export const dashboardApi = api.injectEndpoints({
//   endpoints: (builder) => ({
//     getDashboard: builder.query<DashboardData, { year?: number; departmentId?: number }>({
//       query: (params) => {
//         const searchParams = new URLSearchParams();
//         if (params.year) searchParams.append('year', params.year.toString());
//         if (params.departmentId) searchParams.append('departmentId', params.departmentId.toString());
//         return `/dashboard?${searchParams.toString()}`;
//       },
//       providesTags: ['Dashboard'],
//     }),

//     getDepartmentComparison: builder.query<DepartmentComparisonData, { year?: number }>({
//       query: (params) => {
//         const searchParams = new URLSearchParams();
//         if (params.year) searchParams.append('year', params.year.toString());
//         return `/dashboard/department-comparison?${searchParams.toString()}`;
//       },
//       providesTags: ['Dashboard'],
//     }),

//     getMonthlyKpiByDepartment: builder.query<MonthlyKpiData, { departmentId: number; year?: number }>({
//       query: ({ departmentId, year }) => {
//         const searchParams = new URLSearchParams();
//         if (year) searchParams.append('year', year.toString());
//         return `/dashboard/monthly-kpi/${departmentId}?${searchParams.toString()}`;
//       },
//       providesTags: ['Dashboard'],
//     }),

//     getPerformers: builder.query<PerformersData, { year?: number; departmentId?: number }>({
//       query: (params) => {
//         const searchParams = new URLSearchParams();
//         if (params.year) searchParams.append('year', params.year.toString());
//         if (params.departmentId) searchParams.append('departmentId', params.departmentId.toString());
//         return `/dashboard/performers?${searchParams.toString()}`;
//       },
//       providesTags: ['Dashboard'],
//     }),

//     getSummaryCards: builder.query<SummaryCardsData, { year?: number }>({
//       query: (params) => {
//         const searchParams = new URLSearchParams();
//         if (params.year) searchParams.append('year', params.year.toString());
//         return `/dashboard/summary-cards?${searchParams.toString()}`;
//       },
//       providesTags: ['Dashboard'],
//     }),

//     // Add this to dashboardApi.ts
// getDepartmentYearlyPerformance: builder.query<{
//   departmentId: number;
//   departmentName: string;
//   distribution: Array<{ name: string; value: number; color: string }>;
//   yearlyData: Array<{ year: number; score: number; level: string }>;
//   totalYears: number;
// }, number>({
//   query: (departmentId) => `/dashboard/department-yearly-performance/${departmentId}`,
//   providesTags: ['Dashboard'],
// }),
//   }),
//   overrideExisting: false,
// });

// export const {
//   useGetDashboardQuery,
//   useGetDepartmentComparisonQuery,
//   useGetMonthlyKpiByDepartmentQuery,
//   useGetPerformersQuery,
//   useGetSummaryCardsQuery,
//   useGetDepartmentYearlyPerformanceQuery
// } = dashboardApi; khine gyi

// src/services/dashboardApi.ts
import { api } from "./api";

// ==================== Types ====================

export interface DepartmentKpi {
  departmentId: number;
  departmentName: string;
  averageKpiScore: number;
  employeeCount: number;
  averageScorePercent: number;
}

export interface DepartmentComparisonData {
  kpiData: DepartmentKpi[];
  availableYears: number[];
  selectedYear: number;
}

export interface MonthlyDataPoint {
  month: string;
  monthNumber: number;
  averageScore: number;
  scorePercent: number;
}

export interface MonthlyKpiData {
  monthlyData: MonthlyDataPoint[];
  availableYears: number[];
  selectedYear: number;
  departmentId: number;
  departmentName: string;
}

export interface Performer {
  employeeId: number;
  employeeName: string;
  staffNo: string;
  departmentName: string;
  positionName: string;
  averageScore: number;
  scorePercent: number;
  performanceLevel: string;
}

export interface PerformersData {
  highPerformers: Performer[];
  lowPerformers: Performer[];
  departments: { id: number; name: string }[];
  selectedDepartmentId: number | null;
  canViewAll: boolean;
}

export interface SummaryCard {
  title: string;
  averageScore: number;
  scorePercent: number;
  trend: "up" | "down" | "stable";
  percentageChange: number;
  ratingLabel: string;
  totalRecords: number;
}

export interface SummaryCardsData {
  kpiAverage: SummaryCard;
  appraisalAverage: SummaryCard;
  feedback360Average: SummaryCard;
  availableYears: number[];
  selectedYear: number;
}

export interface UserInfo {
  id: number;
  staffName: string;
  email: string;
  departmentId: number;
  departmentName: string;
  role: string;
  permissions: string[]; // 👈 ADD THIS LINE
}

export interface DashboardData {
  admin: boolean;
  hasAllReportingPermission: boolean;
  hasTeamReportingPermission: boolean;
  departmentComparison: DepartmentComparisonData | null;
  monthlyKpiData: MonthlyKpiData | null;
  performers: PerformersData;
  summaryCards: SummaryCardsData;
  userInfo: UserInfo;
  generatedAt: string;
}

// ==================== API Endpoints ====================

// export const dashboardApi = api.injectEndpoints({
//   endpoints: (builder) => ({
//     getDashboard: builder.query<DashboardData, { year?: number; departmentId?: number }>({
//       query: (params) => {
//         const searchParams = new URLSearchParams();
//         if (params.year) searchParams.append('year', params.year.toString());
//         if (params.departmentId) searchParams.append('departmentId', params.departmentId.toString());
//         return `/dashboard?${searchParams.toString()}`;
//       },
//       providesTags: ['Dashboard'],
//     }),
export const dashboardApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getDashboard: builder.query<
      DashboardData,
      { year?: number; departmentId?: number }
    >({
      query: (params) => {
        const searchParams = new URLSearchParams();
        if (params.year) searchParams.append("year", params.year.toString());
        if (params.departmentId)
          searchParams.append("departmentId", params.departmentId.toString());
        return `/dashboard?${searchParams.toString()}`;
      },
      providesTags: ["Dashboard"],
      // Retry logic ထည့်ပါ
      extraOptions: {
        maxRetries: 3,
      },
    }),

    getDepartmentComparison: builder.query<
      DepartmentComparisonData,
      { year?: number }
    >({
      query: (params) => {
        const searchParams = new URLSearchParams();
        if (params.year) searchParams.append("year", params.year.toString());
        return `/dashboard/department-comparison?${searchParams.toString()}`;
      },
      providesTags: ["Dashboard"],
    }),

    getMonthlyKpiByDepartment: builder.query<
      MonthlyKpiData,
      { departmentId: number; year?: number }
    >({
      query: ({ departmentId, year }) => {
        const searchParams = new URLSearchParams();
        if (year) searchParams.append("year", year.toString());
        return `/dashboard/monthly-kpi/${departmentId}?${searchParams.toString()}`;
      },
      providesTags: ["Dashboard"],
    }),

    getPerformers: builder.query<
      PerformersData,
      { year?: number; departmentId?: number }
    >({
      query: (params) => {
        const searchParams = new URLSearchParams();
        if (params.year) searchParams.append("year", params.year.toString());
        if (params.departmentId)
          searchParams.append("departmentId", params.departmentId.toString());
        return `/dashboard/performers?${searchParams.toString()}`;
      },
      providesTags: ["Dashboard"],
    }),

    getSummaryCards: builder.query<SummaryCardsData, { year?: number }>({
      query: (params) => {
        const searchParams = new URLSearchParams();
        if (params.year) searchParams.append("year", params.year.toString());
        return `/dashboard/summary-cards?${searchParams.toString()}`;
      },
      providesTags: ["Dashboard"],
    }),

    // Add this to dashboardApi.ts
    getDepartmentYearlyPerformance: builder.query<
      {
        departmentId: number;
        departmentName: string;
        distribution: Array<{ name: string; value: number; color: string }>;
        yearlyData: Array<{ year: number; score: number; level: string }>;
        totalYears: number;
      },
      number
    >({
      query: (departmentId) =>
        `/dashboard/department-yearly-performance/${departmentId}`,
      providesTags: ["Dashboard"],
    }),
  }),
  overrideExisting: false,
});

export const {
  useGetDashboardQuery,
  useGetDepartmentComparisonQuery,
  useGetMonthlyKpiByDepartmentQuery,
  useGetPerformersQuery,
  useGetSummaryCardsQuery,
  useGetDepartmentYearlyPerformanceQuery,
} = dashboardApi;
