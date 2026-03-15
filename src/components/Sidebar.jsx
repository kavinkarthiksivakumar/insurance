import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
    LayoutDashboard, PlusSquare, FileText, Shield, BarChart3, FolderOpen,
    CreditCard, Bell, HelpCircle, User, ShieldCheck, Landmark, Lock,
    LogOut, ChevronDown, ChevronRight, ShieldAlert
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const NavItem = ({ to, icon: Icon, label, badge }) => (
    <NavLink
        to={to}
        className={({ isActive }) =>
            `flex items-center gap-3 px-4 py-2.5 mx-3 rounded-xl text-sm font-medium transition-all duration-200 group ${
                isActive
                    ? 'bg-purple-50 text-purple-700 shadow-sm'
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
            }`
        }
    >
        <Icon size={18} className="flex-shrink-0" />
        <span className="flex-1">{label}</span>
        {badge && (
            <span className="bg-purple-600 text-white text-xs font-bold px-2 py-0.5 rounded-full min-w-[20px] text-center">
                {badge}
            </span>
        )}
    </NavLink>
);

const SectionHeader = ({ label, expanded, onToggle }) => (
    <button
        onClick={onToggle}
        className="flex items-center justify-between w-full px-6 py-2 text-xs font-semibold text-gray-400 uppercase tracking-wider hover:text-gray-600 transition-colors"
    >
        {label}
        {expanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
    </button>
);

const Sidebar = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [mainExpanded, setMainExpanded] = useState(true);
    const [accountExpanded, setAccountExpanded] = useState(true);

    const isAgent = user?.role === 'AGENT' || user?.role === 'ADMIN';

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <div className="w-64 bg-white h-screen flex flex-col fixed left-0 top-0 border-r border-gray-200 z-30">
            {/* Logo */}
            <div className="px-6 py-5 border-b border-gray-100">
                <div className="flex items-center gap-3">
                    <div className="w-9 h-9 bg-gradient-to-br from-purple-600 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-purple-200">
                        <Shield className="text-white" size={18} />
                    </div>
                    <div>
                        <h1 className="text-lg font-bold text-gray-900 tracking-tight">InsureFlow</h1>
                        <p className="text-[10px] text-gray-400 font-medium -mt-0.5">Claims Management</p>
                    </div>
                </div>
            </div>

            {/* Navigation */}
            <nav className="flex-1 overflow-y-auto py-3">
                <SectionHeader label="Menu" expanded={mainExpanded} onToggle={() => setMainExpanded(!mainExpanded)} />
                {mainExpanded && (
                    <div className="space-y-0.5 mb-2">
                        <NavItem to="/dashboard" icon={LayoutDashboard} label="Dashboard" />
                        {user?.role === 'CUSTOMER' && (
                            <NavItem to="/new-claim" icon={PlusSquare} label="New Claim" />
                        )}
                        <NavItem to="/claims" icon={FileText} label="My Claims" />
                        <NavItem to="/policies" icon={Shield} label="Policies" />
                        <NavItem to="/documents" icon={FolderOpen} label="Documents" />
                        <NavItem to="/payments" icon={CreditCard} label="Payments" />
                        <NavItem to="/notifications" icon={Bell} label="Notifications" badge="3" />
                        <NavItem to="/support" icon={HelpCircle} label="Support" />
                        {isAgent && (
                            <NavItem to="/fraud-analysis" icon={ShieldAlert} label="Fraud Analysis" />
                        )}
                        {user?.role === 'ADMIN' && (
                            <NavItem to="/reports" icon={BarChart3} label="Reports" />
                        )}
                    </div>
                )}

                <div className="mx-5 my-2 border-t border-gray-100" />

                <SectionHeader label="Account" expanded={accountExpanded} onToggle={() => setAccountExpanded(!accountExpanded)} />
                {accountExpanded && (
                    <div className="space-y-0.5 mb-2">
                        <NavItem to="/profile" icon={User} label="Profile" />
                        <NavItem to="/profile/kyc" icon={ShieldCheck} label="KYC Verification" />
                        <NavItem to="/profile/bank" icon={Landmark} label="Bank Details" />
                        <NavItem to="/profile/security" icon={Lock} label="Security Settings" />
                    </div>
                )}
            </nav>

            {/* User Info & Logout */}
            <div className="border-t border-gray-100 p-4">
                <div className="flex items-center gap-3 px-2 mb-3">
                    <div className="w-9 h-9 bg-gradient-to-br from-purple-500 to-indigo-500 rounded-full flex items-center justify-center text-white text-sm font-bold">
                        {(user?.name || user?.email || 'U').charAt(0).toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-gray-900 truncate">{user?.name || user?.email}</p>
                        <p className="text-xs text-gray-400 capitalize">{user?.role?.toLowerCase()}</p>
                    </div>
                </div>
                <button
                    onClick={handleLogout}
                    className="flex items-center gap-2 w-full px-4 py-2 text-sm text-red-600 hover:bg-red-50 rounded-xl transition-colors font-medium"
                >
                    <LogOut size={16} />
                    <span>Logout</span>
                </button>
            </div>
        </div>
    );
};

export default Sidebar;
