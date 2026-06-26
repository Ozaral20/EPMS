import { type User } from '../features/auth/authTypes';

export interface MenuItem {
    key: string;
    label: string;
    icon: string;
    path?: string;
    activePaths?: string[];
    requiredPermissions?: string[];
    anyPermissions?: string[];
    children?: MenuItem[];
}

export const ALL_MENU_ITEMS: MenuItem[] = [
    {
        key: 'dashboard',
        label: 'Dashboard',
        icon: 'LayoutDashboard',
        path: '/dashboard',
        requiredPermissions: [],
    },
    {
        key: 'my-info',
        label: 'My Info',
        icon: 'User',
        path: '/profile',
        requiredPermissions: [],
    },
    {
        key: 'kpi',
        label: 'KPI Management',
        icon: 'Target',
        path: '/kpi/templates',
        requiredPermissions: ['KPI:READ','KPI:CREATE','KPI:UPDATE_KPI_ACTUAL','KPI:DELETE','KPI:VIEW_OWN_KPI','KPI:VIEW_TEAM_KPI','KPI:VIEW_DEPARTMENT_KPI','KPI:VIEW_ALL_KPI','KPI:UPDATE_ALL_KPI_ACTUAL'],
        children: [
            
            {
                key: 'kpi-templates',
                label: 'Templates',
                icon: 'LayoutTemplate',
                path: '/kpi/templates',
                requiredPermissions: ['KPI:CREATE','KPI:READ','KPI:UPDATE','KPI:DELETE'],
            },
            {
                key: 'kpi-assign',
                label: 'Assign KPIs',
                icon: 'Link',
                path: '/kpi/assign',
                requiredPermissions: ['KPI:ASSIGN_TEAM_KPI','KPI:CREATE'],
            },
            {
                key: 'kpi-actual-update',
                label: 'Update Actual Values',
                icon: 'PenSquare',
                path: '/kpi/actual-update',
                requiredPermissions: ['KPI:UPDATE_KPI_ACTUAL','KPI:UPDATE_ALL_KPI_ACTUAL','KPI:CREATE','KPI:VIEW_OWN_KPI','KPI:VIEW_TEAM_KPI','KPI:VIEW_DEPARTMENT_KPI','KPI:VIEW_ALL_KPI','KPI:ASSIGN_TEAM_KPI'],
            },
            {
            key: 'kpi-report',
            label: 'KPI Performance Report',
            icon: 'FileBarChart',
            path: '/kpi/report',
            requiredPermissions: ['Reporting:READ_ALL', 'Reporting:CREATE_ALL', 'Reporting:CREATE_TEAM'],
            activePaths: ['/kpi/report'],
        },
            {
                key: 'kpi-categories',
                label: 'Categories',
                icon: 'Tags',
                path: '/kpi/categories',
                requiredPermissions: ['KPI:CREATE','KPI:UPDATE'],
            },
            {
                key: 'kpi-units',
                label: 'Units',
                icon: 'Ruler',
                path: '/kpi/units',
                requiredPermissions: ['KPI:CREATE','KPI:UPDATE'],
            },
        ],
    },
    {
        key: "appraisals",
        label: "Appraisals",
        icon: "ClipboardCheck",
        path: "/appraisal",
        requiredPermissions: ["Appraisal:READ"],
        children: [
            {
        key: "pending-appraisals",
        label: "Appraisal Evaluations",
        icon: "Clock",
        path: "/appraisal/pending",
        requiredPermissions: ["Appraisal:READ_TEAM","Appraisal:READ_OWN","Appraisal:READ_ALL"], // All users can see, but only shows for managers
        activePaths: [
          "/appraisal/pending",
          "/appraisal/submit",
          "/my-self-assessment/submit",
        ],
      },
            {
                key: "appraisal-forms",
                label: "Appraisal Forms",
                icon: "FileText",
                path: "/appraisal/forms",
                requiredPermissions: ["Appraisal:READ_ALL","Appraisal:CREATE","Appraisal:UPDATE","Appraisal:DELETE"],
            },
            {
                key: "self-assessment",
                label: "Self Assessment",
                icon: "FileCheck",
                path: "/self-assessment",
                requiredPermissions: ["Appraisal:READ"],
                activePaths: [
                    "/self-assessment",
                    "/self-assessment/templates",
                    "/self-assessment/templates/create",
                    "/self-assessment/templates/edit",
                ],
            },
            {
                key: "appraisal-cycles",
                label: "Appraisal Cycles",
                icon: "Calendar",
                path: "/appraisal/cycles",
                requiredPermissions: ["Appraisal:CREATE","Appraisal:UPDATE","Appraisal:DELETE"],
            },
            
            {
        key: "performance",
        label: "Performance Results",
        icon: "Trophy",
        path: "/performance-results",
        // requiredPermissions: ["Appraisal:VIEW_RESULT"], // ✅ ဒီအတိုင်းထားပါ
        requiredPermissions: ["Appraisal:VIEW_OWN_RESULT","Appraisal:VIEW_TEAM_RESULT","Appraisal:VIEW_ALL_RESULT"], 
        
      },
        ],
    },
    {
        key: '360-feedback',
        label: '360 Feedback',
        icon: 'UsersRound',
        path: '/360-feedback',
        requiredPermissions: [
            '360Feedback:READ',
            '360Feedback:CREATE',
            '360Feedback:UPDATE',
            '360Feedback:DELETE',
            '360Feedback:VIEW_OWN_SUMMARY',
            '360Feedback:VIEW_TEAM_SUMMARY',
            '360Feedback:VIEW_ALL_SUMMARY',
            '360Feedback:EXPORT',
            '360Feedback:GENERATE_REPORT'
        ],
        children: [
            {
                key: '360-feedback-forms',
                label: 'Forms',
                icon: 'FileText',
                path: '/360-feedback-forms',
                requiredPermissions: [
                    '360Feedback:READ',
                    '360Feedback:CREATE',
                    '360Feedback:UPDATE'
                ],
                activePaths: ['/360-feedback-forms'],
            },
            {
                key: '360-feedback-cycles',
                label: 'Cycles',
                icon: 'Calendar',
                path: '/360-feedback-cycles',
                requiredPermissions: [
                    '360Feedback:READ',
                    '360Feedback:CREATE',
                    '360Feedback:UPDATE'
                ],
            },
            {
                key: '360-feedback-results',
                label: 'Results',
                icon: 'BarChart3',
                path: '/360-feedback-results',
                requiredPermissions: [
                    '360Feedback:VIEW_OWN_SUMMARY',
                    '360Feedback:VIEW_TEAM_SUMMARY',
                    '360Feedback:VIEW_ALL_SUMMARY'
                ],
            },
        ],
    },

    
    {
    key: "continuous-feedback",
    label: "Continuous Feedback",
    icon: "MessageSquareMore",
    path: "/continuous-feedback",
    requiredPermissions: ["ContinuousFeedback:READ"],
    children: [
      {
        key: "view-feedback",
        label: "View Feedback",
        icon: "MessagesSquare",
        path: "/feedback",
        requiredPermissions: ["ContinuousFeedback:CREATE","ContinuousFeedback:READ"],
      },
      {
        key: "templates",
        label: "Templates",
        icon: "FileText",
        path: "/admin/templates",
        requiredPermissions: ["ContinuousFeedback:CREATE_TEMPLATE:ALL"],
      },
      {
        key: "performance-history",
        label: "My Performance History",
        icon: "History",
        path: "/performance-history",
        requiredPermissions: ["ContinuousFeedback:READ"],
      },
     
      // ✅ Meetings - FIXED: Use anyPermissions with your actual permissions
      {
        key: "meetings",
        label: "Meetings",
        icon: "Calendar",
        path: "/meetings",
        // Your user has "ContinuousFeedback:CREATE" - this will work!
        anyPermissions: [
          "ContinuousFeedback:CREATE",
          "ContinuousFeedback:MEETING_CREATE",
          "ContinuousFeedback:MEETING_VIEW:OWN",
          "ContinuousFeedback:MEETING_VIEW:TEAM",
          "ContinuousFeedback:MEETING_VIEW:ALL",
          "VIEW_DEPARTMENT_FEEDBACK",
          "ContinuousFeedback:READ",
        ],
      },
    ],
  },
    // ========== PERFORMANCE PLANS WITH DROPDOWN ==========
        // ========== PERFORMANCE PLANS WITH DROPDOWN ==========
    {
        key: 'performance-plans',
        label: 'Performance Plans',
        icon: 'TrendingUp',
        path: '/pip',
        requiredPermissions: [],  // Parent doesn't need permission, children will be checked
        children: [
            {
                key: 'pip-employees',
                label: 'PIP Employees',
                icon: 'Users',
                path: '/pip/employees',
                requiredPermissions: ['PIP:CREATE_PIP','PIP:READ_ALL','PIP:READ_DEPARTMENT','PIP:READ_TEAM'],  // ✅ Only users with CREATE permission
                //activePaths: ['/pip/create']
            },
            {
                key: 'pips',
                label: 'PIPs',
                icon: 'FileText',
                path: '/pip/all',
                requiredPermissions: [ 'PIP:READ_ALL', 'PIP:READ_DEPARTMENT','PIP:READ_TEAM', 'PIP:READ_OWN','PIP:CREATE','PIP:UPDATE','PIP:DELETE'],
                //activePaths: ['/pip/all', '/pip/']
            }
        ]
    },
    // ========== END PERFORMANCE PLANS ==========
   {
        key: 'reports',
        label: 'Reports',
        icon: 'FilePieChart',
        path: '/reports',
        requiredPermissions: ['Reporting:READ', 'Reporting:CREATE_ALL', 'Reporting:CREATE_TEAM'],
        children: [
            {
                key: 'performance-summary',
                label: 'Performance Summary',
                icon: 'FileBarChart',
                path: '/reports/performance',
                requiredPermissions: ['Reporting:READ', 'Reporting:CREATE_ALL', 'Reporting:CREATE_TEAM'],
                activePaths: [
                    '/reports/performance',
                    '/reports/performance-summary',
                ],
            },
            {
        key: "department-comparison",
        label: "Department Comparison",
        icon: "Building2",
        path: "/reports/department-comparison",
        requiredPermissions: [
          "Reporting:READ",
          "Reporting:CREATE_ALL",
          "Reporting:CREATE_TEAM",
        ],
        activePaths: ["/reports/department-comparison"],
      },
      // ✅ High Low Performer Report
            {
                key: 'high-low-performer',
                label: 'High & Low Performer',
                icon: 'TrendingUp',
                path: '/reports/high-low-performer',
                requiredPermissions: ['Reporting:READ', 'Reporting:CREATE_ALL', 'Reporting:CREATE_TEAM'],
                activePaths: [
                    '/reports/high-low-performer',
                    '/reports/high-low',
                ],
            },
      {
                key: 'promotion-recommendation',
                label: 'Promotion Recommendation',
                icon: 'Medal',
                path: '/reports/promotion-recommendation',
                requiredPermissions: ['Reporting:CREATE_ALL', 'Reporting:READ'],  // Only HR/Admin can access
                activePaths: [
                    '/reports/promotion-recommendation',
                ],
            },
        ],
    },
    {
    key: "organization-setup",
    label: "Organization Setup",
    // icon: "Sitemap",
    icon: "Landmark", // ✅ Sitemap → Network
    path: "/organization", // ✅ Parent path (အသစ်)
    requiredPermissions: ["UserManagement:READ"],
    children: [
      {
        key: "all-employees",
        label: "All Employees",
        icon: "Users",
        path: "/employees",
        activePaths: [
          "/employees",
          "/employees/create",
          "/employee",
          "/employees/import",
        ],
        requiredPermissions: ["UserManagement:READ_ALL","UserManagement:CREATE","UserManagement:UPDATE","UserManagement:DELETE"],
      },
      {
        key: "departments",
        label: "Departments",
        icon: "Building2",
        path: "/departments",
        requiredPermissions: ["PositionAndDepartmentManagement:READ","PositionAndDepartmentManagement:CREATE","PositionAndDepartmentManagement:UPDATE","PositionAndDepartmentManagement:DELETE"],
      },
      {
        key: "positions",
        label: "Positions",
        icon: "Briefcase",
        path: "/positions",
        requiredPermissions: ["PositionAndDepartmentManagement:READ","PositionAndDepartmentManagement:CREATE","PositionAndDepartmentManagement:UPDATE","PositionAndDepartmentManagement:DELETE"],
      },
      {
        key: "team-management",
        label: "Team Management",
        icon: "UsersRound",
        path: "/team-management",
        activePaths: ["/team-management"],
        anyPermissions: [
          "TeamAssignment:VIEW",
          "TeamAssignment:EDIT",
          "TeamAssignment:CREATE",
          "TeamAssignment:DELETE",
        ],
      },
      {
        key: "permissions",
        label: "Permissions",
        icon: "Shield",
        path: "/access-control",
        requiredPermissions: ["AccessControl:MANAGE"],
      },
    ],
  },
    
    {
        key: 'notifications',
        label: 'Notifications',
        icon: 'Bell',
        path: '/notifications',
        requiredPermissions: [],
    },
    {
        key: 'settings',
        label: 'Settings',
        icon: 'Settings',
        path: '/settings',
        requiredPermissions: [],
    },
    {
        key: 'audit-logs',
        label: 'Audit Logs',
        icon: 'ScrollText',
        path: '/audit-logs',
        requiredPermissions: [],
    },
];

export const getFilteredMenuItems = (user: User | null | undefined): MenuItem[] => {
    if (!user) return [];
    
    // ✅ Improved admin detection
    const isAdminUser = (): boolean => {
        // Check user.role as string
        if (user?.role === 'ADMIN') return true;
        
        // Check user.role as object
        if (user?.role && typeof user.role === 'object' && 'role' in user.role) {
            if ((user.role as any).role === 'ADMIN') return true;
        }
        
        // Check roles array
        if (Array.isArray(user?.roles) && user.roles.includes('ADMIN')) return true;
        
        // Check permissions
        const permissions = user?.permissions || [];
        if (permissions.includes('ADMIN') || permissions.includes('ROLE_ADMIN')) {
            return true;
        }
        
        return false;
    };

    const isAdmin = isAdminUser();
    const permissions = user.permissions || [];

    // ✅ If admin, return ALL menu items (no filtering needed)
    if (isAdmin) {
        console.log('👑 Admin user detected - showing all menu items');
        return ALL_MENU_ITEMS;
    }

    // ✅ Check if user has ANY of the required permissions
    const hasAnyPermission = (requiredPermissions: string[] = []): boolean => {
        if (requiredPermissions.length === 0) return true;
        return requiredPermissions.some(req => permissions.includes(req));
    };

    const filterItem = (item: MenuItem): MenuItem | null => {
        // If item has children
        if (item.children && item.children.length > 0) {
            // Filter children first - only keep children the user has permission for
            const filteredChildren = item.children
                .map(child => {
                    // Check if user has permission for this child
                    if (!hasAnyPermission(child.requiredPermissions)) {
                        return null;
                    }
                    return child;
                })
                .filter((child): child is MenuItem => child !== null);
            
            // Only show parent if it has at least ONE visible child
            if (filteredChildren.length > 0) {
                return { ...item, children: filteredChildren };
            }
            return null;
        }

        // For regular items without children
        if (!hasAnyPermission(item.requiredPermissions)) {
            return null;
        }

        return item;
    };

    const filteredItems = ALL_MENU_ITEMS
        .map(item => filterItem(item))
        .filter((item): item is MenuItem => item !== null);

    return filteredItems;
};

