import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useLocation } from 'react-router-dom';
import { User, ShieldCheck, Landmark, Lock, Eye, EyeOff, CheckCircle2, Clock, AlertCircle, Save } from 'lucide-react';

const TAB_CONFIG = [
    { key: 'profile', path: '/profile', label: 'Profile', icon: User },
    { key: 'kyc', path: '/profile/kyc', label: 'KYC Verification', icon: ShieldCheck },
    { key: 'bank', path: '/profile/bank', label: 'Bank Details', icon: Landmark },
    { key: 'security', path: '/profile/security', label: 'Security', icon: Lock },
];

const inputClass = "w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-purple-500 focus:outline-none focus:border-transparent bg-white";
const labelClass = "block text-sm font-medium text-gray-700 mb-1.5";

const ProfilePage = () => {
    const { user } = useAuth();
    const location = useLocation();

    const getActiveTab = () => {
        if (location.pathname.includes('/profile/kyc')) return 'kyc';
        if (location.pathname.includes('/profile/bank')) return 'bank';
        if (location.pathname.includes('/profile/security')) return 'security';
        return 'profile';
    };
    const [activeTab, setActiveTab] = useState(getActiveTab());
    const [saved, setSaved] = useState(false);
    const [showOld, setShowOld] = useState(false);
    const [showNew, setShowNew] = useState(false);

    const handleSave = () => {
        setSaved(true);
        setTimeout(() => setSaved(false), 3000);
    };

    return (
        <div>
            {/* Tab Navigation */}
            <div className="flex gap-2 mb-6 bg-white rounded-2xl border border-gray-100 p-1.5 overflow-x-auto">
                {TAB_CONFIG.map(tab => (
                    <button key={tab.key} onClick={() => setActiveTab(tab.key)}
                        className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all whitespace-nowrap ${
                            activeTab === tab.key ? 'bg-purple-600 text-white shadow-sm' : 'text-gray-600 hover:bg-gray-50'
                        }`}>
                        <tab.icon size={16} /> {tab.label}
                    </button>
                ))}
            </div>

            {saved && (
                <div className="mb-4 bg-emerald-50 border border-emerald-200 text-emerald-700 px-4 py-3 rounded-xl text-sm flex items-center gap-2">
                    <CheckCircle2 size={16} /> Changes saved successfully!
                </div>
            )}

            {/* Profile Tab */}
            {activeTab === 'profile' && (
                <div className="bg-white rounded-2xl border border-gray-100 p-6">
                    <div className="flex items-center gap-4 mb-6 pb-6 border-b border-gray-100">
                        <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-indigo-500 rounded-full flex items-center justify-center text-white text-2xl font-bold">
                            {(user?.name || 'U').charAt(0).toUpperCase()}
                        </div>
                        <div>
                            <h2 className="text-lg font-bold text-gray-900">{user?.name || 'Customer'}</h2>
                            <p className="text-sm text-gray-500">{user?.email}</p>
                            {user?.policyNumber && <p className="text-xs font-mono text-purple-600 mt-0.5">{user.policyNumber}</p>}
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div><label className={labelClass}>Full Name</label><input type="text" defaultValue={user?.name || ''} className={inputClass} /></div>
                        <div><label className={labelClass}>Email</label><input type="email" defaultValue={user?.email || ''} className={inputClass} disabled /></div>
                        <div><label className={labelClass}>Phone Number</label><input type="text" defaultValue="+91 XXXXXXXXXX" className={inputClass} /></div>
                        <div><label className={labelClass}>Date of Birth</label><input type="date" className={inputClass} /></div>
                        <div className="md:col-span-2"><label className={labelClass}>Address</label><input type="text" placeholder="Your address" className={inputClass} /></div>
                        <div><label className={labelClass}>City</label><input type="text" placeholder="City" className={inputClass} /></div>
                        <div><label className={labelClass}>State</label><input type="text" placeholder="State" className={inputClass} /></div>
                        <div><label className={labelClass}>PIN Code</label><input type="text" placeholder="PIN Code" className={inputClass} /></div>
                        <div><label className={labelClass}>Gender</label>
                            <select className={inputClass}><option value="">Select</option><option>Male</option><option>Female</option><option>Other</option></select>
                        </div>
                    </div>
                    <button onClick={handleSave} className="mt-6 flex items-center gap-2 px-6 py-2.5 bg-purple-600 text-white rounded-xl text-sm font-semibold hover:bg-purple-700 transition-colors">
                        <Save size={14} /> Save Changes
                    </button>
                </div>
            )}

            {/* KYC Tab */}
            {activeTab === 'kyc' && (
                <div className="bg-white rounded-2xl border border-gray-100 p-6">
                    <div className="flex items-center justify-between mb-6">
                        <h3 className="font-semibold text-gray-900">KYC Verification Status</h3>
                        <span className="flex items-center gap-1.5 px-3 py-1 bg-amber-50 text-amber-700 border border-amber-200 rounded-full text-xs font-bold">
                            <Clock size={12} /> Pending Verification
                        </span>
                    </div>

                    <div className="space-y-4">
                        {[
                            { label: 'Aadhaar Card', status: 'verified', detail: 'XXXX XXXX 9012' },
                            { label: 'PAN Card', status: 'pending', detail: 'Upload required' },
                            { label: 'Profile Photo', status: 'uploaded', detail: 'Awaiting verification' },
                        ].map((doc, i) => (
                            <div key={i} className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                                <div className="flex items-center gap-3">
                                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                                        doc.status === 'verified' ? 'bg-emerald-100' : doc.status === 'uploaded' ? 'bg-blue-100' : 'bg-amber-100'
                                    }`}>
                                        {doc.status === 'verified' ? <CheckCircle2 size={18} className="text-emerald-600" /> :
                                         doc.status === 'uploaded' ? <Clock size={18} className="text-blue-600" /> :
                                         <AlertCircle size={18} className="text-amber-600" />}
                                    </div>
                                    <div>
                                        <p className="text-sm font-medium text-gray-900">{doc.label}</p>
                                        <p className="text-xs text-gray-500">{doc.detail}</p>
                                    </div>
                                </div>
                                <span className={`px-2.5 py-1 rounded-full text-xs font-bold border ${
                                    doc.status === 'verified' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' :
                                    doc.status === 'uploaded' ? 'bg-blue-50 text-blue-700 border-blue-200' :
                                    'bg-amber-50 text-amber-700 border-amber-200'
                                }`}>
                                    {doc.status === 'verified' ? 'Verified' : doc.status === 'uploaded' ? 'Uploaded' : 'Pending'}
                                </span>
                            </div>
                        ))}
                    </div>
                    <p className="text-xs text-gray-400 mt-4">Complete all KYC documents to enable claim processing. Visit the Documents page to upload.</p>
                </div>
            )}

            {/* Bank Tab */}
            {activeTab === 'bank' && (
                <div className="bg-white rounded-2xl border border-gray-100 p-6">
                    <h3 className="font-semibold text-gray-900 mb-6">Bank Account Details</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div><label className={labelClass}>Account Holder Name</label><input type="text" placeholder="Name as on bank account" className={inputClass} /></div>
                        <div><label className={labelClass}>Bank Name</label><input type="text" placeholder="e.g. State Bank of India" className={inputClass} /></div>
                        <div><label className={labelClass}>Account Number</label><input type="text" placeholder="Enter account number" className={inputClass} inputMode="numeric" /></div>
                        <div><label className={labelClass}>Confirm Account Number</label><input type="text" placeholder="Re-enter account number" className={inputClass} inputMode="numeric" /></div>
                        <div><label className={labelClass}>IFSC Code</label><input type="text" placeholder="e.g. SBIN0001234" className={inputClass} /></div>
                        <div><label className={labelClass}>Account Type</label>
                            <select className={inputClass}><option value="">Select</option><option>Savings</option><option>Current</option></select>
                        </div>
                    </div>
                    <div className="mt-4 p-3 bg-blue-50 rounded-xl border border-blue-100 text-xs text-blue-700">
                        💡 Ensure your bank details are correct. Claim payouts will be credited to this account.
                    </div>
                    <button onClick={handleSave} className="mt-6 flex items-center gap-2 px-6 py-2.5 bg-purple-600 text-white rounded-xl text-sm font-semibold hover:bg-purple-700 transition-colors">
                        <Save size={14} /> Save Bank Details
                    </button>
                </div>
            )}

            {/* Security Tab */}
            {activeTab === 'security' && (
                <div className="space-y-6">
                    <div className="bg-white rounded-2xl border border-gray-100 p-6">
                        <h3 className="font-semibold text-gray-900 mb-6">Change Password</h3>
                        <div className="space-y-4 max-w-md">
                            <div>
                                <label className={labelClass}>Current Password</label>
                                <div className="relative">
                                    <input type={showOld ? 'text' : 'password'} placeholder="••••••••" className={inputClass + " pr-10"} />
                                    <button type="button" onClick={() => setShowOld(!showOld)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
                                        {showOld ? <EyeOff size={16} /> : <Eye size={16} />}
                                    </button>
                                </div>
                            </div>
                            <div>
                                <label className={labelClass}>New Password</label>
                                <div className="relative">
                                    <input type={showNew ? 'text' : 'password'} placeholder="••••••••" className={inputClass + " pr-10"} />
                                    <button type="button" onClick={() => setShowNew(!showNew)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
                                        {showNew ? <EyeOff size={16} /> : <Eye size={16} />}
                                    </button>
                                </div>
                            </div>
                            <div>
                                <label className={labelClass}>Confirm New Password</label>
                                <input type="password" placeholder="••••••••" className={inputClass} />
                            </div>
                        </div>
                        <button onClick={handleSave} className="mt-6 flex items-center gap-2 px-6 py-2.5 bg-purple-600 text-white rounded-xl text-sm font-semibold hover:bg-purple-700 transition-colors">
                            <Lock size={14} /> Update Password
                        </button>
                    </div>

                    <div className="bg-white rounded-2xl border border-gray-100 p-6">
                        <h3 className="font-semibold text-gray-900 mb-4">Login Sessions</h3>
                        <div className="space-y-3">
                            <div className="flex items-center justify-between p-3 bg-emerald-50 rounded-xl border border-emerald-100">
                                <div>
                                    <p className="text-sm font-medium text-gray-900">Current Session</p>
                                    <p className="text-xs text-gray-500">Windows • Chrome • Active now</p>
                                </div>
                                <span className="text-xs font-bold text-emerald-700">Active</span>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ProfilePage;
