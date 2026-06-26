// ============================================
// 📁 src/hooks/useBreadcrumb.ts
// // ============================================
// import { useMemo } from "react";
// import { useLocation, matchPath } from "react-router-dom";
// import {
//   Layers,
//   LayoutDashboard,
//   Target,
//   ClipboardCheck,
//   UsersRound,
//   MessageSquareMore,
//   TrendingUp,
//   FilePieChart,
//   Users,
//   Briefcase,
//   KeyRound,
//   Bell,
//   Settings,
//   ScrollText,
//   LayoutTemplate,
//   Link,
//   PenSquare,
//   Tags,
//   Ruler,
//   Clock,
//   FileText,
//   FileCheck,
//   Calendar,
//   Trophy,
//   BarChart3,
//   MessagesSquare,
//   History,
//   Building2,
//   Home,
//   Landmark, // ✅ ထည့်ပါ
//   Shield, // ✅ ထည့်ပါ
//   type LucideIcon,
// } from "lucide-react";
// import { ALL_MENU_ITEMS, type MenuItem } from "../config/menuConfig";

// // ============================================
// // Types
// // ============================================
// export interface BreadcrumbItem {
//   label: string;
//   path: string | null;
//   icon: LucideIcon;
//   isActive: boolean;
//   isClickable: boolean;
// }

// interface UseBreadcrumbReturn {
//   breadcrumbs: BreadcrumbItem[];
//   currentPage: BreadcrumbItem | null;
//   parentModule: BreadcrumbItem | null;
//   isHomePage: boolean;
// }

// // ============================================
// // Icon Mapping
// // ============================================
// const iconMap: Record<string, LucideIcon> = {
//   LayoutDashboard,
//   Target,
//   ClipboardCheck,
//   UsersRound,
//   MessageSquareMore,
//   TrendingUp,
//   FilePieChart,
//   Users,
//   Briefcase,
//   KeyRound,
//   Bell,
//   Settings,
//   ScrollText,
//   LayoutTemplate,
//   Link,
//   PenSquare,
//   Tags,
//   Ruler,
//   Clock,
//   FileText,
//   FileCheck,
//   Calendar,
//   Trophy,
//   BarChart3,
//   MessagesSquare,
//   History,
//   Building2,
//   Layers,
//   Home,
//   Landmark, // ✅ ထည့်ပါ
//   Shield, // ✅ ထည့်ပါ
// };

// function getIcon(iconName: string): LucideIcon {
//   return iconMap[iconName] || Layers;
// }

// // ============================================
// // Path Matching Helpers
// // ============================================
// function doesPathMatch(pattern: string, currentPath: string): boolean {
//   // Exact match
//   if (pattern === currentPath) return true;

//   // Pattern matching for dynamic routes (e.g., /employees/:id)
//   try {
//     const match = matchPath({ path: pattern, end: true }, currentPath);
//     if (match) return true;
//   } catch {
//     // ignore
//   }

//   // Partial match (current path starts with pattern)
//   if (currentPath.startsWith(pattern + "/")) return true;

//   return false;
// }

// function findMenuItemByPath(
//   items: MenuItem[],
//   currentPath: string,
// ): MenuItem | null {
//   for (const item of items) {
//     // Check exact path
//     if (item.path && doesPathMatch(item.path, currentPath)) return item;

//     // Check activePaths
//     if (item.activePaths) {
//       for (const activePath of item.activePaths) {
//         if (doesPathMatch(activePath, currentPath)) return item;
//       }
//     }

//     // Check children recursively
//     if (item.children) {
//       const found = findMenuItemByPath(item.children, currentPath);
//       if (found) return found;
//     }
//   }
//   return null;
// }

// function findBreadcrumbChain(
//   items: MenuItem[],
//   currentPath: string,
//   chain: MenuItem[] = [],
// ): MenuItem[] | null {
//   for (const item of items) {
//     // Check if this item matches the current path
//     let matches = false;

//     if (item.path && doesPathMatch(item.path, currentPath)) matches = true;

//     if (!matches && item.activePaths) {
//       matches = item.activePaths.some((p) => doesPathMatch(p, currentPath));
//     }

//     if (matches) {
//       return [...chain, item];
//     }

//     // Check children recursively
//     if (item.children) {
//       const found = findBreadcrumbChain(item.children, currentPath, [
//         ...chain,
//         item,
//       ]);
//       if (found) return found;
//     }
//   }
//   return null;
// }

// // ============================================
// // Dynamic Page Title Generator
// // ============================================
// function generatePageTitle(path: string, menuItem: MenuItem | null): string {
//   // Extract ID from path (e.g., /employees/123 → "Employee #123")
//   const segments = path.split("/").filter(Boolean);
//   const lastSegment = segments[segments.length - 1];

//   // If last segment looks like an ID (numeric)
//   if (/^\d+$/.test(lastSegment)) {
//     const action = segments[segments.length - 2] || "View";
//     const entity = menuItem?.label || "Item";
//     return `${action} ${entity} #${lastSegment}`;
//   }

//   // If it's a known action
//   const actionMap: Record<string, string> = {
//     create: "Create New",
//     edit: "Edit",
//     new: "Create New",
//     add: "Add New",
//   };

//   if (actionMap[lastSegment.toLowerCase()]) {
//     return `${actionMap[lastSegment.toLowerCase()]} ${menuItem?.label || ""}`;
//   }

//   return (
//     menuItem?.label ||
//     lastSegment.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase())
//   );
// }

// // ============================================
// // Main Hook
// // ============================================
// export function useBreadcrumb(): UseBreadcrumbReturn {
//   const location = useLocation();
//   const currentPath = location.pathname;

//   return useMemo(() => {
//     const chain = findBreadcrumbChain(ALL_MENU_ITEMS, currentPath);

//     // Home page
//     if (currentPath === "/" || currentPath === "/dashboard") {
//       return {
//         breadcrumbs: [],
//         currentPage: null,
//         parentModule: null,
//         isHomePage: true,
//       };
//     }

//     // No chain found - fallback
//     if (!chain || chain.length === 0) {
//       const fallbackItem = findMenuItemByPath(ALL_MENU_ITEMS, currentPath);
//       const fallback: BreadcrumbItem = {
//         label: fallbackItem?.label || generatePageTitle(currentPath, null),
//         path: null,
//         icon: fallbackItem ? getIcon(fallbackItem.icon) : Layers,
//         isActive: true,
//         isClickable: false,
//       };

//       return {
//         breadcrumbs: [fallback],
//         currentPage: fallback,
//         parentModule: null,
//         isHomePage: false,
//       };
//     }

//     // Build breadcrumb items
//     const breadcrumbs: BreadcrumbItem[] = [
//       {
//         label: "Home",
//         path: "/dashboard",
//         icon: Home,
//         isActive: false,
//         isClickable: true,
//       },
//     ];

//     chain.forEach((item, index) => {
//       const isLast = index === chain.length - 1;
//       breadcrumbs.push({
//         label: item.label,
//         path: isLast ? null : item.path || null,
//         icon: getIcon(item.icon),
//         isActive: isLast,
//         isClickable: !isLast && !!item.path,
//       });
//     });

//     const currentPage = breadcrumbs[breadcrumbs.length - 1];
//     const parentModule =
//       breadcrumbs.length >= 3 ? breadcrumbs[breadcrumbs.length - 2] : null;

//     return {
//       breadcrumbs,
//       currentPage,
//       parentModule,
//       isHomePage: false,
//     };
//   }, [currentPath]);
// } befpre repair parent path

import { useMemo } from "react";
import { useLocation, matchPath } from "react-router-dom";
import {
  Layers,
  LayoutDashboard,
  Target,
  ClipboardCheck,
  UsersRound,
  MessageSquareMore,
  TrendingUp,
  FilePieChart,
  Users,
  Briefcase,
  KeyRound,
  Bell,
  Settings,
  ScrollText,
  LayoutTemplate,
  Link,
  PenSquare,
  Tags,
  Ruler,
  Clock,
  FileText,
  FileCheck,
  Calendar,
  Trophy,
  BarChart3,
  MessagesSquare,
  History,
  Building2,
  Home,
  Landmark, // ✅ ထည့်ပါ
  Shield, // ✅ ထည့်ပါ
  type LucideIcon,
} from "lucide-react";
import { ALL_MENU_ITEMS, type MenuItem } from "../config/menuConfig";

// ============================================
// Types
// ============================================
export interface BreadcrumbItem {
  label: string;
  path: string | null;
  icon: LucideIcon;
  isActive: boolean;
  isClickable: boolean;
}

interface UseBreadcrumbReturn {
  breadcrumbs: BreadcrumbItem[];
  currentPage: BreadcrumbItem | null;
  parentModule: BreadcrumbItem | null;
  isHomePage: boolean;
}

// ============================================
// Icon Mapping
// ============================================
const iconMap: Record<string, LucideIcon> = {
  LayoutDashboard,
  Target,
  ClipboardCheck,
  UsersRound,
  MessageSquareMore,
  TrendingUp,
  FilePieChart,
  Users,
  Briefcase,
  KeyRound,
  Bell,
  Settings,
  ScrollText,
  LayoutTemplate,
  Link,
  PenSquare,
  Tags,
  Ruler,
  Clock,
  FileText,
  FileCheck,
  Calendar,
  Trophy,
  BarChart3,
  MessagesSquare,
  History,
  Building2,
  Layers,
  Home,
  Landmark, // ✅ ထည့်ပါ
  Shield, // ✅ ထည့်ပါ
};

function getIcon(iconName: string): LucideIcon {
  return iconMap[iconName] || Layers;
}

// ============================================
// Path Matching Helpers
// ============================================
function doesPathMatch(pattern: string, currentPath: string): boolean {
  // Exact match
  if (pattern === currentPath) return true;

  // Pattern matching for dynamic routes (e.g., /employees/:id)
  try {
    const match = matchPath({ path: pattern, end: true }, currentPath);
    if (match) return true;
  } catch {
    // ignore
  }

  // Partial match (current path starts with pattern)
  if (currentPath.startsWith(pattern + "/")) return true;

  return false;
}

function findMenuItemByPath(
  items: MenuItem[],
  currentPath: string,
): MenuItem | null {
  for (const item of items) {
    // Check exact path
    if (item.path && doesPathMatch(item.path, currentPath)) return item;

    // Check activePaths
    if (item.activePaths) {
      for (const activePath of item.activePaths) {
        if (doesPathMatch(activePath, currentPath)) return item;
      }
    }

    // Check children recursively
    if (item.children) {
      const found = findMenuItemByPath(item.children, currentPath);
      if (found) return found;
    }
  }
  return null;
}
// ✅ NEW - ဒါနဲ့အစားထိုးပါ
function findBreadcrumbChain(
  items: MenuItem[],
  currentPath: string,
  chain: MenuItem[] = [],
): MenuItem[] | null {
  for (const item of items) {
    // STEP 1: Check children first with item in chain
    if (item.children && item.children.length > 0) {
      const found = findBreadcrumbChain(item.children, currentPath, [
        ...chain,
        item,
      ]);
      if (found) return found;
    }

    // STEP 2: Then check if this item itself matches
    let matches = false;
    if (item.path && doesPathMatch(item.path, currentPath)) {
      matches = true;
    }
    if (!matches && item.activePaths) {
      matches = item.activePaths.some((p) => doesPathMatch(p, currentPath));
    }
    if (matches) {
      return [...chain, item];
    }
  }
  return null;
}
// ============================================
// Dynamic Page Title Generator
// ============================================
function generatePageTitle(path: string, menuItem: MenuItem | null): string {
  // Extract ID from path (e.g., /employees/123 → "Employee #123")
  const segments = path.split("/").filter(Boolean);
  const lastSegment = segments[segments.length - 1];

  // If last segment looks like an ID (numeric)
  if (/^\d+$/.test(lastSegment)) {
    const action = segments[segments.length - 2] || "View";
    const entity = menuItem?.label || "Item";
    return `${action} ${entity} #${lastSegment}`;
  }

  // If it's a known action
  const actionMap: Record<string, string> = {
    create: "Create New",
    edit: "Edit",
    new: "Create New",
    add: "Add New",
  };

  if (actionMap[lastSegment.toLowerCase()]) {
    return `${actionMap[lastSegment.toLowerCase()]} ${menuItem?.label || ""}`;
  }

  return (
    menuItem?.label ||
    lastSegment.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase())
  );
}

// ============================================
// Main Hook
// ============================================
export function useBreadcrumb(): UseBreadcrumbReturn {
  const location = useLocation();
  const currentPath = location.pathname;

  return useMemo(() => {
    const chain = findBreadcrumbChain(ALL_MENU_ITEMS, currentPath);

    // Home page
    if (currentPath === "/" || currentPath === "/dashboard") {
      return {
        breadcrumbs: [],
        currentPage: null,
        parentModule: null,
        isHomePage: true,
      };
    }

    // No chain found - fallback
    if (!chain || chain.length === 0) {
      const fallbackItem = findMenuItemByPath(ALL_MENU_ITEMS, currentPath);
      const fallback: BreadcrumbItem = {
        label: fallbackItem?.label || generatePageTitle(currentPath, null),
        path: null,
        icon: fallbackItem ? getIcon(fallbackItem.icon) : Layers,
        isActive: true,
        isClickable: false,
      };

      return {
        breadcrumbs: [fallback],
        currentPage: fallback,
        parentModule: null,
        isHomePage: false,
      };
    }

    // Build breadcrumb items
    const breadcrumbs: BreadcrumbItem[] = [
      {
        label: "Home",
        path: "/dashboard",
        icon: Home,
        isActive: false,
        isClickable: true,
      },
    ];

    chain.forEach((item, index) => {
      const isLast = index === chain.length - 1;
      breadcrumbs.push({
        label: item.label,
        path: isLast ? null : item.path || null,
        icon: getIcon(item.icon),
        isActive: isLast,
        isClickable: !isLast && !!item.path,
      });
    });

    const currentPage = breadcrumbs[breadcrumbs.length - 1];
    const parentModule =
      breadcrumbs.length >= 3 ? breadcrumbs[breadcrumbs.length - 2] : null;

    return {
      breadcrumbs,
      currentPage,
      parentModule,
      isHomePage: false,
    };
  }, [currentPath]);
}
