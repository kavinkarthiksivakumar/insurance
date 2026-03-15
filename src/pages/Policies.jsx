import React from 'react';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import { Shield, Calendar, Download, ArrowUpRight, AlertCircle } from 'lucide-react';

const DEMO_POLICIES = [
    {
        id: 1, number: 'POL-20250312-0001', type: 'Health Insurance', coverage: 500000,
        status: 'Active', startDate: '2025-01-15', expiryDate: '2026-01-15',
        description: 'Comprehensive health coverage including hospitalization, daycare procedures, and preventive health check-ups.'
    },
    {
        id: 2, number: 'POL-20250312-0002', type: 'Motor Insurance', coverage: 200000,
        status: 'Active', startDate: '2025-03-01', expiryDate: '2026-03-01',
        description: 'Third-party liability and own damage cover for your registered vehicle.'
    },
    {
        id: 3, number: 'POL-20250312-0003', type: 'Life Insurance', coverage: 2500000,
        status: 'Expired', startDate: '2023-06-10', expiryDate: '2025-06-10',
        description: 'Term life insurance providing financial protection for your family.'
    },
];

const statusColors = {
    Active: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    Expired: 'bg-red-50 text-red-700 border-red-200',
    Pending: 'bg-amber-50 text-amber-700 border-amber-200',
};

const Policies = () => {
    const { user } = useAuth();

    // Replace first policy number with user's actual policy
    const policies = DEMO_POLICIES.map((p, i) =>
        i === 0 && user?.policyNumber ? { ...p, number: user.policyNumber } : p
    );

    return (
        <div>
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">My Policies</h1>
                    <p className="text-gray-500 text-sm mt-1">Manage and view your insurance policies</p>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
                {policies.map(policy => (
                    <div key={policy.id} className="bg-white rounded-2xl border border-gray-100 overflow-hidden hover:shadow-lg transition-all duration-300 group">
                        {/* Card Header */}
                        <div className="bg-gradient-to-r from-purple-600 to-indigo-600 p-5">
                            <div className="flex items-start justify-between">
                                <div>
                                    <p className="text-purple-100 text-xs font-medium uppercase tracking-wider">Policy Number</p>
                                    <p className="text-white font-mono font-bold text-sm mt-1">{policy.number}</p>
                                </div>
                                <span className={`px-2.5 py-1 rounded-full text-xs font-bold border ${statusColors[policy.status]}`}>
                                    {policy.status}
                                </span>
                            </div>
                        </div>

                        <div className="p-5">
                            <div className="flex items-center gap-2 mb-3">
                                <Shield size={16} className="text-purple-600" />
                                <h3 className="font-semibold text-gray-900">{policy.type}</h3>
                            </div>
                            <p className="text-sm text-gray-500 mb-4 line-clamp-2">{policy.description}</p>

                            {/* Details */}
                            <div className="space-y-2 mb-5">
                                <div className="flex items-center justify-between text-sm">
                                    <span className="text-gray-500">Coverage Amount</span>
                                    <span className="font-bold text-gray-900">₹{policy.coverage.toLocaleString('en-IN')}</span>
                                </div>
                                <div className="flex items-center justify-between text-sm">
                                    <span className="text-gray-500 flex items-center gap-1"><Calendar size={13} /> Start Date</span>
                                    <span className="text-gray-700">{new Date(policy.startDate).toLocaleDateString('en-IN')}</span>
                                </div>
                                <div className="flex items-center justify-between text-sm">
                                    <span className="text-gray-500 flex items-center gap-1"><Calendar size={13} /> Expiry Date</span>
                                    <span className="text-gray-700">{new Date(policy.expiryDate).toLocaleDateString('en-IN')}</span>
                                </div>
                            </div>

                            {/* Actions */}
                            <div className="flex gap-2">
                                <button className="flex-1 flex items-center justify-center gap-1.5 py-2 text-sm font-medium text-purple-600 bg-purple-50 rounded-xl hover:bg-purple-100 transition-colors">
                                    <ArrowUpRight size={14} /> View
                                </button>
                                <button className="flex-1 flex items-center justify-center gap-1.5 py-2 text-sm font-medium text-gray-600 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors">
                                    <Download size={14} /> Download
                                </button>
                                {policy.status === 'Active' && user?.role === 'CUSTOMER' && (
                                    <Link to="/new-claim" className="flex-1 flex items-center justify-center gap-1.5 py-2 text-sm font-medium text-white bg-purple-600 rounded-xl hover:bg-purple-700 transition-colors">
                                        Raise Claim
                                    </Link>
                                )}
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Info Banner */}
            <div className="mt-6 flex items-start gap-3 p-4 bg-blue-50 rounded-xl border border-blue-100">
                <AlertCircle size={18} className="text-blue-600 flex-shrink-0 mt-0.5" />
                <div>
                    <p className="text-sm font-medium text-blue-800">Policy Information</p>
                    <p className="text-xs text-blue-600 mt-0.5">Your policies are auto-generated upon registration. Contact support for policy upgrades or renewals.</p>
                </div>
            </div>
        </div>
    );
};

export default Policies;
