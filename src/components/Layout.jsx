import React from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import Header from './Header';

const Layout = () => {
    const location = useLocation();

    const getTitle = (pathname) => {
        if (pathname.includes('/dashboard')) return 'Dashboard';
        if (pathname.includes('/new-claim')) return 'File New Claim';
        if (pathname.includes('/claims')) return 'My Claims';
        if (pathname.includes('/policies')) return 'Policies';
        if (pathname.includes('/documents')) return 'Documents';
        if (pathname.includes('/payments')) return 'Payments';
        if (pathname.includes('/notifications')) return 'Notifications';
        if (pathname.includes('/support')) return 'Help & Support';
        if (pathname.includes('/profile/kyc')) return 'KYC Verification';
        if (pathname.includes('/profile/bank')) return 'Bank Details';
        if (pathname.includes('/profile/security')) return 'Security Settings';
        if (pathname.includes('/profile')) return 'My Profile';
        if (pathname.includes('/fraud-analysis')) return 'Fraud Analysis';
        if (pathname.includes('/reports')) return 'Reports';
        return 'InsureFlow';
    };

    return (
        <div className="flex min-h-screen bg-gray-50">
            <Sidebar />
            <div className="flex-1 ml-64 flex flex-col">
                <Header title={getTitle(location.pathname)} />
                <main className="flex-1 p-8 overflow-y-auto">
                    <Outlet />
                </main>
            </div>
        </div>
    );
};

export default Layout;
