// layouts/GuestLayout.tsx
import { Outlet } from 'react-router-dom';

const GuestLayout = () => {
  return (
    <div className="min-h-screen" style={{ backgroundColor: '#cfe3ec' }}>
      <Outlet />
    </div>
  );
};

export default GuestLayout;