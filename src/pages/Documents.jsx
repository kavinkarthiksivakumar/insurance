import React, { useState, useRef, useCallback } from 'react';
import { Upload, X, CheckCircle2, Clock, AlertCircle, FileText, Image, Eye } from 'lucide-react';

const DOC_SECTIONS = [
    {
        title: 'KYC Documents',
        description: 'Identity verification documents',
        docs: [
            { id: 'aadhaar', name: 'Aadhaar Card', status: 'verified', required: true },
            { id: 'pan', name: 'PAN Card', status: 'pending', required: true },
            { id: 'photo', name: 'Profile Photo', status: 'uploaded', required: true },
        ],
    },
    {
        title: 'Claim Documents',
        description: 'Supporting documents for your claims',
        docs: [
            { id: 'medical_bills', name: 'Medical Bills / Invoices', status: 'not_uploaded', required: false },
            { id: 'fir', name: 'FIR Copy', status: 'not_uploaded', required: false },
            { id: 'damage_photos', name: 'Damage Photos', status: 'not_uploaded', required: false },
            { id: 'discharge_summary', name: 'Discharge Summary', status: 'not_uploaded', required: false },
        ],
    },
    {
        title: 'Bank Documents',
        description: 'Documents for claim payouts',
        docs: [
            { id: 'cancelled_cheque', name: 'Cancelled Cheque', status: 'uploaded', required: true },
            { id: 'bank_statement', name: 'Bank Statement', status: 'not_uploaded', required: false },
        ],
    },
];

const statusConfig = {
    verified: { label: 'Verified', color: 'bg-emerald-50 text-emerald-700 border-emerald-200', icon: CheckCircle2 },
    uploaded: { label: 'Uploaded', color: 'bg-blue-50 text-blue-700 border-blue-200', icon: FileText },
    pending: { label: 'Pending', color: 'bg-amber-50 text-amber-700 border-amber-200', icon: Clock },
    not_uploaded: { label: 'Not Uploaded', color: 'bg-gray-50 text-gray-500 border-gray-200', icon: AlertCircle },
};

const DropZone = ({ docId, onUpload }) => {
    const [dragOver, setDragOver] = useState(false);
    const inputRef = useRef();

    const handleDrop = useCallback((e) => {
        e.preventDefault();
        setDragOver(false);
        if (e.dataTransfer.files[0]) onUpload(docId, e.dataTransfer.files[0]);
    }, [docId, onUpload]);

    return (
        <div
            onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
            onDragLeave={() => setDragOver(false)}
            onDrop={handleDrop}
            onClick={() => inputRef.current?.click()}
            className={`flex items-center gap-3 p-3 border-2 border-dashed rounded-xl cursor-pointer transition-all ${
                dragOver ? 'border-purple-500 bg-purple-50' : 'border-gray-200 hover:border-purple-400 hover:bg-purple-50/30'
            }`}
        >
            <Upload size={18} className="text-gray-400" />
            <span className="text-sm text-gray-500">Drop file or <span className="text-purple-600 font-medium">browse</span></span>
            <input ref={inputRef} type="file" accept="image/*,.pdf" className="hidden"
                onChange={(e) => e.target.files[0] && onUpload(docId, e.target.files[0])} />
        </div>
    );
};

const Documents = () => {
    const [sections, setSections] = useState(DOC_SECTIONS);
    const [uploadedFiles, setUploadedFiles] = useState({});
    const [previewFile, setPreviewFile] = useState(null);

    const handleUpload = (docId, file) => {
        setUploadedFiles(prev => ({ ...prev, [docId]: file }));
        // Update status to uploaded
        setSections(prev => prev.map(section => ({
            ...section,
            docs: section.docs.map(doc =>
                doc.id === docId ? { ...doc, status: 'uploaded' } : doc
            ),
        })));
    };

    const removeFile = (docId) => {
        setUploadedFiles(prev => {
            const next = { ...prev };
            delete next[docId];
            return next;
        });
        setSections(prev => prev.map(section => ({
            ...section,
            docs: section.docs.map(doc =>
                doc.id === docId ? { ...doc, status: 'not_uploaded' } : doc
            ),
        })));
    };

    const totalDocs = sections.reduce((sum, s) => sum + s.docs.length, 0);
    const uploadedCount = sections.reduce((sum, s) => sum + s.docs.filter(d => d.status !== 'not_uploaded').length, 0);

    return (
        <div>
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Documents</h1>
                    <p className="text-gray-500 text-sm mt-1">Manage your identity and claim documents</p>
                </div>
                <div className="bg-white border border-gray-200 rounded-xl px-4 py-2 text-sm">
                    <span className="text-gray-500">Progress: </span>
                    <span className="font-bold text-purple-600">{uploadedCount}/{totalDocs}</span>
                </div>
            </div>

            {/* Progress Bar */}
            <div className="bg-white rounded-2xl border border-gray-100 p-5 mb-6">
                <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-gray-700">Document Completion</span>
                    <span className="text-sm font-bold text-purple-600">{Math.round((uploadedCount / totalDocs) * 100)}%</span>
                </div>
                <div className="w-full bg-gray-100 rounded-full h-2.5">
                    <div className="bg-gradient-to-r from-purple-600 to-indigo-600 h-2.5 rounded-full transition-all duration-500"
                        style={{ width: `${(uploadedCount / totalDocs) * 100}%` }} />
                </div>
            </div>

            {/* Document Sections */}
            <div className="space-y-6">
                {sections.map((section, si) => (
                    <div key={si} className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
                        <div className="px-6 py-4 border-b border-gray-100">
                            <h3 className="font-semibold text-gray-900">{section.title}</h3>
                            <p className="text-xs text-gray-500 mt-0.5">{section.description}</p>
                        </div>
                        <div className="divide-y divide-gray-50">
                            {section.docs.map(doc => {
                                const status = statusConfig[doc.status];
                                const StatusIcon = status.icon;
                                const file = uploadedFiles[doc.id];

                                return (
                                    <div key={doc.id} className="px-6 py-4 hover:bg-gray-50/50 transition-colors">
                                        <div className="flex items-center justify-between gap-4">
                                            <div className="flex items-center gap-3 flex-1">
                                                <div className="w-10 h-10 bg-gray-100 rounded-xl flex items-center justify-center">
                                                    <Image size={18} className="text-gray-400" />
                                                </div>
                                                <div>
                                                    <p className="text-sm font-medium text-gray-900">
                                                        {doc.name}
                                                        {doc.required && <span className="text-red-500 ml-1">*</span>}
                                                    </p>
                                                    {file && (
                                                        <p className="text-xs text-gray-400 mt-0.5">{file.name} ({(file.size / 1024).toFixed(1)} KB)</p>
                                                    )}
                                                </div>
                                            </div>

                                            <div className="flex items-center gap-3">
                                                <span className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold border ${status.color}`}>
                                                    <StatusIcon size={12} /> {status.label}
                                                </span>

                                                {file && (
                                                    <div className="flex gap-1">
                                                        {file.type?.startsWith('image/') && (
                                                            <button onClick={() => setPreviewFile(file)}
                                                                className="p-1.5 text-gray-400 hover:text-purple-600 hover:bg-purple-50 rounded-lg transition-colors">
                                                                <Eye size={14} />
                                                            </button>
                                                        )}
                                                        <button onClick={() => removeFile(doc.id)}
                                                            className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors">
                                                            <X size={14} />
                                                        </button>
                                                    </div>
                                                )}
                                            </div>
                                        </div>

                                        {doc.status === 'not_uploaded' && (
                                            <div className="mt-3 ml-13">
                                                <DropZone docId={doc.id} onUpload={handleUpload} />
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                ))}
            </div>

            {/* Preview Modal */}
            {previewFile && (
                <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={() => setPreviewFile(null)}>
                    <div className="bg-white rounded-2xl p-4 max-w-lg max-h-[80vh] overflow-auto" onClick={e => e.stopPropagation()}>
                        <div className="flex items-center justify-between mb-3">
                            <p className="font-medium text-gray-900 text-sm">{previewFile.name}</p>
                            <button onClick={() => setPreviewFile(null)} className="p-1 hover:bg-gray-100 rounded-lg"><X size={16} /></button>
                        </div>
                        <img src={URL.createObjectURL(previewFile)} alt="Preview" className="rounded-xl max-w-full" />
                    </div>
                </div>
            )}
        </div>
    );
};

export default Documents;
