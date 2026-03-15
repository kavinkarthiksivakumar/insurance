import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { getAllClaims, getMyClaims, deleteClaim } from '../api/claimsApi';
import { Link } from 'react-router-dom';
import {
    FileText, PlusSquare, Clock, CheckCircle2, XCircle, Shield, DollarSign,
    ArrowUpRight, Trash2, MessageSquare, TrendingUp, Eye
} from 'lucide-react';

const StatusBadge = ({ status }) => {
    const cfg = {
        APPROVED: 'bg-emerald-50 text-emerald-700 border-emerald-200',
        REJECTED: 'bg-red-50 text-red-700 border-red-200',
        SUBMITTED: 'bg-amber-50 text-amber-700 border-amber-200',
        IN_REVIEW: 'bg-blue-50 text-blue-700 border-blue-200',
    };
    return (
        <span className={`px-2.5 py-1 rounded-full text-xs font-bold border ${cfg[status] || 'bg-gray-100 text-gray-600 border-gray-200'}`}>
            {status?.replace('_', ' ')}
        </span>
    );
};

const StatCard = ({ icon: Icon, label, value, sub, color, bgColor, iconBg }) => (
    <div className={`${bgColor} rounded-2xl p-5 border border-gray-100 hover:shadow-lg transition-all duration-300 group`}>
        <div className="flex items-start justify-between">
            <div>
                <p className="text-sm font-medium text-gray-500 mb-1">{label}</p>
                <p className="text-3xl font-bold text-gray-900">{value}</p>
                {sub && <p className="text-xs text-gray-400 mt-1">{sub}</p>}
            </div>
            <div className={`${iconBg} p-2.5 rounded-xl group-hover:scale-110 transition-transform`}>
                <Icon size={20} className={color} />
            </div>
        </div>
    </div>
);

const Dashboard = () => {
    const { user } = useAuth();
    const [stats, setStats] = useState({ total: 0, amount: 0, pending: 0, approved: 0, rejected: 0 });
    const [recentClaims, setRecentClaims] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                let data = user?.role === 'CUSTOMER' ? await getMyClaims() : await getAllClaims();
                if (!Array.isArray(data)) data = [];

                const total = data.length;
                const amount = data.reduce((sum, c) => sum + (c.amount || 0), 0);
                const pending = data.filter(c => c.status === 'SUBMITTED' || c.status === 'IN_REVIEW').length;
                const approved = data.filter(c => c.status === 'APPROVED').length;
                const rejected = data.filter(c => c.status === 'REJECTED').length;

                setStats({ total, amount, pending, approved, rejected });
                setRecentClaims(data.sort((a, b) => new Date(b.submissionDate) - new Date(a.submissionDate)).slice(0, 5));
            } catch {
                setStats({ total: 0, amount: 0, pending: 0, approved: 0, rejected: 0 });
                setRecentClaims([]);
            } finally {
                setLoading(false);
            }
        };
        if (user) fetchData();
    }, [user]);

    if (loading) return (
        <div className="flex items-center justify-center h-64">
            <div className="text-center">
                <div className="animate-spin w-10 h-10 border-4 border-purple-600 border-t-transparent rounded-full mx-auto mb-3" />
                <p className="text-gray-500">Loading dashboard…</p>
            </div>
        </div>
    );

    const chartTotal = stats.approved + stats.pending + stats.rejected || 1;
    const approvedPct = Math.round((stats.approved / chartTotal) * 100);
    const pendingPct = Math.round((stats.pending / chartTotal) * 100);
    const rejectedPct = 100 - approvedPct - pendingPct;

    return (
        <div>
            {/* Greeting */}
            <div className="mb-6">
                <h1 className="text-2xl font-bold text-gray-900">
                    Welcome back, <span className="text-purple-600">{user?.name?.split(' ')[0] || 'User'}</span> 👋
                </h1>
                <p className="text-gray-500 text-sm mt-1">Here's an overview of your insurance activity</p>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4 mb-8">
                <StatCard icon={FileText} label="Your Claims" value={stats.total} color="text-purple-600" bgColor="bg-white" iconBg="bg-purple-50" />
                <StatCard icon={DollarSign} label="Total Amount" value={`₹${stats.amount.toLocaleString('en-IN')}`} color="text-emerald-600" bgColor="bg-white" iconBg="bg-emerald-50" />
                <StatCard icon={Clock} label="Pending" value={stats.pending} color="text-amber-600" bgColor="bg-white" iconBg="bg-amber-50" />
                <StatCard icon={CheckCircle2} label="Approved" value={stats.approved} color="text-green-600" bgColor="bg-white" iconBg="bg-green-50" />
                <StatCard icon={XCircle} label="Rejected" value={stats.rejected} color="text-red-600" bgColor="bg-white" iconBg="bg-red-50" />
                <StatCard icon={Shield} label="Policies" value="1" sub={user?.policyNumber} color="text-indigo-600" bgColor="bg-white" iconBg="bg-indigo-50" />
            </div>

            {/* Chart + Quick Actions Row */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
                {/* Claim Status Chart */}
                <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-100 p-6">
                    <h3 className="text-base font-semibold text-gray-800 mb-4 flex items-center gap-2">
                        <TrendingUp size={18} className="text-purple-600" /> Claim Status Distribution
                    </h3>
                    <div className="flex items-center gap-6">
                        {/* Horizontal Bar Chart */}
                        <div className="flex-1 space-y-4">
                            {[
                                { label: 'Approved', count: stats.approved, pct: approvedPct, color: 'bg-emerald-500', light: 'bg-emerald-50' },
                                { label: 'Pending', count: stats.pending, pct: pendingPct, color: 'bg-amber-500', light: 'bg-amber-50' },
                                { label: 'Rejected', count: stats.rejected, pct: rejectedPct, color: 'bg-red-500', light: 'bg-red-50' },
                            ].map(bar => (
                                <div key={bar.label}>
                                    <div className="flex items-center justify-between mb-1.5">
                                        <span className="text-sm font-medium text-gray-700">{bar.label}</span>
                                        <span className="text-sm font-bold text-gray-900">{bar.count} <span className="text-gray-400 font-normal text-xs">({bar.pct}%)</span></span>
                                    </div>
                                    <div className={`w-full ${bar.light} rounded-full h-3`}>
                                        <div
                                            className={`${bar.color} h-3 rounded-full transition-all duration-700`}
                                            style={{ width: `${bar.pct || 0}%`, minWidth: bar.count > 0 ? '8px' : '0' }}
                                        />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Quick Actions */}
                <div className="bg-white rounded-2xl border border-gray-100 p-6">
                    <h3 className="text-base font-semibold text-gray-800 mb-4">Quick Actions</h3>
                    <div className="space-y-3">
                        {user?.role === 'CUSTOMER' && (
                            <Link to="/new-claim" className="flex items-center gap-3 p-3 bg-purple-50 rounded-xl hover:bg-purple-100 transition-colors group">
                                <div className="w-10 h-10 bg-purple-600 rounded-xl flex items-center justify-center">
                                    <PlusSquare className="text-white" size={18} />
                                </div>
                                <div>
                                    <p className="text-sm font-semibold text-gray-900">File New Claim</p>
                                    <p className="text-xs text-gray-500">Submit a new insurance claim</p>
                                </div>
                                <ArrowUpRight size={16} className="ml-auto text-gray-400 group-hover:text-purple-600 transition-colors" />
                            </Link>
                        )}
                        <Link to="/claims" className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors group">
                            <div className="w-10 h-10 bg-gray-600 rounded-xl flex items-center justify-center">
                                <FileText className="text-white" size={18} />
                            </div>
                            <div>
                                <p className="text-sm font-semibold text-gray-900">View All Claims</p>
                                <p className="text-xs text-gray-500">Track your claim status</p>
                            </div>
                            <ArrowUpRight size={16} className="ml-auto text-gray-400 group-hover:text-gray-600 transition-colors" />
                        </Link>
                        <Link to="/policies" className="flex items-center gap-3 p-3 bg-indigo-50 rounded-xl hover:bg-indigo-100 transition-colors group">
                            <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center">
                                <Shield className="text-white" size={18} />
                            </div>
                            <div>
                                <p className="text-sm font-semibold text-gray-900">My Policies</p>
                                <p className="text-xs text-gray-500">View policy details</p>
                            </div>
                            <ArrowUpRight size={16} className="ml-auto text-gray-400 group-hover:text-indigo-600 transition-colors" />
                        </Link>
                    </div>
                </div>
            </div>

            {/* Recent Claims Table */}
            <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
                <div className="flex items-center justify-between p-6 border-b border-gray-100">
                    <h3 className="text-base font-semibold text-gray-800">Recent Claim Activity</h3>
                    <Link to="/claims" className="text-sm text-purple-600 hover:text-purple-700 font-medium flex items-center gap-1">
                        View All <ArrowUpRight size={14} />
                    </Link>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Policy #</th>
                                <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Claim Type</th>
                                <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Amount</th>
                                <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</th>
                                <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Date</th>
                                <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                            {recentClaims.map(claim => (
                                <React.Fragment key={claim.id}>
                                    <tr className="hover:bg-purple-50/30 transition-colors">
                                        <td className="px-6 py-4 font-mono font-medium text-sm text-gray-800">{claim.policyNumber}</td>
                                        <td className="px-6 py-4 text-sm text-gray-600">{claim.claimType?.name || '—'}</td>
                                        <td className="px-6 py-4 font-semibold text-gray-900">₹{claim.amount?.toLocaleString('en-IN')}</td>
                                        <td className="px-6 py-4"><StatusBadge status={claim.status} /></td>
                                        <td className="px-6 py-4 text-sm text-gray-500">{new Date(claim.submissionDate).toLocaleDateString('en-IN')}</td>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-2">
                                                <Link to="/claims" className="text-purple-600 hover:text-purple-700 p-1.5 hover:bg-purple-50 rounded-lg transition-colors" title="View Details">
                                                    <Eye size={16} />
                                                </Link>
                                                {user?.role === 'CUSTOMER' && (
                                                    <button
                                                        onClick={async () => {
                                                            if (window.confirm('Delete this claim?')) {
                                                                try { await deleteClaim(claim.id); window.location.reload(); }
                                                                catch (e) { alert('Failed: ' + (e.response?.data?.message || e.message)); }
                                                            }
                                                        }}
                                                        className="text-red-500 hover:text-red-700 p-1.5 hover:bg-red-50 rounded-lg transition-colors" title="Delete">
                                                        <Trash2 size={16} />
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                    {claim.agentResponse && (claim.status === 'APPROVED' || claim.status === 'REJECTED') && (
                                        <tr>
                                            <td colSpan="6" className="px-6 py-3">
                                                <div className={`flex items-start gap-3 p-3 rounded-xl border-l-4 ${
                                                    claim.status === 'APPROVED' ? 'bg-emerald-50 border-emerald-500' : 'bg-red-50 border-red-500'
                                                }`}>
                                                    <MessageSquare size={16} className={claim.status === 'APPROVED' ? 'text-emerald-600' : 'text-red-600'} />
                                                    <div>
                                                        <p className="text-xs font-semibold text-gray-700">Agent Response:</p>
                                                        <p className="text-sm text-gray-600">{claim.agentResponse}</p>
                                                    </div>
                                                </div>
                                            </td>
                                        </tr>
                                    )}
                                </React.Fragment>
                            ))}
                            {recentClaims.length === 0 && (
                                <tr>
                                    <td colSpan="6" className="py-16 text-center">
                                        <FileText size={48} className="mx-auto mb-4 text-gray-200" />
                                        <p className="text-gray-500 font-medium mb-1">No claims yet</p>
                                        <p className="text-gray-400 text-sm mb-4">Start by filing your first insurance claim</p>
                                        {user?.role === 'CUSTOMER' && (
                                            <Link to="/new-claim"
                                                className="inline-flex items-center gap-2 px-5 py-2.5 bg-purple-600 text-white rounded-xl font-medium hover:bg-purple-700 transition-colors shadow-sm">
                                                <PlusSquare size={16} /> File New Claim
                                            </Link>
                                        )}
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
