// pages/PipPage.tsx
import { Navigate } from 'react-router-dom';

const PipPage = () => {
    // Redirect to All PIPs by default
    return <Navigate to="/pip/all" replace />;
};

export default PipPage;
