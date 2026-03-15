import React, { useState } from 'react';
import { HelpCircle, ChevronDown, ChevronUp, Send, Phone, Mail, MessageSquare, ExternalLink } from 'lucide-react';

const FAQ_DATA = [
    { q: 'How do I file a new insurance claim?', a: 'Go to "New Claim" from the sidebar or click the "+ File Claim" button in the top navigation. Fill out the claim form with your policy number, claim type, amount, and description along with any supporting documents.' },
    { q: 'How long does it take for a claim to be processed?', a: 'Typically, claims are reviewed within 3-5 business days. Complex claims may take up to 15 business days. You\'ll receive notifications at each stage of the process.' },
    { q: 'What documents do I need for a health insurance claim?', a: 'You\'ll need: Medical bills/invoices, Discharge summary from the hospital, Doctor\'s prescription, and any diagnostic reports. Upload these under the Documents section.' },
    { q: 'How do I check my claim status?', a: 'Navigate to "My Claims" from the sidebar to view all your claims and their current status (Submitted, In Review, Approved, or Rejected).' },
    { q: 'When will I receive the payment after claim approval?', a: 'Once a claim is approved, payment is typically processed within 5-7 business days to your registered bank account. You can track payment status under the Payments section.' },
    { q: 'How do I update my bank details?', a: 'Go to Profile → Bank Details from the sidebar menu. You can update your bank account number, IFSC code, and account holder name. A cancelled cheque may be required for verification.' },
    { q: 'What is KYC verification and why is it needed?', a: 'KYC (Know Your Customer) verification is a mandatory process to verify your identity. It involves submitting your Aadhaar card, PAN card, and a profile photo. KYC must be completed before claims can be processed.' },
];

const Support = () => {
    const [openFaq, setOpenFaq] = useState(null);
    const [ticketForm, setTicketForm] = useState({ subject: '', category: '', message: '' });
    const [ticketSubmitted, setTicketSubmitted] = useState(false);

    const handleTicketSubmit = (e) => {
        e.preventDefault();
        setTicketSubmitted(true);
        setTicketForm({ subject: '', category: '', message: '' });
        setTimeout(() => setTicketSubmitted(false), 5000);
    };

    return (
        <div>
            <div className="mb-6">
                <h1 className="text-2xl font-bold text-gray-900">Help & Support</h1>
                <p className="text-gray-500 text-sm mt-1">Find answers or reach out to our team</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* FAQ Section - 2 cols */}
                <div className="lg:col-span-2">
                    <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
                        <div className="px-6 py-4 border-b border-gray-100">
                            <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                                <HelpCircle size={18} className="text-purple-600" /> Frequently Asked Questions
                            </h3>
                        </div>
                        <div className="divide-y divide-gray-50">
                            {FAQ_DATA.map((faq, i) => (
                                <div key={i}>
                                    <button onClick={() => setOpenFaq(openFaq === i ? null : i)}
                                        className="flex items-center justify-between w-full px-6 py-4 text-left hover:bg-gray-50/50 transition-colors">
                                        <span className={`text-sm font-medium ${openFaq === i ? 'text-purple-700' : 'text-gray-800'}`}>{faq.q}</span>
                                        {openFaq === i ? <ChevronUp size={16} className="text-purple-600 flex-shrink-0" /> : <ChevronDown size={16} className="text-gray-400 flex-shrink-0" />}
                                    </button>
                                    {openFaq === i && (
                                        <div className="px-6 pb-4">
                                            <p className="text-sm text-gray-600 bg-purple-50/50 p-4 rounded-xl border border-purple-100">{faq.a}</p>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Contact + Ticket - 1 col */}
                <div className="space-y-6">
                    {/* Contact Info */}
                    <div className="bg-white rounded-2xl border border-gray-100 p-6">
                        <h3 className="font-semibold text-gray-900 mb-4">Contact Support</h3>
                        <div className="space-y-4">
                            <a href="mailto:support@insureflow.com" className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl hover:bg-purple-50 transition-colors group">
                                <div className="w-10 h-10 bg-purple-100 rounded-xl flex items-center justify-center">
                                    <Mail size={18} className="text-purple-600" />
                                </div>
                                <div>
                                    <p className="text-sm font-medium text-gray-900">Email Us</p>
                                    <p className="text-xs text-gray-500">support@insureflow.com</p>
                                </div>
                                <ExternalLink size={14} className="ml-auto text-gray-400 group-hover:text-purple-600" />
                            </a>
                            <a href="tel:+911800123456" className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl hover:bg-purple-50 transition-colors group">
                                <div className="w-10 h-10 bg-emerald-100 rounded-xl flex items-center justify-center">
                                    <Phone size={18} className="text-emerald-600" />
                                </div>
                                <div>
                                    <p className="text-sm font-medium text-gray-900">Call Us</p>
                                    <p className="text-xs text-gray-500">1800-123-456 (Toll Free)</p>
                                </div>
                                <ExternalLink size={14} className="ml-auto text-gray-400 group-hover:text-emerald-600" />
                            </a>
                            <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                                <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center">
                                    <MessageSquare size={18} className="text-blue-600" />
                                </div>
                                <div>
                                    <p className="text-sm font-medium text-gray-900">Live Chat</p>
                                    <p className="text-xs text-gray-500">Mon–Sat, 9AM–6PM IST</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Raise Ticket */}
                    <div className="bg-white rounded-2xl border border-gray-100 p-6">
                        <h3 className="font-semibold text-gray-900 mb-4">Raise Support Ticket</h3>
                        {ticketSubmitted ? (
                            <div className="bg-emerald-50 border border-emerald-200 text-emerald-700 px-4 py-3 rounded-xl text-sm">
                                ✅ Ticket submitted! Our team will respond within 24 hours.
                            </div>
                        ) : (
                            <form onSubmit={handleTicketSubmit} className="space-y-3">
                                <input type="text" placeholder="Subject" required
                                    value={ticketForm.subject} onChange={e => setTicketForm(p => ({...p, subject: e.target.value}))}
                                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-purple-500 focus:outline-none focus:border-transparent" />
                                <select required value={ticketForm.category} onChange={e => setTicketForm(p => ({...p, category: e.target.value}))}
                                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-purple-500 focus:outline-none focus:border-transparent bg-white">
                                    <option value="">Select Category</option>
                                    <option value="claim">Claim Issue</option>
                                    <option value="payment">Payment Issue</option>
                                    <option value="policy">Policy Query</option>
                                    <option value="kyc">KYC / Documents</option>
                                    <option value="other">Other</option>
                                </select>
                                <textarea placeholder="Describe your issue..." required rows="4"
                                    value={ticketForm.message} onChange={e => setTicketForm(p => ({...p, message: e.target.value}))}
                                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-purple-500 focus:outline-none focus:border-transparent resize-none" />
                                <button type="submit"
                                    className="w-full flex items-center justify-center gap-2 py-2.5 bg-purple-600 text-white rounded-xl text-sm font-semibold hover:bg-purple-700 transition-colors">
                                    <Send size={14} /> Submit Ticket
                                </button>
                            </form>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Support;
