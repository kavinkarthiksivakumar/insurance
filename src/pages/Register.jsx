import React, { useState, useRef, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { UserPlus, Eye, EyeOff, Check, ChevronRight, ChevronLeft, Upload, Camera, X, Building2, ShieldCheck, Phone, Landmark } from 'lucide-react';

// Indian states list
const INDIAN_STATES = [
    'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh',
    'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand',
    'Karnataka', 'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur',
    'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Punjab',
    'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura',
    'Uttar Pradesh', 'Uttarakhand', 'West Bengal',
    'Andaman and Nicobar Islands', 'Chandigarh', 'Dadra and Nagar Haveli and Daman and Diu',
    'Delhi', 'Jammu and Kashmir', 'Ladakh', 'Lakshadweep', 'Puducherry'
];

const STEP_CONFIG = [
    { label: 'Personal Info', icon: UserPlus, description: 'Your personal details' },
    { label: 'KYC Verification', icon: ShieldCheck, description: 'Identity verification' },
    { label: 'Emergency Contact', icon: Phone, description: 'Emergency details' },
    { label: 'Bank Details', icon: Landmark, description: 'Payout information' },
];

// ─── File Upload Component with Drag & Drop ─────────────────────────────────
const FileUploadField = ({ label, accept, file, onFileChange, id }) => {
    const [dragOver, setDragOver] = useState(false);
    const inputRef = useRef();

    const handleDrop = useCallback((e) => {
        e.preventDefault();
        setDragOver(false);
        const droppedFile = e.dataTransfer.files[0];
        if (droppedFile) onFileChange(droppedFile);
    }, [onFileChange]);

    const preview = file ? (
        file.type === 'application/pdf' ? (
            <div className="flex items-center gap-2 text-sm text-purple-700 bg-purple-50 px-3 py-2 rounded-lg">
                <Building2 size={16} /> {file.name}
                <button type="button" onClick={() => onFileChange(null)} className="ml-auto text-gray-400 hover:text-red-500"><X size={16}/></button>
            </div>
        ) : (
            <div className="relative inline-block mt-2">
                <img src={URL.createObjectURL(file)} alt="Preview" className="h-24 rounded-lg border border-gray-200 object-cover" />
                <button type="button" onClick={() => onFileChange(null)}
                    className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-0.5 hover:bg-red-600 shadow"><X size={14}/></button>
            </div>
        )
    ) : null;

    return (
        <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">{label}</label>
            <div
                onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                onDragLeave={() => setDragOver(false)}
                onDrop={handleDrop}
                onClick={() => inputRef.current?.click()}
                className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-all duration-200 ${
                    dragOver ? 'border-purple-500 bg-purple-50' : 'border-gray-300 hover:border-purple-400 bg-gray-50 hover:bg-purple-50/30'
                }`}
            >
                <Upload className="mx-auto text-gray-400 mb-2" size={28} />
                <p className="text-sm text-gray-600">Drag & drop or <span className="text-purple-600 font-medium">browse</span></p>
                <p className="text-xs text-gray-400 mt-1">Supports JPG, PNG, PDF</p>
                <input ref={inputRef} type="file" accept={accept} className="hidden" id={id}
                    onChange={(e) => onFileChange(e.target.files[0])} />
            </div>
            {preview}
        </div>
    );
};

// ─── Step Progress Indicator ────────────────────────────────────────────────
const StepIndicator = ({ currentStep, totalSteps }) => (
    <div className="flex items-center justify-center gap-1 px-6 py-5">
        {Array.from({ length: totalSteps }).map((_, i) => (
            <React.Fragment key={i}>
                <div className={`flex items-center justify-center w-9 h-9 rounded-full text-sm font-bold transition-all duration-300 shadow-sm ${
                    i < currentStep ? 'bg-green-500 text-white shadow-green-200' :
                    i === currentStep ? 'bg-purple-600 text-white shadow-purple-200 ring-4 ring-purple-100' :
                    'bg-gray-200 text-gray-500'
                }`}>
                    {i < currentStep ? <Check size={16} strokeWidth={3} /> : i + 1}
                </div>
                {i < totalSteps - 1 && (
                    <div className={`flex-1 h-1 rounded-full mx-1 transition-all duration-300 ${
                        i < currentStep ? 'bg-green-400' : 'bg-gray-200'
                    }`} />
                )}
            </React.Fragment>
        ))}
    </div>
);

// ═════════════════════════════════════════════════════════════════════════════
// ─── Main Register Component ────────────────────────────────────────────────
// ═════════════════════════════════════════════════════════════════════════════
const Register = () => {
    // Registration phase: 'registration' -> 'kyc' (steps 0-3)
    const [phase, setPhase] = useState('registration');
    const [kycStep, setKycStep] = useState(0);

    // Registration form data
    const [formData, setFormData] = useState({
        firstName: '', lastName: '', email: '', phoneNumber: '', aadharNumber: '',
        dateOfBirth: '', address: '', city: '', state: '', pinCode: '',
        password: '', confirmPassword: '',
    });

    // KYC data (client-side only)
    const [kycData, setKycData] = useState({
        // Phase 1 - Personal
        gender: '', profileImage: null,
        // Phase 2 - KYC
        panNumber: '', panPhoto: null, aadharPhoto: null,
        // Phase 3 - Emergency
        emergencyName: '', emergencyPhone: '', emergencyRelationship: '',
        // Phase 4 - Bank
        bankAccountNumber: '', ifscCode: '', accountHolderName: '', bankName: '',
    });

    const [error, setError] = useState('');
    const [successMessage, setSuccessMessage] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [cameraActive, setCameraActive] = useState(false);
    const videoRef = useRef(null);
    const streamRef = useRef(null);

    const { register } = useAuth();
    const navigate = useNavigate();

    // ─── Handlers ────────────────────────────────────────────────────────
    const handleChange = (e) => {
        const { name, value } = e.target;
        if (name === 'phoneNumber') {
            const digits = value.replace(/\D/g, '');
            if (digits.length <= 10) setFormData(p => ({ ...p, phoneNumber: digits }));
        } else if (name === 'aadharNumber') {
            const digits = value.replace(/\D/g, '');
            if (digits.length <= 12) setFormData(p => ({ ...p, aadharNumber: digits }));
        } else if (name === 'pinCode') {
            const digits = value.replace(/\D/g, '');
            if (digits.length <= 6) setFormData(p => ({ ...p, pinCode: digits }));
        } else {
            setFormData(p => ({ ...p, [name]: value }));
        }
    };

    const handleKycChange = (e) => {
        const { name, value } = e.target;
        if (name === 'panNumber') {
            setKycData(p => ({ ...p, panNumber: value.toUpperCase().slice(0, 10) }));
        } else if (name === 'emergencyPhone') {
            const digits = value.replace(/\D/g, '');
            if (digits.length <= 10) setKycData(p => ({ ...p, emergencyPhone: digits }));
        } else if (name === 'bankAccountNumber') {
            const digits = value.replace(/\D/g, '');
            if (digits.length <= 18) setKycData(p => ({ ...p, bankAccountNumber: digits }));
        } else if (name === 'ifscCode') {
            setKycData(p => ({ ...p, ifscCode: value.toUpperCase().slice(0, 11) }));
        } else {
            setKycData(p => ({ ...p, [name]: value }));
        }
    };

    const formatAadhar = (v) => v ? v.match(/.{1,4}/g)?.join(' ') || v : '';

    // Password strength
    const getPasswordStrength = (pw) => {
        if (!pw) return { strength: 0, label: '', color: '' };
        let s = 0;
        const checks = {
            minLength: pw.length >= 8, hasUpper: /[A-Z]/.test(pw),
            hasLower: /[a-z]/.test(pw), hasNumber: /[0-9]/.test(pw),
            hasSpecial: /[!@#$%^&*(),.?":{}|<>]/.test(pw),
        };
        Object.values(checks).forEach(v => v && s++);
        if (s <= 2) return { strength: s, label: 'Weak', color: 'bg-red-500', checks };
        if (s === 3) return { strength: s, label: 'Fair', color: 'bg-orange-500', checks };
        if (s === 4) return { strength: s, label: 'Good', color: 'bg-yellow-500', checks };
        return { strength: s, label: 'Strong', color: 'bg-green-500', checks };
    };
    const passwordStrength = getPasswordStrength(formData.password);

    // ─── Camera ──────────────────────────────────────────────────────────
    const startCamera = async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' } });
            streamRef.current = stream;
            if (videoRef.current) videoRef.current.srcObject = stream;
            setCameraActive(true);
        } catch { setError('Unable to access camera. Please check permissions.'); }
    };

    const capturePhoto = () => {
        if (!videoRef.current) return;
        const canvas = document.createElement('canvas');
        canvas.width = videoRef.current.videoWidth;
        canvas.height = videoRef.current.videoHeight;
        canvas.getContext('2d').drawImage(videoRef.current, 0, 0);
        canvas.toBlob((blob) => {
            setKycData(p => ({ ...p, profileImage: new File([blob], 'profile-photo.jpg', { type: 'image/jpeg' }) }));
            stopCamera();
        }, 'image/jpeg', 0.9);
    };

    const stopCamera = () => {
        streamRef.current?.getTracks().forEach(t => t.stop());
        setCameraActive(false);
    };

    // ─── Validation ──────────────────────────────────────────────────────
    const validateRegistration = () => {
        if (!formData.firstName.trim()) return 'First name is required.';
        if (!formData.lastName.trim()) return 'Last name is required (must match Aadhaar card).';
        if (!formData.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) return 'Valid email is required.';
        if (formData.phoneNumber.length !== 10) return 'Phone number must be exactly 10 digits.';
        if (formData.aadharNumber.length !== 12) return 'Aadhaar number must be exactly 12 digits.';
        if (!formData.dateOfBirth) return 'Date of birth is required.';
        if (!formData.address.trim()) return 'Address is required.';
        if (!formData.city.trim()) return 'City is required.';
        if (!formData.state) return 'State is required.';
        if (formData.pinCode.length !== 6) return 'PIN code must be exactly 6 digits.';
        if (passwordStrength.strength < 3) return 'Password is too weak. Please follow the requirements.';
        if (formData.password !== formData.confirmPassword) return 'Passwords do not match.';
        return null;
    };

    const validateKycStep = (step) => {
        switch (step) {
            case 0: // Personal Info
                if (!formData.dateOfBirth) return 'Date of birth is required.';
                if (!formData.address.trim()) return 'Address is required.';
                if (!formData.city.trim()) return 'City is required.';
                if (!formData.state) return 'State is required.';
                if (!kycData.gender) return 'Gender is required.';
                if (formData.pinCode.length !== 6) return 'PIN code must be 6 digits.';
                return null;
            case 1: // KYC
                if (!kycData.panNumber || !/^[A-Z]{5}[0-9]{4}[A-Z]$/.test(kycData.panNumber)) return 'Valid PAN number is required (e.g., ABCDE1234F).';
                return null;
            case 2: // Emergency
                if (!kycData.emergencyName.trim()) return 'Emergency contact name is required.';
                if (kycData.emergencyPhone.length !== 10) return 'Emergency phone must be 10 digits.';
                if (!kycData.emergencyRelationship) return 'Relationship is required.';
                return null;
            case 3: // Bank
                if (!kycData.bankAccountNumber.trim()) return 'Bank account number is required.';
                if (!kycData.ifscCode.trim() || !/^[A-Z]{4}0[A-Z0-9]{6}$/.test(kycData.ifscCode)) return 'Valid IFSC code is required (e.g., SBIN0001234).';
                if (!kycData.accountHolderName.trim()) return 'Account holder name is required.';
                if (!kycData.bankName.trim()) return 'Bank name is required.';
                return null;
            default: return null;
        }
    };

    // ─── Submit Registration ─────────────────────────────────────────────
    const handleRegistrationSubmit = async (e) => {
        e.preventDefault();
        setError('');
        const validationError = validateRegistration();
        if (validationError) { setError(validationError); return; }

        setIsSubmitting(true);
        const fullPhoneNumber = `+91${formData.phoneNumber}`;
        const result = await register({
            name: `${formData.firstName.trim()} ${formData.lastName.trim()}`,
            firstName: formData.firstName.trim(),
            lastName: formData.lastName.trim(),
            email: formData.email,
            password: formData.password,
            phoneNumber: fullPhoneNumber,
            aadharNumber: formData.aadharNumber,
            dateOfBirth: formData.dateOfBirth,
            address: formData.address,
            city: formData.city,
            state: formData.state,
            pinCode: formData.pinCode,
        });
        setIsSubmitting(false);

        if (result.success) {
            setPhase('kyc');
            setKycStep(0);
            setError('');
        } else {
            const msg = result.message || '';
            if (msg.includes('409') || msg.toLowerCase().includes('already')) {
                setError('This email/phone/Aadhaar is already registered.');
            } else {
                setError(result.message || 'Registration failed. Please try again.');
            }
        }
    };

    // ─── KYC Navigation ──────────────────────────────────────────────────
    const handleKycNext = () => {
        setError('');
        const validationError = validateKycStep(kycStep);
        if (validationError) { setError(validationError); return; }
        if (kycStep < 3) setKycStep(s => s + 1);
    };

    const handleKycBack = () => {
        setError('');
        if (kycStep > 0) setKycStep(s => s - 1);
    };

    const handleFinalSubmit = () => {
        setError('');
        const validationError = validateKycStep(3);
        if (validationError) { setError(validationError); return; }
        setSuccessMessage('Profile completed successfully! Redirecting to login…');
        setTimeout(() => navigate('/login'), 2500);
    };

    // ─── Input Helper ────────────────────────────────────────────────────
    const inputClass = "w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all bg-white text-gray-800 placeholder-gray-400";
    const labelClass = "block text-sm font-medium text-gray-700 mb-1.5";

    // ═════════════════════════════════════════════════════════════════════
    // ─── RENDER: Registration Form (Step 0) ─────────────────────────────
    // ═════════════════════════════════════════════════════════════════════
    if (phase === 'registration') {
        return (
            <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-gray-50 via-white to-purple-50 py-8 px-4">
                <div className="w-full max-w-lg">
                    <div className="bg-white shadow-xl rounded-2xl overflow-hidden border border-gray-100">
                        {/* Header */}
                        <div className="bg-gradient-to-r from-purple-600 to-indigo-600 px-8 py-6 text-center">
                            <div className="flex justify-center mb-3">
                                <div className="bg-white/20 p-3 rounded-full backdrop-blur-sm">
                                    <UserPlus className="text-white" size={28}/>
                                </div>
                            </div>
                            <h2 className="text-2xl font-bold text-white">Create Account</h2>
                            <p className="text-purple-100 text-sm mt-1">Join us to manage your insurance claims</p>
                        </div>

                        <form onSubmit={handleRegistrationSubmit} className="px-8 py-6">
                            <div className="space-y-4">
                                {/* Name Row */}
                                <div className="grid grid-cols-2 gap-3">
                                    <div>
                                        <label className={labelClass}>First Name</label>
                                        <input type="text" name="firstName" placeholder="e.g. Rahul" className={inputClass}
                                            value={formData.firstName} onChange={handleChange} required />
                                    </div>
                                    <div>
                                        <label className={labelClass}>Last Name <span className="text-xs text-gray-400">(as on Aadhaar)</span></label>
                                        <input type="text" name="lastName" placeholder="e.g. Sharma" className={inputClass}
                                            value={formData.lastName} onChange={handleChange} required />
                                    </div>
                                </div>

                                {/* Email */}
                                <div>
                                    <label className={labelClass}>Email Address</label>
                                    <input type="email" name="email" placeholder="you@example.com" className={inputClass}
                                        value={formData.email} onChange={handleChange} required />
                                </div>

                                {/* Phone */}
                                <div>
                                    <label className={labelClass}>Phone Number</label>
                                    <div className="flex gap-2">
                                        <div className="flex items-center px-4 py-3 bg-gray-100 border border-gray-200 rounded-xl text-sm font-medium text-gray-600 select-none">
                                            🇮🇳 +91
                                        </div>
                                        <input type="text" name="phoneNumber" placeholder="9876543210"
                                            className={inputClass} value={formData.phoneNumber}
                                            onChange={handleChange} maxLength="10" inputMode="numeric" required />
                                    </div>
                                </div>

                                {/* Aadhaar */}
                                <div>
                                    <label className={labelClass}>Aadhaar Number <span className="text-xs text-gray-400">(12 digits)</span></label>
                                    <input type="text" name="aadharNumber" placeholder="1234 5678 9012"
                                        className={inputClass} value={formatAadhar(formData.aadharNumber)}
                                        onChange={handleChange} maxLength="14" inputMode="numeric" required />
                                </div>

                                {/* DOB */}
                                <div>
                                    <label className={labelClass}>Date of Birth</label>
                                    <input type="date" name="dateOfBirth" className={inputClass}
                                        value={formData.dateOfBirth} onChange={handleChange} required />
                                </div>

                                {/* Address */}
                                <div>
                                    <label className={labelClass}>Address</label>
                                    <input type="text" name="address" placeholder="House/Flat No., Street, Area" className={inputClass}
                                        value={formData.address} onChange={handleChange} required />
                                </div>

                                {/* City, State Row */}
                                <div className="grid grid-cols-2 gap-3">
                                    <div>
                                        <label className={labelClass}>City</label>
                                        <input type="text" name="city" placeholder="e.g. Mumbai" className={inputClass}
                                            value={formData.city} onChange={handleChange} required />
                                    </div>
                                    <div>
                                        <label className={labelClass}>State</label>
                                        <select name="state" className={inputClass} value={formData.state} onChange={handleChange} required>
                                            <option value="">Select State</option>
                                            {INDIAN_STATES.map(s => <option key={s} value={s}>{s}</option>)}
                                        </select>
                                    </div>
                                </div>

                                {/* PIN Code */}
                                <div>
                                    <label className={labelClass}>PIN Code</label>
                                    <input type="text" name="pinCode" placeholder="400001" className={inputClass}
                                        value={formData.pinCode} onChange={handleChange} maxLength="6" inputMode="numeric" required />
                                </div>

                                {/* Password */}
                                <div>
                                    <label className={labelClass}>Password</label>
                                    <div className="relative">
                                        <input type={showPassword ? 'text' : 'password'} name="password" placeholder="••••••••"
                                            className={inputClass + " pr-12"} value={formData.password} onChange={handleChange} required />
                                        <button type="button" onClick={() => setShowPassword(!showPassword)}
                                            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                                            {showPassword ? <EyeOff size={20}/> : <Eye size={20}/>}
                                        </button>
                                    </div>
                                    {formData.password && (
                                        <div className="mt-2">
                                            <div className="flex items-center gap-3">
                                                <div className="flex-1 bg-gray-200 rounded-full h-1.5 overflow-hidden">
                                                    <div className={`h-full transition-all duration-300 ${passwordStrength.color}`}
                                                        style={{ width: `${(passwordStrength.strength / 5) * 100}%` }} />
                                                </div>
                                                <span className={`text-xs font-semibold ${
                                                    passwordStrength.strength <= 2 ? 'text-red-600' :
                                                    passwordStrength.strength === 3 ? 'text-orange-600' :
                                                    passwordStrength.strength === 4 ? 'text-yellow-600' : 'text-green-600'
                                                }`}>{passwordStrength.label}</span>
                                            </div>
                                            <div className="flex flex-wrap gap-x-4 gap-y-1 mt-2 text-xs">
                                                {[
                                                    ['minLength', '8+ chars'], ['hasUpper', 'Uppercase'], ['hasLower', 'Lowercase'],
                                                    ['hasNumber', 'Number'], ['hasSpecial', 'Special char'],
                                                ].map(([key, lbl]) => (
                                                    <span key={key} className={passwordStrength.checks?.[key] ? 'text-green-600' : 'text-gray-400'}>
                                                        {passwordStrength.checks?.[key] ? '✓' : '○'} {lbl}
                                                    </span>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </div>

                                {/* Confirm Password */}
                                <div>
                                    <label className={labelClass}>Confirm Password</label>
                                    <div className="relative">
                                        <input type={showConfirmPassword ? 'text' : 'password'} name="confirmPassword" placeholder="••••••••"
                                            className={inputClass + " pr-12"} value={formData.confirmPassword} onChange={handleChange} required />
                                        <button type="button" onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                                            {showConfirmPassword ? <EyeOff size={20}/> : <Eye size={20}/>}
                                        </button>
                                    </div>
                                    {formData.confirmPassword && (
                                        <p className={`text-xs mt-1 ${formData.password === formData.confirmPassword ? 'text-green-600' : 'text-red-500'}`}>
                                            {formData.password === formData.confirmPassword ? '✓ Passwords match' : '✗ Passwords do not match'}
                                        </p>
                                    )}
                                </div>

                                {/* Messages */}
                                {successMessage && (
                                    <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-xl text-sm flex items-center gap-2">
                                        <span>✅</span> {successMessage}
                                    </div>
                                )}
                                {error && (
                                    <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm">
                                        {error}
                                    </div>
                                )}

                                {/* Submit */}
                                <button type="submit" disabled={isSubmitting}
                                    className="w-full bg-gradient-to-r from-purple-600 to-indigo-600 text-white py-3 rounded-xl font-semibold hover:from-purple-700 hover:to-indigo-700 transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 disabled:opacity-60 disabled:cursor-not-allowed disabled:transform-none flex items-center justify-center gap-2">
                                    {isSubmitting ? 'Creating Account…' : (<>Create Account & Continue <ChevronRight size={18}/></>)}
                                </button>
                            </div>

                            <div className="mt-5 text-center">
                                <p className="text-gray-500 text-sm">
                                    Already have an account?{' '}
                                    <Link to="/login" className="text-purple-600 hover:text-purple-700 font-medium hover:underline">Sign In</Link>
                                </p>
                            </div>
                        </form>
                    </div>
                    <p className="text-center text-gray-400 text-xs mt-5">🔒 Your information is encrypted and secure</p>
                </div>
            </div>
        );
    }

    // ═════════════════════════════════════════════════════════════════════
    // ─── RENDER: KYC Steps (Phases 1–4) ─────────────────────────────────
    // ═════════════════════════════════════════════════════════════════════
    const CurrentIcon = STEP_CONFIG[kycStep].icon;

    return (
        <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-gray-50 via-white to-purple-50 py-8 px-4">
            <div className="w-full max-w-lg">
                <div className="bg-white shadow-xl rounded-2xl overflow-hidden border border-gray-100">
                    {/* Header */}
                    <div className="bg-gradient-to-r from-purple-600 to-indigo-600 px-8 py-5 text-center">
                        <div className="flex justify-center mb-2">
                            <div className="bg-white/20 p-2.5 rounded-full backdrop-blur-sm">
                                <CurrentIcon className="text-white" size={24}/>
                            </div>
                        </div>
                        <h2 className="text-xl font-bold text-white">{STEP_CONFIG[kycStep].label}</h2>
                        <p className="text-purple-100 text-xs mt-1">{STEP_CONFIG[kycStep].description}</p>
                    </div>

                    {/* Step Indicator */}
                    <StepIndicator currentStep={kycStep} totalSteps={4} />

                    <div className="px-8 pb-8">
                        <div className="space-y-4">
                            {/* ─── Phase 1: Personal Info ─── */}
                            {kycStep === 0 && (
                                <>
                                    <div>
                                        <label className={labelClass}>Date of Birth</label>
                                        <input type="date" name="dateOfBirth" className={inputClass}
                                            value={formData.dateOfBirth} onChange={handleChange} />
                                    </div>
                                    <div>
                                        <label className={labelClass}>Address</label>
                                        <input type="text" name="address" className={inputClass}
                                            value={formData.address} onChange={handleChange} />
                                    </div>
                                    <div className="grid grid-cols-2 gap-3">
                                        <div>
                                            <label className={labelClass}>City</label>
                                            <input type="text" name="city" className={inputClass}
                                                value={formData.city} onChange={handleChange} />
                                        </div>
                                        <div>
                                            <label className={labelClass}>State</label>
                                            <select name="state" className={inputClass} value={formData.state} onChange={handleChange}>
                                                <option value="">Select</option>
                                                {INDIAN_STATES.map(s => <option key={s} value={s}>{s}</option>)}
                                            </select>
                                        </div>
                                    </div>
                                    <div className="grid grid-cols-2 gap-3">
                                        <div>
                                            <label className={labelClass}>Gender</label>
                                            <select name="gender" className={inputClass} value={kycData.gender} onChange={handleKycChange}>
                                                <option value="">Select</option>
                                                <option value="Male">Male</option>
                                                <option value="Female">Female</option>
                                                <option value="Other">Other</option>
                                            </select>
                                        </div>
                                        <div>
                                            <label className={labelClass}>PIN Code</label>
                                            <input type="text" name="pinCode" className={inputClass}
                                                value={formData.pinCode} onChange={handleChange} maxLength="6" inputMode="numeric" />
                                        </div>
                                    </div>

                                    {/* Profile Photo */}
                                    <div>
                                        <label className={labelClass}>Profile Photo <span className="text-xs text-gray-400">(optional)</span></label>
                                        {cameraActive ? (
                                            <div className="space-y-3">
                                                <video ref={videoRef} autoPlay playsInline className="w-full rounded-xl border border-gray-200" />
                                                <div className="flex gap-2">
                                                    <button type="button" onClick={capturePhoto}
                                                        className="flex-1 bg-purple-600 text-white py-2 rounded-xl text-sm font-medium hover:bg-purple-700 flex items-center justify-center gap-1">
                                                        <Camera size={16}/> Capture
                                                    </button>
                                                    <button type="button" onClick={stopCamera}
                                                        className="px-4 py-2 border border-gray-300 rounded-xl text-sm text-gray-600 hover:bg-gray-50">
                                                        Cancel
                                                    </button>
                                                </div>
                                            </div>
                                        ) : (
                                            <div className="flex gap-3">
                                                <button type="button" onClick={startCamera}
                                                    className="flex-1 flex items-center justify-center gap-2 px-4 py-3 border-2 border-dashed border-gray-300 rounded-xl text-sm text-gray-600 hover:border-purple-400 hover:bg-purple-50/30 transition-all">
                                                    <Camera size={18}/> Camera
                                                </button>
                                                <label className="flex-1 flex items-center justify-center gap-2 px-4 py-3 border-2 border-dashed border-gray-300 rounded-xl text-sm text-gray-600 hover:border-purple-400 hover:bg-purple-50/30 transition-all cursor-pointer">
                                                    <Upload size={18}/> Upload
                                                    <input type="file" accept="image/*" className="hidden"
                                                        onChange={e => setKycData(p => ({...p, profileImage: e.target.files[0]}))} />
                                                </label>
                                            </div>
                                        )}
                                        {kycData.profileImage && !cameraActive && (
                                            <div className="relative inline-block mt-3">
                                                <img src={URL.createObjectURL(kycData.profileImage)} alt="Profile"
                                                    className="h-20 w-20 rounded-full object-cover border-2 border-purple-200" />
                                                <button type="button" onClick={() => setKycData(p => ({...p, profileImage: null}))}
                                                    className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full p-0.5 hover:bg-red-600 shadow">
                                                    <X size={12}/>
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                </>
                            )}

                            {/* ─── Phase 2: KYC Verification ─── */}
                            {kycStep === 1 && (
                                <>
                                    <div>
                                        <label className={labelClass}>PAN Card Number</label>
                                        <input type="text" name="panNumber" placeholder="ABCDE1234F" className={inputClass}
                                            value={kycData.panNumber} onChange={handleKycChange} maxLength="10" />
                                        {kycData.panNumber && !/^[A-Z]{5}[0-9]{4}[A-Z]$/.test(kycData.panNumber) && (
                                            <p className="text-xs text-orange-500 mt-1">Format: 5 letters, 4 digits, 1 letter</p>
                                        )}
                                        {kycData.panNumber && /^[A-Z]{5}[0-9]{4}[A-Z]$/.test(kycData.panNumber) && (
                                            <p className="text-xs text-green-600 mt-1">✓ Valid PAN format</p>
                                        )}
                                    </div>
                                    <FileUploadField label="PAN Card Photo" accept="image/*,.pdf"
                                        file={kycData.panPhoto} id="pan-upload"
                                        onFileChange={f => setKycData(p => ({...p, panPhoto: f}))} />
                                    <FileUploadField label="Aadhaar Card Upload" accept="image/*,.pdf"
                                        file={kycData.aadharPhoto} id="aadhar-upload"
                                        onFileChange={f => setKycData(p => ({...p, aadharPhoto: f}))} />
                                </>
                            )}

                            {/* ─── Phase 3: Emergency Contact ─── */}
                            {kycStep === 2 && (
                                <>
                                    <div>
                                        <label className={labelClass}>Emergency Contact Name</label>
                                        <input type="text" name="emergencyName" placeholder="Full name of contact person" className={inputClass}
                                            value={kycData.emergencyName} onChange={handleKycChange} />
                                    </div>
                                    <div>
                                        <label className={labelClass}>Phone Number</label>
                                        <div className="flex gap-2">
                                            <div className="flex items-center px-4 py-3 bg-gray-100 border border-gray-200 rounded-xl text-sm font-medium text-gray-600 select-none">
                                                🇮🇳 +91
                                            </div>
                                            <input type="text" name="emergencyPhone" placeholder="9876543210" className={inputClass}
                                                value={kycData.emergencyPhone} onChange={handleKycChange} maxLength="10" inputMode="numeric" />
                                        </div>
                                    </div>
                                    <div>
                                        <label className={labelClass}>Relationship</label>
                                        <select name="emergencyRelationship" className={inputClass}
                                            value={kycData.emergencyRelationship} onChange={handleKycChange}>
                                            <option value="">Select Relationship</option>
                                            <option value="Parent">Parent</option>
                                            <option value="Spouse">Spouse</option>
                                            <option value="Sibling">Sibling</option>
                                            <option value="Child">Child</option>
                                            <option value="Friend">Friend</option>
                                            <option value="Other">Other</option>
                                        </select>
                                    </div>
                                </>
                            )}

                            {/* ─── Phase 4: Bank Details ─── */}
                            {kycStep === 3 && (
                                <>
                                    <div>
                                        <label className={labelClass}>Bank Account Number</label>
                                        <input type="text" name="bankAccountNumber" placeholder="Enter account number" className={inputClass}
                                            value={kycData.bankAccountNumber} onChange={handleKycChange} inputMode="numeric" />
                                    </div>
                                    <div>
                                        <label className={labelClass}>IFSC Code</label>
                                        <input type="text" name="ifscCode" placeholder="e.g. SBIN0001234" className={inputClass}
                                            value={kycData.ifscCode} onChange={handleKycChange} maxLength="11" />
                                        {kycData.ifscCode && !/^[A-Z]{4}0[A-Z0-9]{6}$/.test(kycData.ifscCode) && (
                                            <p className="text-xs text-orange-500 mt-1">Format: 4 letters, '0', then 6 characters</p>
                                        )}
                                    </div>
                                    <div>
                                        <label className={labelClass}>Account Holder Name</label>
                                        <input type="text" name="accountHolderName" placeholder="Name as on bank account" className={inputClass}
                                            value={kycData.accountHolderName} onChange={handleKycChange} />
                                    </div>
                                    <div>
                                        <label className={labelClass}>Bank Name</label>
                                        <input type="text" name="bankName" placeholder="e.g. State Bank of India" className={inputClass}
                                            value={kycData.bankName} onChange={handleKycChange} />
                                    </div>
                                </>
                            )}
                        </div>

                        {/* Messages */}
                        {error && (
                            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm mt-4">
                                {error}
                            </div>
                        )}
                        {successMessage && (
                            <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-xl text-sm mt-4 flex items-center gap-2">
                                <span>✅</span> {successMessage}
                            </div>
                        )}

                        {/* Navigation */}
                        <div className="flex gap-3 mt-6">
                            {kycStep > 0 && (
                                <button type="button" onClick={handleKycBack}
                                    className="flex-1 flex items-center justify-center gap-2 py-3 border border-gray-300 rounded-xl text-gray-700 font-medium hover:bg-gray-50 transition-all">
                                    <ChevronLeft size={18}/> Back
                                </button>
                            )}
                            {kycStep < 3 ? (
                                <button type="button" onClick={handleKycNext}
                                    className="flex-1 bg-gradient-to-r from-purple-600 to-indigo-600 text-white py-3 rounded-xl font-semibold hover:from-purple-700 hover:to-indigo-700 transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 flex items-center justify-center gap-2">
                                    Next <ChevronRight size={18}/>
                                </button>
                            ) : (
                                <button type="button" onClick={handleFinalSubmit}
                                    className="flex-1 bg-gradient-to-r from-green-600 to-emerald-600 text-white py-3 rounded-xl font-semibold hover:from-green-700 hover:to-emerald-700 transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 flex items-center justify-center gap-2">
                                    <Check size={18}/> Complete Profile
                                </button>
                            )}
                        </div>

                        {/* Skip option */}
                        <div className="mt-4 text-center">
                            <button type="button" onClick={() => navigate('/login')}
                                className="text-sm text-gray-400 hover:text-gray-600 hover:underline transition-colors">
                                Skip for now → Login
                            </button>
                        </div>
                    </div>
                </div>
                <p className="text-center text-gray-400 text-xs mt-5">🔒 Your information is encrypted and secure</p>
            </div>
        </div>
    );
};

export default Register;
