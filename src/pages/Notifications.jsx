import React, { useState } from 'react';
import { Bell, FileText, CheckCircle2, DollarSign, AlertCircle, Clock, Eye } from 'lucide-react';

const DEMO_NOTIFICATIONS = [
    { id: 1, type: 'submitted', title: 'Claim Submitted Successfully', message: 'Your health insurance claim CLM-2025-001 has been submitted for review.', time: '2 hours ago', read: false },
    { id: 2, type: 'review', title: 'Claim Under Review', message: 'Your claim CLM-2025-001 is now being reviewed by our assessment team.', time: '1 day ago', read: false },
    { id: 3, type: 'approved', title: 'Claim Approved', message: 'Your motor insurance claim CLM-2024-015 has been approved. Amount: ₹75,000.', time: '3 days ago', read: false },
    { id: 4, type: 'payment', title: 'Payment Released', message: 'Payment of ₹75,000 has been credited to your bank account ending ****4321.', time: '3 days ago', read: true },
    { id: 5, type: 'document', title: 'Document Required', message: 'Please upload your PAN card to complete KYC verification.', time: '5 days ago', read: true },
    { id: 6, type: 'submitted', title: 'New Claim Filed', message: 'Your health insurance claim CLM-2025-002 for ₹1,25,000 has been filed.', time: '1 week ago', read: true },
    { id: 7, type: 'review', title: 'Additional Documents Needed', message: 'Please submit discharge summary for claim CLM-2025-002.', time: '1 week ago', read: true },
];

const typeConfig = {
    submitted: { icon: FileText, color: 'text-blue-600', bg: 'bg-blue-50' },
    review: { icon: Clock, color: 'text-amber-600', bg: 'bg-amber-50' },
    approved: { icon: CheckCircle2, color: 'text-emerald-600', bg: 'bg-emerald-50' },
    payment: { icon: DollarSign, color: 'text-purple-600', bg: 'bg-purple-50' },
    document: { icon: AlertCircle, color: 'text-red-600', bg: 'bg-red-50' },
};

const Notifications = () => {
    const [filter, setFilter] = useState('all');
    const [notifications, setNotifications] = useState(DEMO_NOTIFICATIONS);

    const filtered = filter === 'all' ? notifications :
        filter === 'unread' ? notifications.filter(n => !n.read) :
        notifications.filter(n => ['submitted', 'review', 'approved'].includes(n.type));

    const unreadCount = notifications.filter(n => !n.read).length;

    const markAsRead = (id) => {
        setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
    };

    const markAllRead = () => {
        setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    };

    return (
        <div>
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Notifications</h1>
                    <p className="text-gray-500 text-sm mt-1">{unreadCount} unread notification{unreadCount !== 1 ? 's' : ''}</p>
                </div>
                {unreadCount > 0 && (
                    <button onClick={markAllRead}
                        className="flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-purple-600 bg-purple-50 rounded-xl hover:bg-purple-100 transition-colors">
                        <Eye size={14} /> Mark all as read
                    </button>
                )}
            </div>

            {/* Filters */}
            <div className="flex gap-2 mb-6">
                {[
                    { key: 'all', label: 'All', count: notifications.length },
                    { key: 'unread', label: 'Unread', count: unreadCount },
                    { key: 'claims', label: 'Claim Updates', count: notifications.filter(n => ['submitted', 'review', 'approved'].includes(n.type)).length },
                ].map(f => (
                    <button key={f.key} onClick={() => setFilter(f.key)}
                        className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                            filter === f.key ? 'bg-purple-600 text-white shadow-sm' : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
                        }`}>
                        {f.label} <span className="ml-1 text-xs opacity-70">({f.count})</span>
                    </button>
                ))}
            </div>

            {/* Notification List */}
            <div className="space-y-3">
                {filtered.map(notif => {
                    const cfg = typeConfig[notif.type] || typeConfig.submitted;
                    const Icon = cfg.icon;

                    return (
                        <div key={notif.id}
                            onClick={() => markAsRead(notif.id)}
                            className={`bg-white rounded-2xl border p-5 cursor-pointer transition-all duration-200 hover:shadow-md ${
                                notif.read ? 'border-gray-100' : 'border-purple-200 bg-purple-50/30'
                            }`}>
                            <div className="flex items-start gap-4">
                                <div className={`${cfg.bg} p-2.5 rounded-xl flex-shrink-0`}>
                                    <Icon size={18} className={cfg.color} />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-start justify-between gap-3">
                                        <div>
                                            <p className={`text-sm font-semibold ${notif.read ? 'text-gray-700' : 'text-gray-900'}`}>
                                                {notif.title}
                                                {!notif.read && <span className="ml-2 w-2 h-2 bg-purple-600 rounded-full inline-block" />}
                                            </p>
                                            <p className="text-sm text-gray-500 mt-1">{notif.message}</p>
                                        </div>
                                        <span className="text-xs text-gray-400 whitespace-nowrap flex-shrink-0">{notif.time}</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    );
                })}

                {filtered.length === 0 && (
                    <div className="bg-white rounded-2xl border border-gray-100 py-16 text-center">
                        <Bell size={40} className="mx-auto mb-3 text-gray-200" />
                        <p className="text-gray-500 font-medium">No notifications</p>
                        <p className="text-gray-400 text-sm mt-1">You're all caught up!</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Notifications;
