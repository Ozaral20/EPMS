

// components/Sidebar.tsx
import React, { useState, useEffect, useMemo } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useSelector } from "react-redux";
import type { RootState } from '../app/store';
import { getFilteredMenuItems, type MenuItem } from '../config/menuConfig';
import * as Icons from 'lucide-react';
import { ChevronDown } from 'lucide-react';

interface SidebarProps {
  collapsed?: boolean;
  isMobile?: boolean;
  onItemClick?: () => void;
}

const Sidebar = ({ collapsed = false, isMobile = false, onItemClick }: SidebarProps) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [openDropdowns, setOpenDropdowns] = useState<Record<string, boolean>>({});
  
  const user = useSelector((state: RootState) => state.auth.user);
  
  // Memoize menuItems to prevent recreation on every render
  const menuItems = useMemo(() => getFilteredMenuItems(user), [user]);
  
  const getIcon = (iconName: string) => {
    const IconComponent = (Icons as any)[iconName];
    return IconComponent ? <IconComponent className="w-5 h-5 shrink-0" /> : null;
  };

  const isActive = (itemPath?: string, activePaths?: string[]) => {
    if (!itemPath) return false;
    if (location.pathname === itemPath) return true;
    if (activePaths && activePaths.some(path => location.pathname.startsWith(path))) return true;
    return location.pathname.startsWith(itemPath);
  };

  const toggleDropdown = (key: string) => {
    if (!collapsed) {
      setOpenDropdowns(prev => ({ ...prev, [key]: !prev[key] }));
    }
  };

  // Auto-expand dropdown if any child is active
  useEffect(() => {
    const newOpenState: Record<string, boolean> = {};
    menuItems.forEach((item) => {
      if (item.children && item.children.length > 0) {
        const hasActiveChild = item.children.some((child) => 
          isActive(child.path, child.activePaths)
        );
        if (hasActiveChild) {
          newOpenState[item.key] = true;
        }
      }
    });
    
    // Only update if there are changes
    setOpenDropdowns(prev => {
      const needsUpdate = Object.keys(newOpenState).some(
        key => newOpenState[key] !== prev[key]
      );
      if (needsUpdate) {
        return { ...prev, ...newOpenState };
      }
      return prev;
    });
  }, [location.pathname, menuItems]);

  const renderMenuItem = (item: MenuItem, level: number = 0) => {
    const hasChildren = item.children && item.children.length > 0;
    const isOpen = openDropdowns[item.key];
    const active = isActive(item.path, item.activePaths);
    const paddingLeft = collapsed ? 0 : level * 12 + 12;

    if (hasChildren) {
      return (
        <li key={item.key} className="mb-1">
          <button
            onClick={() => toggleDropdown(item.key)}
            className={`w-full flex items-center justify-between rounded-lg transition-all duration-200
              ${collapsed ? 'justify-center py-3 px-2' : 'px-4 py-2.5'}
              ${isOpen || active ? 'bg-white/20 text-white' : 'text-white/70 hover:text-white hover:bg-white/10'}
            `}
            style={{ paddingLeft: collapsed ? undefined : paddingLeft }}
            title={collapsed ? item.label : ''}
          >
            <div className="flex items-center gap-3">
              {getIcon(item.icon)}
              {!collapsed && <span className="text-sm font-medium truncate">{item.label}</span>}
            </div>
            {!collapsed && (
              <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
            )}
          </button>
          
          {!collapsed && isOpen && item.children && item.children.length > 0 && (
            <ul className="mt-1 space-y-1 ml-4">
              {item.children.map((child) => renderMenuItem(child, level + 1))}
            </ul>
          )}
        </li>
      );
    }

    return (
      <li key={item.key} className="mb-1">
        <button
          onClick={() => {
            if (item.path) {
              navigate(item.path);
              if (isMobile && onItemClick) onItemClick();
            }
          }}
          className={`w-full flex items-center rounded-lg transition-all duration-200
            ${collapsed ? 'justify-center py-3 px-2' : 'justify-start px-4 py-2.5'}
            ${active ? 'bg-white/20 text-white' : 'text-white/70 hover:text-white hover:bg-white/10'}
          `}
          style={{ paddingLeft: collapsed ? undefined : paddingLeft }}
          title={collapsed ? item.label : ''}
        >
          {getIcon(item.icon)}
          {!collapsed && <span className="ml-3 text-sm font-medium truncate">{item.label}</span>}
        </button>
      </li>
    );
  };

  if (menuItems.length === 0) {
    return null;
  }

  return (
    <div className="flex flex-col h-full" style={{ backgroundColor: '#044f76' }}>
      <div className="flex-1 overflow-y-auto overflow-x-hidden">
        <ul className={`space-y-1 py-4 ${collapsed ? 'px-2' : 'px-3'}`}>
          {menuItems.map((item) => renderMenuItem(item, 0))}
        </ul>
      </div>
    </div>
  );
};

export default Sidebar;