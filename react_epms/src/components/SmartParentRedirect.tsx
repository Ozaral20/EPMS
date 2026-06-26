// ============================================
// 📁 src/components/SmartParentRedirect.tsx
// ============================================
import React from "react";
import { Navigate } from "react-router-dom";
import { useSelector } from "react-redux";
import type { RootState } from "../app/store";
import { ALL_MENU_ITEMS, type MenuItem } from "../config/menuConfig";

interface SmartParentRedirectProps {
  parentKey: string; // e.g., "kpi", "appraisals", "360-feedback"
}

const SmartParentRedirect: React.FC<SmartParentRedirectProps> = ({
  parentKey,
}) => {
  const user = useSelector((state: RootState) => state.auth.user);
  const permissions = user?.permissions || [];
  const isAdmin =
    user?.role === "ADMIN" || (user?.role as any)?.role === "ADMIN";

  // Find parent menu item
  const parentItem = ALL_MENU_ITEMS.find((item) => item.key === parentKey);

  if (!parentItem || !parentItem.children || parentItem.children.length === 0) {
    return <Navigate to="/dashboard" replace />;
  }

  // Check if user has permission for a child
  const hasPermissionForChild = (child: MenuItem): boolean => {
    if (isAdmin) return true;

    const requiredPerms = child.requiredPermissions || [];
    const anyPerms = child.anyPermissions || [];

    if (requiredPerms.length === 0 && anyPerms.length === 0) return true;

    const hasRequired = requiredPerms.some((p) => permissions.includes(p));
    const hasAny = anyPerms.some((p) => permissions.includes(p));

    return hasRequired || hasAny;
  };

  // Find first accessible child
  const firstAccessibleChild = parentItem.children.find(hasPermissionForChild);

  if (firstAccessibleChild && firstAccessibleChild.path) {
    return <Navigate to={firstAccessibleChild.path} replace />;
  }

  // Fallback to dashboard
  return <Navigate to="/dashboard" replace />;
};

export default SmartParentRedirect;
