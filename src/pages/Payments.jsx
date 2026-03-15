import React, { useState } from 'react';
import { DollarSign, Clock, CheckCircle2, CreditCard, Filter } from 'lucide-react';

const DEMO_TRANSACTIONS = [
    { id: 'TXN-001', claimId: 'CLM-2025-001', policyNumber: 'POL-20250312-0001', claimAmount: 45000, approvedAmount: 42000, status: 'Paid', paymentDate: '2025-03-10', transactionId: 'NEFT2025031012345' },
    { id: 'TXN-002', claimId: 'CLM-2025-002', policyNumber: 'POL-20250312-0001', claimAmount: 125000, approvedAmount: 110000, status: 'Processing', paymentDate: '—', transactionId: '—' },
    { id: 'TXN-003', claimId: 'CLM-2025-003', policyNumber: 'POL-20250312-0002', claimAmount: 32000, approvedAmount: 0, status: 'Rejected', paymentDate: '—', transactionId: '—' },
    { id: 'TXN-004', claimId: 'CLM-2024-015', policyNumber: 'POL-20250312-0001', claimAmount: 78000, approvedAmount: 75000, status: 'Paid', paymentDate: '2024-12-20', transactionId: 'NEFT2024122098765' },
];

const statusColors = {
    Paid: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    Processing: 'bg-amber-50 text-amber-700 border-amber-200',
    Rejected: 'bg-red-50 text-red-700 border-red-200',
    Pending: 'bg-blue-50 text-blue-700 border-blue-200',
};

const SummaryCard = ({ icon: Icon, label, value, sub, iconColor, iconBg }) => (
    <div className="bg-white rounded-2xl border border-gray-100 p-5 hover:shadow-lg transition-all duration-300">
        <div className="flex items-start justify-between">
            <div>
                <p className="text-sm text-gray-500 font-medium">{label}</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">{value}</p>
                {sub && <p className="text-xs text-gray-400 mt-1">{sub}</p>}
            </div>
            <div className={`${iconBg} p-2.5 rounded-xl`}>
                <Icon size={20} className={iconColor} />
            </div>
        </div>
    </div>
);

const Payments = () => {
    const [filter, setFilter] = useState('ALL');
    const filtered = filter === 'ALL' ? DEMO_TRANSACTIONS : DEMO_TRANSACTIONS.filter(t => t.status === filter);

    const totalClaimed = DEMO_TRANSACTIONS.reduce((s, t) => s + t.claimAmount, 0);
    const totalPaid = DEMO_TRANSACTIONS.filter(t => t.status === 'Paid').reduce((s, t) => s + t.approvedAmount, 0);
    const totalPending = DEMO_TRANSACTIONS.filter(t => t.status === 'Processing').reduce((s, t) => s + t.approvedAmount, 0);

    return (
        <div>
            <div className="mb-6">
                <h1 className="text-2xl font-bold text-gray-900">Payments</h1>
                <p className="text-gray-500 text-sm mt-1">Track your claim payments and transactions</p>
            </div>

            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
                <SummaryCard icon={DollarSign} label="Total Claim Amount" value={`₹${totalClaimed.toLocaleString('en-IN')}`} iconColor="text-purple-600" iconBg="bg-purple-50" />
                <SummaryCard icon={CheckCircle2} label="Paid Amount" value={`₹${totalPaid.toLocaleString('en-IN')}`} sub={`${DEMO_TRANSACTIONS.filter(t => t.status === 'Paid').length} transactions`} iconColor="text-emerald-600" iconBg="bg-emerald-50" />
                <SummaryCard icon={Clock} label="Pending Payment" value={`₹${totalPending.toLocaleString('en-IN')}`} sub="Processing" iconColor="text-amber-600" iconBg="bg-amber-50" />
            </div>

            {/* Transaction Table */}
            <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
                <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
                    <h3 className="font-semibold text-gray-900">Transaction History</h3>
                    <div className="flex items-center gap-2">
                        <Filter size={14} className="text-gray-400" />
                        <select value={filter} onChange={e => setFilter(e.target.value)}
                            className="text-sm border border-gray-200 rounded-lg px-3 py-1.5 bg-white focus:ring-2 focus:ring-purple-400 focus:outline-none">
                            <option value="ALL">All Status</option>
                            <option value="Paid">Paid</option>
                            <option value="Processing">Processing</option>
                            <option value="Rejected">Rejected</option>
                        </select>
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-gray-50">
                            <tr>
                                {['Claim ID', 'Policy #', 'Claim Amount', 'Approved', 'Status', 'Payment Date', 'Transaction ID'].map(h => (
                                    <th key={h} className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">{h}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                            {filtered.map(txn => (
                                <tr key={txn.id} className="hover:bg-purple-50/30 transition-colors">
                                    <td className="px-6 py-4 font-mono text-sm font-medium text-gray-800">{txn.claimId}</td>
                                    <td className="px-6 py-4 font-mono text-sm text-gray-600">{txn.policyNumber}</td>
                                    <td className="px-6 py-4 font-semibold text-gray-900">₹{txn.claimAmount.toLocaleString('en-IN')}</td>
                                    <td className="px-6 py-4 font-semibold text-gray-900">{txn.approvedAmount > 0 ? `₹${txn.approvedAmount.toLocaleString('en-IN')}` : '—'}</td>
                                    <td className="px-6 py-4">
                                        <span className={`px-2.5 py-1 rounded-full text-xs font-bold border ${statusColors[txn.status]}`}>{txn.status}</span>
                                    </td>
                                    <td className="px-6 py-4 text-sm text-gray-500">{txn.paymentDate}</td>
                                    <td className="px-6 py-4 font-mono text-xs text-gray-500">{txn.transactionId}</td>
                                </tr>
                            ))}
                            {filtered.length === 0 && (
                                <tr>
                                    <td colSpan="7" className="py-12 text-center">
                                        <CreditCard size={40} className="mx-auto mb-3 text-gray-200" />
                                        <p className="text-gray-500">No transactions found</p>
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

export default Payments;
