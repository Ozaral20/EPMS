
import { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Header from '../components/Header';
import Sidebar from '../components/Sidebar';

const DashboardLayout = () => {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const location = useLocation();
  
  const isProfilePage = location.pathname === '/profile';
  
  // Toggle sidebar collapse/expand
  const toggleSidebar = () => {
    setSidebarCollapsed(!sidebarCollapsed);
  };
  
  return (
    <div className="h-screen w-full flex flex-col overflow-hidden">
      <Header 
        onMenuClick={() => setMobileSidebarOpen(true)} 
        onLogoClick={toggleSidebar}
      />
      
      <div className="flex flex-1 overflow-hidden">
        {/* Desktop Sidebar */}
        <aside 
          className={`hidden lg:block h-full transition-all duration-300 ease-in-out z-30
            ${sidebarCollapsed ? 'w-20' : 'w-64'}`}
          style={{ backgroundColor: '#044f76' }}
        >
          <Sidebar collapsed={sidebarCollapsed} />
        </aside>
        
        {/* Main Content Area */}
        <main className="flex-1 h-full overflow-y-auto bg-gray-50">
          <div className={isProfilePage ? '' : 'p-6'}>
            <Outlet />
          </div>
        </main>
        
        {/* Mobile Sidebar */}
        {mobileSidebarOpen && (
          <>
            <div 
              className="fixed inset-0 bg-black/50 z-40 lg:hidden animate-fadeIn" 
              onClick={() => setMobileSidebarOpen(false)} 
            />
            <div 
              className="fixed left-0 top-0 h-full w-64 z-50 lg:hidden animate-slideIn"
              style={{ backgroundColor: '#044f76' }}
            >
              <Sidebar isMobile onItemClick={() => setMobileSidebarOpen(false)} />
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default DashboardLayout;