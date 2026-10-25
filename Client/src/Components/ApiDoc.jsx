import React, { useState, useEffect, useCallback } from 'react';
import SEO from './common/SEO';
import { ChevronDown, ChevronRight, Server, Shield, Check, Copy, Search, Globe, User, Building, Terminal, Ticket, Scan, Megaphone, Sparkles, Menu, X, Cpu, Link2, AlertCircle, RefreshCw, Download } from 'lucide-react';



const environments = [
    { name: 'Development', url: 'http://localhost:5000' },
    { name: 'Production', url: 'https://eventcrm-webapp.onrender.com' }
];

const ApiDoc = () => {
    const [activeEndpoint, setActiveEndpoint] = useState('register-organization');
    const [openGroups, setOpenGroups] = useState({});
    const [copiedStates, setCopiedStates] = useState({});
    const [filterQuery, setFilterQuery] = useState('');
    const [activeEnv, setActiveEnv] = useState(environments[0]);
    const [envDropdownOpen, setEnvDropdownOpen] = useState(false);
    const [aiEnvStatus, setAiEnvStatus] = useState({ loading: true, data: null, error: null });
    const [envTab, setEnvTab] = useState('ai'); // 'ai' | 'server'
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [aiModalOpen, setAiModalOpen] = useState(false);
    const [selectedProvider, setSelectedProvider] = useState('gemini');
    const [ngrokUrl, setNgrokUrl] = useState('');
    const [nvidiaModel, setNvidiaModel] = useState('nvidia/nemotron-3.5-bolt-e4b');
    const [isSavingAiConfig, setIsSavingAiConfig] = useState(false);
    const [saveFeedback, setSaveFeedback] = useState(null);

    // Fetch live AI provider environment status from backend
    const fetchAiStatus = useCallback(async () => {
        try {
            const res = await fetch(`${activeEnv.url}/api/ai/status`);
            if (res.ok) {
                const json = await res.json();
                setAiEnvStatus({ loading: false, data: json?.data, error: null });
                if (json?.data?.dynamicConfig?.provider) {
                    setSelectedProvider(json.data.dynamicConfig.provider);
                    setNgrokUrl(json.data.dynamicConfig.ngrokBaseUrl || '');
                    if (json.data.dynamicConfig.model) {
                        setNvidiaModel(json.data.dynamicConfig.model);
                    }
                } else if (json?.data?.flags) {
                    if (json.data.flags.USE_NVIDIA_LLM) setSelectedProvider('nvidia');
                    else if (json.data.flags.USE_NGROK_LLM) setSelectedProvider('ngrok');
                    else if (json.data.flags.USE_LOCAL_LLM) setSelectedProvider('local');
                    else if (json.data.flags.USE_AI_API) setSelectedProvider('gemini');
                    setNgrokUrl(json.data.details?.baseUrl || '');
                    if (json.data.details?.model) {
                        setNvidiaModel(json.data.details.model);
                    }
                }
            } else {
                setAiEnvStatus({ loading: false, data: null, error: `HTTP ${res.status}` });
            }
        } catch (err) {
            setAiEnvStatus({ loading: false, data: null, error: 'Offline / Unreachable' });
        }
    }, [activeEnv.url]);

    useEffect(() => {
        fetchAiStatus();
    }, [fetchAiStatus]);

    const handleApplyAiConfig = async (e) => {
        e.preventDefault();
        if (selectedProvider === 'ngrok' && !ngrokUrl.trim()) {
            setSaveFeedback({ type: 'error', message: 'Please enter a valid ngrok tunnel URL (e.g. https://xxxx.ngrok-free.app/v1)' });
            return;
        }

        setIsSavingAiConfig(true);
        setSaveFeedback(null);
        try {
            const token = localStorage.getItem('token');
            const res = await fetch(`${activeEnv.url}/api/ai/config`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    ...(token ? { 'Authorization': `Bearer ${token}` } : {})
                },
                body: JSON.stringify({
                    provider: selectedProvider,
                    ngrokBaseUrl: ngrokUrl.trim(),
                    model: selectedProvider === 'nvidia' ? nvidiaModel.trim() : undefined
                })
            });

            const json = await res.json();
            if (res.ok && json.success) {
                setSaveFeedback({ type: 'success', message: json.message || `Switched to [${selectedProvider}]!` });
                await fetchAiStatus();
                setTimeout(() => {
                    setSaveFeedback(null);
                }, 4000);
            } else {
                setSaveFeedback({ type: 'error', message: json.message || 'Failed to update AI provider' });
            }
        } catch (err) {
            setSaveFeedback({ type: 'error', message: err.message || 'Network error updating AI provider' });
        } finally {
            setIsSavingAiConfig(false);
        }
    };


    const apiGroups = [
        {
            name: 'Authentication',
            icon: <Shield className="w-4 h-4 mr-2" />,
            endpoints: [
                { isSubHeader: true, id: 'sub-registration', title: 'Registration' },
                {
                    id: 'register-organization',
                    title: 'Register Organization',
                    method: 'POST',
                    endpoint: '/api/auth/register/organization',
                    description: 'Register a new organization. Returns an OTP that must be verified.',
                    request: {
                        fullName: "John Doe",
                        orgName: "Tech Events Inc",
                        email: "john@techevents.com",
                        mobile: "9876543210",
                        password: "SecurePassword123!"
                    },
                    response: {
                        success: true,
                        message: "Organization registered successfully. OTP generated.",
                        data: {
                            userId: "64a2b1c3d4e5f60012345678",
                            email: "john@techevents.com"
                        }
                    },
                    status: 201
                },
                {
                    id: 'register-scanner',
                    title: 'Register Scanner',
                    method: 'POST',
                    endpoint: '/api/auth/register/scanner',
                    description: 'Register a new scanner using organization code.',
                    request: {
                        fullName: "Jane Scanner",
                        email: "jane@techevents.com",
                        mobile: "9876543210",
                        password: "SecurePassword123!",
                        orgCode: "TEC-2023-1234"
                    },
                    response: {
                        success: true,
                        message: "Scanner registered successfully. OTP generated.",
                        data: {
                            userId: "64a2b1c3d4e5f60012345679",
                            email: "jane@techevents.com"
                        }
                    },
                    status: 201
                },
                {
                    id: 'verify-otp',
                    title: 'Verify OTP',
                    method: 'POST',
                    endpoint: '/api/auth/verify-otp',
                    description: 'Verify the OTP sent to email during registration.',
                    request: {
                        email: "john@techevents.com",
                        otp: "135790",
                        purpose: "registration"
                    },
                    response: {
                        success: true,
                        message: "OTP verified successfully.",
                        token: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
                        data: {
                            userId: "64a2b1c3d4e5f60012345678",
                            role: "organizer",
                            isEmailVerified: true
                        }
                    },
                    status: 200
                },
                {
                    id: 'resend-otp',
                    title: 'Resend OTP',
                    method: 'POST',
                    endpoint: '/api/auth/resend-otp',
                    description: 'Resend an OTP if the previous one has expired. Will return a 400 error if an unexpired OTP still exists.',
                    request: {
                        email: "john@techevents.com",
                        purpose: "registration"
                    },
                    response: {
                        success: true,
                        message: "OTP resent successfully."
                    },
                    status: 200
                },
                { isSubHeader: true, id: 'sub-login', title: 'Login' },
                {
                    id: 'login-organization',
                    title: 'Login Organization',
                    method: 'POST',
                    endpoint: '/api/auth/login-organization',
                    description: 'Login as an organizer.',
                    request: {
                        email: "john@techevents.com",
                        password: "SecurePassword123!"
                    },
                    response: {
                        success: true,
                        message: "Organization login successful.",
                        token: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
                        user: {
                            id: "64a2b1c3d4e5f60012345678",
                            fullName: "John Doe",
                            orgName: "Tech Events Inc",
                            email: "john@techevents.com",
                            role: "organizer",
                            orgCode: "TEC-2023-1234"
                        }
                    },
                    status: 200
                },
                {
                    id: 'login-scanner',
                    title: 'Login Scanner',
                    method: 'POST',
                    endpoint: '/api/auth/login-scanner',
                    description: 'Login as a scanner.',
                    request: {
                        email: "jane@techevents.com",
                        password: "SecurePassword123!"
                    },
                    response: {
                        success: true,
                        message: "Scanner login successful.",
                        token: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
                        user: {
                            id: "64a2b1c3d4e5f60012345679",
                            fullName: "Jane Scanner",
                            email: "jane@techevents.com",
                            role: "scanner",
                            orgCode: "TEC-2023-1234",
                            organizerId: "64a2b1c3d4e5f60012345678",
                            isApproved: false
                        }
                    },
                    status: 200
                },
                { isSubHeader: true, id: 'sub-session', title: 'Session' },
                {
                    id: 'get-me',
                    title: 'Get Current User',
                    method: 'GET',
                    endpoint: '/api/auth/me',
                    description: 'Fetch the profile of the currently authenticated user (organizer or scanner). Requires Authorization Bearer token.',
                    requiresAuth: true,
                    request: null,
                    response: {
                        success: true,
                        token: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
                        user: {
                            _id: "64a2b1c3d4e5f60012345679",
                            fullName: "Jane Scanner",
                            email: "jane@techevents.com",
                            role: "scanner",
                            orgCode: "TEC-2023-1234",
                            organizerId: "64a2b1c3d4e5f60012345678",
                            isEmailVerified: true,
                            isApproved: false
                        }
                    },
                    status: 200
                },
                {
                    id: 'delete-account',
                    title: 'Delete Account',
                    method: 'DELETE',
                    endpoint: '/api/auth/delete-account',
                    description: 'Soft delete the currently authenticated user\'s account by setting isDelete to true. Requires Authorization Bearer token.',
                    requiresAuth: true,
                    request: null,
                    response: {
                        success: true,
                        message: "Account deleted successfully"
                    },
                    status: 200
                },
                { isSubHeader: true, id: 'sub-password-reset', title: 'Password Reset' },
                {
                    id: 'forgot-password',
                    title: 'Forgot Password',
                    method: 'POST',
                    endpoint: '/api/auth/forgot-password',
                    description: 'Request a password reset OTP. A generic success message is returned to prevent email enumeration.',
                    request: {
                        email: "organizer@example.com"
                    },
                    response: {
                        success: true,
                        message: "If the email is registered, a password reset OTP has been sent."
                    },
                    status: 200
                },
                {
                    id: 'verify-reset-otp',
                    title: 'Verify Reset OTP',
                    method: 'POST',
                    endpoint: '/api/auth/verify-reset-otp',
                    description: 'Verify the password reset OTP and obtain a temporary reset token.',
                    request: {
                        email: "organizer@example.com",
                        otp: "583214"
                    },
                    response: {
                        success: true,
                        message: "OTP verified successfully.",
                        data: {
                            resetToken: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
                        }
                    },
                    status: 200
                },
                {
                    id: 'reset-password',
                    title: 'Reset Password',
                    method: 'POST',
                    endpoint: '/api/auth/reset-password',
                    description: 'Set a new password using the temporary reset token.',
                    request: {
                        resetToken: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
                        newPassword: "NewPassword123!"
                    },
                    response: {
                        success: true,
                        message: "Password reset successfully."
                    },
                    status: 200
                }
            ]
        },
        {
            name: 'Profile',
            icon: <User className="w-4 h-4 mr-2" />,
            endpoints: [
                {
                    id: 'get-organization-profile',
                    title: 'Organization Profile',
                    method: 'GET',
                    endpoint: '/api/profile/organization',
                    description: 'Fetch the profile of the requested organization. Requires Authorization Bearer token.',
                    requiresAuth: true,
                    request: null,
                    response: {
                        success: true,
                        message: "Organization profile fetched successfully.",
                        data: {
                            id: "64a2b1c3d4e5f60012345678",
                            fullName: "Purvarajsinh Vaghela",
                            orgName: "Eventify",
                            email: "organizer@example.com",
                            mobile: "9876543210",
                            role: "organizer",
                            orgCode: "ORG-2026-3939",
                            isEmailVerified: true,
                            createdAt: "2026-09-27T00:00:00.000Z",
                            subscription: {
                                freeEventLimit: 1,
                                paidEventLimit: 0,
                                totalEventLimit: 1,
                                usedEventCount: 0,
                                remainingEventCount: 1,
                                status: "active",
                                pricePerEvent: 10
                            }
                        }
                    },
                    status: 200
                },
                {
                    id: 'get-scanner-profile',
                    title: 'Scanner Profile',
                    method: 'GET',
                    endpoint: '/api/profile/scanner',
                    description: 'Fetch the profile of the requested scanner. Requires Authorization Bearer token.',
                    requiresAuth: true,
                    request: null,
                    response: {
                        success: true,
                        message: "Scanner profile fetched successfully.",
                        data: {
                            id: "64a2b1c3d4e5f60012345679",
                            fullName: "Scanner User",
                            email: "scanner@example.com",
                            mobile: "9876543210",
                            role: "scanner",
                            orgCode: "ORG-2026-3939",
                            organizerId: "64a2b1c3d4e5f60012345678",
                            isEmailVerified: true,
                            isApproved: true,
                            createdAt: "2026-09-27T00:00:00.000Z",
                            subscription: {
                                freeEventLimit: 1,
                                paidEventLimit: 0,
                                totalEventLimit: 1,
                                usedEventCount: 0,
                                remainingEventCount: 1,
                                status: "active",
                                pricePerEvent: 10
                            }
                        }
                    },
                    status: 200
                },
                {
                    id: 'change-password',
                    title: 'Change Password',
                    method: 'PUT',
                    endpoint: '/api/profile/change-password',
                    description: 'Change the password for the authenticated user.',
                    requiresAuth: true,
                    request: {
                        currentPassword: "OldPassword123",
                        newPassword: "NewPassword123"
                    },
                    response: {
                        success: true,
                        message: "Password updated successfully."
                    },
                    status: 200
                }
            ]
        },
        {
            name: 'Organization',
            icon: <Building className="w-4 h-4 mr-2" />,
            endpoints: [
                { isSubHeader: true, id: 'sub-org-announcements', title: 'Announcements' },
                {
                    id: 'create-announcement',
                    title: 'Create Announcement',
                    method: 'POST',
                    endpoint: '/api/announcements',
                    description: 'Create and broadcast an announcement for attendees (all ticket holders or specific attendees via email) or event gate scanners. Automatically delivers emails using Brevo to the registration emails entered by attendees.',
                    requiresAuth: true,
                    request: {
                        eventId: "64b3c2d4e5f6g70012345680",
                        title: "Gate 2 Opening Delay & Free Refreshments",
                        message: "Dear attendee, please note that Gate 2 will open 15 minutes later. Grab your welcome beverage at Pavilion A.",
                        type: "event_update",
                        priority: "high",
                        targetAudience: "attendees",
                        recipientType: "all_attendees",
                        attendeeIds: [],
                        sendEmail: true
                    },
                    response: {
                        success: true,
                        message: "Announcement broadcasted to 120 attendee email(s) successfully.",
                        data: {
                            _id: "64f0b3b3a3b3a3b3a3b3a3b3",
                            eventId: "64b3c2d4e5f6g70012345680",
                            title: "Gate 2 Opening Delay & Free Refreshments",
                            message: "Dear attendee, please note that Gate 2 will open 15 minutes later...",
                            targetAudience: "attendees",
                            recipientType: "all_attendees",
                            recipientCount: 120,
                            emailSent: true,
                            priority: "high"
                        }
                    },
                    status: 201
                },
                {
                    id: 'get-event-announcements',
                    title: 'Get Event Announcements',
                    method: 'GET',
                    endpoint: '/api/announcements/event/:eventId',
                    description: 'Get all broadcast announcements sent for a specific event (both attendee and scanner feeds), with populated recipient details.',
                    requiresAuth: true,
                    request: null,
                    response: {
                        success: true,
                        data: [
                            {
                                _id: "64f0b3b3a3b3a3b3a3b3a3b3",
                                title: "Gate 2 Opening Delay & Free Refreshments",
                                message: "Dear attendee, please note that Gate 2 will open 15 minutes later...",
                                targetAudience: "attendees",
                                recipientType: "all_attendees",
                                recipientCount: 120,
                                emailSent: true,
                                priority: "high",
                                createdAt: "2026-10-16T10:00:00.000Z"
                            }
                        ]
                    },
                    status: 200
                },
                { isSubHeader: true, id: 'sub-org-scanners', title: 'Scanners' },
                {
                    id: 'get-active-scanners',
                    title: 'Get Active Scanners',
                    method: 'GET',
                    endpoint: '/api/organization/active-scanners',
                    description: 'Fetch all active (approved) scanners belonging to the authenticated organization. Supports pagination (`page`, `limit`) and `search` (by name or email). Requires Authorization Bearer token.',
                    requiresAuth: true,
                    request: null,
                    response: {
                        success: true,
                        message: "Active scanners fetched successfully.",
                        data: [
                            {
                                id: "64a2b1c3d4e5f60012345679",
                                fullName: "Jane Scanner",
                                email: "jane@techevents.com",
                                mobile: "9876543210",
                                role: "scanner",
                                orgCode: "TEC-2023-1234",
                                organizerId: "64a2b1c3d4e5f60012345678",
                                isEmailVerified: true,
                                isApproved: true,
                                event: "Tech Fest 2026",
                                assignmentId: "670a30000000000000000002",
                                assignmentStatus: 1,
                                totalScans: 120,
                                scansToday: 45,
                                lastScan: "2026-10-10T10:00:00.000Z"
                            }
                        ],
                        pagination: {
                            total: 10,
                            page: 1,
                            limit: 10,
                            totalPages: 1
                        }
                    },
                    status: 200
                },
                {
                    id: 'get-pending-scanners',
                    title: 'Get Pending Scanners',
                    method: 'GET',
                    endpoint: '/api/organization/pending-scanners',
                    description: 'Fetch all pending (unapproved) scanners belonging to the authenticated organization. Supports pagination (`page`, `limit`) and `search` (by name or email). Requires Authorization Bearer token.',
                    requiresAuth: true,
                    request: null,
                    response: {
                        success: true,
                        message: "Pending scanners fetched successfully.",
                        data: [
                            {
                                id: "64a2b1c3d4e5f60012345679",
                                fullName: "Jane Scanner",
                                email: "jane@techevents.com",
                                mobile: "9876543210",
                                role: "scanner",
                                orgCode: "TEC-2023-1234",
                                organizerId: "64a2b1c3d4e5f60012345678",
                                isEmailVerified: true,
                                isApproved: false,
                                createdAt: "2026-10-01T10:00:00.000Z"
                            }
                        ],
                        pagination: {
                            total: 5,
                            page: 1,
                            limit: 10,
                            totalPages: 1
                        }
                    },
                    status: 200
                },
                {
                    id: 'approve-scanner',
                    title: 'Approve Scanner',
                    method: 'PUT',
                    endpoint: '/api/organization/approve-scanner/:id',
                    description: 'Approve a pending scanner request. Requires Authorization Bearer token and the scanner ID in the URL parameter.',
                    requiresAuth: true,
                    request: null,
                    response: {
                        success: true,
                        message: "Scanner approved successfully."
                    },
                    status: 200
                },
                {
                    id: 'get-trashed-scanners',
                    title: 'Get Trashed Scanners',
                    method: 'GET',
                    endpoint: '/api/organization/trashed-scanners',
                    description: 'Fetch all trashed (soft deleted) scanners belonging to the authenticated organization. Supports pagination (`page`, `limit`) and `search` (by name or email). Requires Authorization Bearer token.',
                    requiresAuth: true,
                    request: null,
                    response: {
                        success: true,
                        message: "Trashed scanners fetched successfully.",
                        data: [
                            {
                                id: "64a2b1c3d4e5f60012345680",
                                fullName: "John Trashed",
                                email: "john.trashed@techevents.com",
                                mobile: "9876543210",
                                role: "scanner",
                                orgCode: "TEC-2023-1234",
                                organizerId: "64a2b1c3d4e5f60012345678",
                                isEmailVerified: true,
                                isApproved: true
                            }
                        ],
                        pagination: {
                            total: 2,
                            page: 1,
                            limit: 10,
                            totalPages: 1
                        }
                    },
                    status: 200
                },
                {
                    id: 'delete-scanner',
                    title: 'Soft Delete Scanner',
                    method: 'PATCH',
                    endpoint: '/api/organization/delete-scanner/:id',
                    description: 'Soft delete a scanner by setting isDelete to true. Requires Authorization Bearer token and the scanner ID in the URL parameter.',
                    requiresAuth: true,
                    request: null,
                    response: {
                        success: true,
                        message: "Scanner moved to trash successfully."
                    },
                    status: 200
                },
                {
                    id: 'restore-scanner',
                    title: 'Restore Scanner',
                    method: 'PATCH',
                    endpoint: '/api/organization/restore-scanner/:id',
                    description: 'Restore a trashed scanner by setting isDelete to false. Requires Authorization Bearer token and the scanner ID in the URL parameter.',
                    requiresAuth: true,
                    request: null,
                    response: {
                        success: true,
                        message: "Scanner restored successfully."
                    },
                    status: 200
                },
                {
                    id: 'get-scanner-details',
                    title: 'Get Scanner Details',
                    method: 'GET',
                    endpoint: '/api/organization/scanner/:id',
                    description: 'Fetch detailed information of a specific scanner. Requires Authorization Bearer token and the scanner ID in the URL parameter.',
                    requiresAuth: true,
                    request: null,
                    response: {
                        success: true,
                        message: "Scanner details fetched successfully.",
                        data: {
                            _id: "64a2b1c3d4e5f60012345679",
                            fullName: "Jane Scanner",
                            email: "jane@techevents.com",
                            mobile: "9876543210",
                            role: "scanner",
                            orgCode: "TEC-2023-1234",
                            organizerId: "64a2b1c3d4e5f60012345678",
                            isEmailVerified: true,
                            isApproved: true,
                            isDelete: false,
                            totalScans: 120,
                            scansToday: 45,
                            lastScan: "2026-10-10T10:00:00.000Z",
                            recentScans: [
                                {
                                    _id: "64a2b1c3d4e5f60012345688",
                                    ticketCode: "TKT-2026-000101",
                                    eventId: {
                                        _id: "64a2b1c3d4e5f60012345678",
                                        title: "Tech Fest 2026"
                                    },
                                    scanStatus: "success",
                                    message: "Ticket validated successfully. Check-in completed.",
                                    scannedAt: "2026-10-10T10:00:00.000Z"
                                }
                            ]
                        }
                    },
                    status: 200
                },
                {
                    id: 'get-scanner-logs',
                    title: 'Get Scanner Activity Logs',
                    method: 'GET',
                    endpoint: '/api/organization/scanner/:id/scans',
                    description: 'Fetch paginated scanning activity logs for a specific scanner. Supports `page`, `limit` and `eventId` query parameters. Requires Authorization Bearer token.',
                    requiresAuth: true,
                    request: null,
                    response: {
                        success: true,
                        data: [
                            {
                                _id: "64a2b1c3d4e5f60012345688",
                                ticketCode: "TKT-2026-000101",
                                eventId: {
                                    _id: "64a2b1c3d4e5f60012345678",
                                    title: "Tech Fest 2026"
                                },
                                scanStatus: "success",
                                message: "Ticket validated successfully. Check-in completed.",
                                scannedAt: "2026-10-10T10:00:00.000Z"
                            }
                        ],
                        pagination: {
                            total: 120,
                            page: 1,
                            limit: 5,
                            totalPages: 24
                        }
                    },
                    status: 200
                },
                {
                    id: 'assign-event-to-scanner',
                    title: 'Assign Event to Scanner',
                    method: 'POST',
                    endpoint: '/api/organization/assign-event',
                    description: 'Assign a specific event to a scanner. The event and the scanner must both belong to the authenticated organizer. Requires Authorization Bearer token.',
                    requiresAuth: true,
                    request: {
                        eventId: "64b3c2d4e5f6g70012345680",
                        scannerId: "64a2b1c3d4e5f60012345679"
                    },
                    response: {
                        success: true,
                        message: "Event assigned to scanner successfully.",
                        data: {
                            _id: "65a1b2c3d4e5f60012345678",
                            eventId: "64b3c2d4e5f6g70012345680",
                            scannerId: "64a2b1c3d4e5f60012345679",
                            organizerId: "64a2b1c3d4e5f60012345678",
                            assignedAt: "2026-10-08T08:30:00.000Z",
                            status: 1,
                            createdAt: "2026-10-08T08:30:00.000Z",
                            updatedAt: "2026-10-08T08:30:00.000Z"
                        }
                    },
                    status: 201
                },
                {
                    id: 'get-scanner-assignments',
                    title: 'Get Scanner Assignments',
                    method: 'GET',
                    endpoint: '/api/organization/scanner/:id/assignments',
                    description: 'Fetch all active and suspended event assignments for a specific scanner. Requires Authorization Bearer token.',
                    requiresAuth: true,
                    request: null,
                    response: {
                        success: true,
                        data: [
                            {
                                _id: "65a1b2c3d4e5f60012345678",
                                eventId: {
                                    _id: "64b3c2d4e5f6g70012345680",
                                    title: "Tech Fest 2026"
                                },
                                scannerId: "64a2b1c3d4e5f60012345679",
                                organizerId: "64a2b1c3d4e5f60012345678",
                                status: 1,
                                createdAt: "2026-10-08T08:30:00.000Z",
                                updatedAt: "2026-10-08T08:30:00.000Z"
                            }
                        ]
                    },
                    status: 200
                },
                {
                    id: 'get-event-assignments',
                    title: 'Get Event Assignments',
                    method: 'GET',
                    endpoint: '/api/organization/event/:id/assignments',
                    description: 'Fetch all active and suspended scanner assignments for a specific event (deleted scanners are automatically excluded). Requires Authorization Bearer token.',
                    requiresAuth: true,
                    request: null,
                    response: {
                        success: true,
                        data: [
                            {
                                _id: "65a1b2c3d4e5f60012345678",
                                eventId: "64b3c2d4e5f6g70012345680",
                                scannerId: {
                                    _id: "64a2b1c3d4e5f60012345679",
                                    fullName: "Jane Scanner",
                                    email: "jane@techevents.com"
                                },
                                organizerId: "64a2b1c3d4e5f60012345678",
                                status: 1,
                                createdAt: "2026-10-08T08:30:00.000Z",
                                updatedAt: "2026-10-08T08:30:00.000Z"
                            }
                        ]
                    },
                    status: 200
                },
                {
                    id: 'update-scanner-status',
                    title: 'Update Scanner Status',
                    method: 'PATCH',
                    endpoint: '/api/organization/assign-event/:id/status',
                    description: 'Update the status of an event scanner assignment (1 for active, 0 for not active). The assignment must belong to the authenticated organizer. Requires Authorization Bearer token.',
                    requiresAuth: true,
                    request: {
                        status: 1
                    },
                    response: {
                        success: true,
                        message: "Scanner status updated successfully.",
                        data: {
                            _id: "65a1b2c3d4e5f60012345678",
                            eventId: "64b3c2d4e5f6g70012345680",
                            scannerId: "64a2b1c3d4e5f60012345679",
                            organizerId: "64a2b1c3d4e5f60012345678",
                            assignedAt: "2026-10-08T08:30:00.000Z",
                            status: 1,
                            createdAt: "2026-10-08T08:30:00.000Z",
                            updatedAt: "2026-10-08T08:45:00.000Z"
                        }
                    },
                    status: 200
                },
                { isSubHeader: true, id: 'sub-org-events', title: 'Events' },
                {
                    id: 'create-event',
                    title: 'Create Event',
                    method: 'POST',
                    endpoint: '/api/events',
                    description: 'Create a new event. Requires Authorization Bearer token from an organizer account. If the subscription limit is reached, returns a 403 error with code EVENT_LIMIT_REACHED.',
                    requiresAuth: true,
                    request: {
                        title: "Tech Fest 2026",
                        description: "Annual technology event organized by Eventify.",
                        venue: {
                            name: "LJ University",
                            address: "Ahmedabad, Gujarat"
                        },
                        startDate: "2026-11-15T10:00:00.000Z",
                        endDate: "2026-11-15T18:00:00.000Z",
                        category: "Conference",
                        contactEmail: "support@eventify.com",
                        contactPhone: "+1 234 567 890",
                        status: "live",
                        bookingOpen: true,
                        template: "modern",
                        bannerImage: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAA...",
                        ticketTypes: [
                            {
                                name: "General Admission",
                                description: "Standard event entry",
                                price: 199,
                                quantity: 500
                            },
                            {
                                name: "VIP",
                                description: "VIP entry with additional benefits",
                                price: 499,
                                quantity: 100
                            }
                        ]
                    },
                    response: {
                        success: true,
                        message: "Event created successfully.",
                        data: {
                            id: "64a2b1c3d4e5f60012345678",
                            eventCode: "EVT-2026-1056",
                            title: "Tech Fest 2026",
                            description: "Annual technology event organized by Eventify.",
                            venue: {
                                name: "LJ University",
                                address: "Ahmedabad, Gujarat"
                            },
                            category: "Conference",
                            contactInfo: {
                                email: "support@eventify.com",
                                phone: "+1 234 567 890"
                            },
                            startDate: "2026-11-15T10:00:00.000Z",
                            endDate: "2026-11-15T18:00:00.000Z",
                            template: "modern",
                            bookingOpen: true,
                            status: "live",
                            eventUrl: "http://localhost:3000/book?event=64a2b1c3d4e5f60012345678",
                            eventQrUrl: "https://res.cloudinary.com/your_cloud_name/image/upload/v1/eventcrm/event-qr/qr_EVT-2026-1056.png",
                            bannerUrl: "https://res.cloudinary.com/your_cloud_name/image/upload/v1/eventcrm/event-banner/banner_EVT-2026-1056.png",
                            ticketTypes: [
                                {
                                    id: "64a2b1c3d4e5f60012345679",
                                    name: "General Admission",
                                    description: "Standard event entry",
                                    price: 199,
                                    quantity: 500,
                                    soldQuantity: 0,
                                    availableQuantity: 500,
                                    status: "active"
                                }
                            ],
                            createdAt: "2026-10-04T10:00:00.000Z"
                        }
                    },
                },
                {
                    id: 'get-all-events',
                    title: 'Get All Events',
                    method: 'GET',
                    endpoint: '/api/events',
                    description: 'Fetch all events created by the authenticated organizer. Requires Authorization Bearer token from an organizer account.',
                    requiresAuth: true,
                    request: null,
                    response: {
                        success: true,
                        message: "Events fetched successfully",
                        data: [
                            {
                                id: "64a2b1c3d4e5f60012345678",
                                title: "Tech Fest 2026",
                                description: "Annual technology event organized by Eventify.",
                                venue: {
                                    name: "LJ University"
                                },
                                startDate: "2026-11-15T10:00:00.000Z",
                                endDate: "2026-11-15T18:00:00.000Z",
                                status: "live",
                                scannerCount: 2,
                                checkedInCount: 15,
                                ticketTypes: [
                                    {
                                        name: "General Admission",
                                        quantity: 500,
                                        soldQuantity: 0
                                    }
                                ],
                                createdAt: "2026-10-04T10:00:00.000Z"
                            }
                        ]
                    },
                    status: 200
                },
                {
                    id: 'get-event-details',
                    title: 'Get Event Details',
                    method: 'GET',
                    endpoint: '/api/events/:id',
                    description: 'Fetch detailed information about a specific event. Requires Authorization Bearer token from an organizer account.',
                    requiresAuth: true,
                    request: null,
                    response: {
                        success: true,
                        data: {
                            _id: "64a2b1c3d4e5f60012345678",
                            eventCode: "EVT-2026-1056",
                            title: "Tech Fest 2026",
                            description: "Annual technology event organized by Eventify.",
                            venue: {
                                name: "LJ University",
                                address: "Ahmedabad, Gujarat"
                            },
                            category: "Conference",
                            contactInfo: {
                                email: "support@eventify.com",
                                phone: "+1 234 567 890"
                            },
                            startDate: "2026-11-15T10:00:00.000Z",
                            endDate: "2026-11-15T18:00:00.000Z",
                            bookingOpen: true,
                            status: "live",
                            scannerCount: 2,
                            checkedInCount: 15,
                            bannerUrl: "https://res.cloudinary.com/your_cloud_name/image/upload/v1/eventcrm/event-banner/banner_EVT-2026-1056.png",
                            ticketTypes: [
                                {
                                    _id: "64a2b1c3d4e5f60012345679",
                                    name: "General Admission",
                                    price: 199,
                                    quantity: 500,
                                    soldQuantity: 50,
                                    checkedInCount: 15,
                                    availableQuantity: 450
                                }
                            ]
                        }
                    },
                    status: 200
                },
                {
                    id: 'update-event',
                    title: 'Update Event',
                    method: 'PUT',
                    endpoint: '/api/events/:id',
                    description: 'Update an existing event. Can update fields and ticket types. Cannot reduce ticket quantity below sold tickets, or change price of tickets already sold.',
                    requiresAuth: true,
                    request: {
                        title: "Updated Tech Fest 2026",
                        description: "Updated description.",
                        venue: {
                            name: "New Venue",
                            address: "New Address"
                        },
                        category: "Conference",
                        contactEmail: "support@new.com",
                        contactPhone: "1234567890",
                        startDate: "2026-11-15T10:00:00.000Z",
                        endDate: "2026-11-15T18:00:00.000Z",
                        status: "live",
                        bookingOpen: true,
                        bannerImage: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAA...",
                        ticketTypes: [
                            {
                                id: "64a2b1c3d4e5f60012345679",
                                name: "General Admission",
                                description: "Standard event entry",
                                price: 199,
                                quantity: 600
                            },
                            {
                                name: "New Ticket Type",
                                description: "Added during update",
                                price: 100,
                                quantity: 50
                            }
                        ]
                    },
                    response: {
                        success: true,
                        message: "Event updated successfully"
                    },
                    status: 200
                },
                {
                    id: 'get-public-event',
                    title: 'Get Public Event',
                    method: 'GET',
                    endpoint: '/api/events/public/:eventId',
                    description: 'Fetch public details of a specific event using its MongoDB ID, including its active ticket types. This endpoint does not require authentication. Note: For security, availableQuantity returns 1 (available) or 0 (sold out) to hide true inventory counts.',
                    requiresAuth: false,
                    request: null,
                    response: {
                        success: true,
                        message: "Event fetched successfully.",
                        data: {
                            id: "6ac1d462b7cd601a72c07e24",
                            eventCode: "EVT-2026-8545",
                            title: "Tech Fest 2026",
                            description: "Annual technology event organized by Eventify.",
                            venue: {
                                name: "LJ University",
                                address: "Ahmedabad, Gujarat"
                            },
                            category: "Conference",
                            contactInfo: {
                                email: "support@eventify.com",
                                phone: "+1 234 567 890"
                            },
                            startDate: "2026-11-15T10:00:00.000Z",
                            endDate: "2026-11-15T18:00:00.000Z",
                            template: "modern",
                            bookingOpen: true,
                            status: "live",
                            bannerUrl: "https://res.cloudinary.com/your_cloud_name/image/upload/v1/eventcrm/event-banner/banner_EVT-2026-1056.png",
                            ticketTypes: [
                                {
                                    id: "64a2b1c3d4e5f60012345679",
                                    name: "General Admission",
                                    description: "Standard event entry",
                                    price: 199,
                                    availableQuantity: 1
                                }
                            ]
                        }
                    },
                    status: 200
                },
                { isSubHeader: true, id: 'sub-org-subscription', title: 'Subscription' },
                {
                    id: 'create-subscription-order',
                    title: 'Create Subscription Order',
                    method: 'POST',
                    endpoint: '/api/subscription/create-order',
                    description: 'Creates a Razorpay order for purchasing additional event capacity for an organizer account. Requires Authorization Bearer token.',
                    requiresAuth: true,
                    request: {
                        additionalEvents: 5
                    },
                    response: {
                        success: true,
                        message: "Order created successfully.",
                        data: {
                            orderId: "order_QwertYuiOp1234",
                            purchaseId: "64a2b1c3d4e5f60012345688",
                            amount: 5000,
                            currency: "INR",
                            keyId: "rzp_test_YourKeyId",
                            additionalEvents: 5,
                            pricePerEvent: 10,
                            totalAmount: 50
                        }
                    },
                    status: 200
                },
                {
                    id: 'verify-subscription-payment',
                    title: 'Verify Subscription Payment',
                    method: 'POST',
                    endpoint: '/api/subscription/verify-payment',
                    description: 'Cryptographically verifies the Razorpay payment signature, idempotently increases the organizer\'s event capacity, generates a payment invoice PDF, and emails it to the organizer.',
                    requiresAuth: true,
                    request: {
                        razorpay_order_id: "order_QwertYuiOp1234",
                        razorpay_payment_id: "pay_QwertYuiOp5678",
                        razorpay_signature: "9b3c4d5e6f...",
                        purchaseId: "64a2b1c3d4e5f60012345688"
                    },
                    response: {
                        success: true,
                        message: "Payment verified and subscription capacity updated successfully!",
                        data: {
                            purchaseId: "64a2b1c3d4e5f60012345688",
                            additionalEvents: 5,
                            freeEventLimit: 1,
                            paidEventLimit: 5,
                            totalEventLimit: 6,
                            usedEventCount: 1,
                            remainingEventCount: 5,
                            status: "active"
                        }
                    },
                    status: 200
                },
                { isSubHeader: true, id: 'sub-org-attendees', title: 'Attendees' },
                {
                    id: 'get-all-attendees',
                    title: 'Get All Attendees',
                    method: 'GET',
                    endpoint: '/api/attendees',
                    description: 'Fetch all attendees for the authenticated organizer. Supports pagination, search by name/email/ticketCode, and filtering by checkInStatus and ticketType.',
                    requiresAuth: true,
                    request: null,
                    response: {
                        success: true,
                        data: [
                            {
                                _id: "64a2b1c3d4e5f60012345679",
                                ticketCode: "TKT-2026-33BE4129",
                                buyer: {
                                    fullName: "John Doe",
                                    email: "johndoe@example.com",
                                    phone: "9876543210"
                                },
                                ticketTypeName: "General Admission",
                                checkInStatus: "checked_in",
                                checkedInAt: "2026-11-15T10:05:00.000Z"
                            }
                        ],
                        stats: {
                            total: 150,
                            checkedIn: 120,
                            notCheckedIn: 30
                        },
                        pagination: {
                            total: 150,
                            page: 1,
                            limit: 10,
                            totalPages: 15
                        }
                    },
                    status: 200
                },
                {
                    id: 'get-event-attendees',
                    title: 'Get Event Attendees',
                    method: 'GET',
                    endpoint: '/api/attendees/event/:eventId',
                    description: 'Fetch all attendees for a specific event. Supports pagination, search by name/email/ticketCode, and filtering by checkInStatus and ticketType.',
                    requiresAuth: true,
                    request: null,
                    response: {
                        success: true,
                        data: [
                            {
                                _id: "64a2b1c3d4e5f60012345679",
                                ticketCode: "TKT-2026-33BE4129",
                                buyer: {
                                    fullName: "John Doe",
                                    email: "johndoe@example.com",
                                    phone: "9876543210"
                                },
                                ticketTypeName: "General Admission",
                                checkInStatus: "checked_in",
                                checkedInAt: "2026-11-15T10:05:00.000Z"
                            }
                        ],
                        stats: {
                            total: 100,
                            checkedIn: 85,
                            notCheckedIn: 15
                        },
                        pagination: {
                            total: 100,
                            page: 1,
                            limit: 10,
                            totalPages: 10
                        }
                    },
                    status: 200
                }
            ]
        },
        {
            name: 'Booking & Tickets',
            icon: <Ticket className="w-4 h-4 mr-2" />,
            endpoints: [
                {
                    id: 'create-booking-order',
                    title: 'Create Booking Order (Public)',
                    method: 'POST',
                    endpoint: '/api/bookings/create-order',
                    description: 'Creates a booking order, atomically reserves ticket availability, and returns a Razorpay order ID. For free events (₹0), automatically fulfills and confirms the booking.',
                    requiresAuth: false,
                    request: {
                        eventId: "64a2b1c3d4e5f60012345678",
                        ticketTypeId: "64a2b1c3d4e5f60012345679",
                        fullName: "John Doe",
                        email: "johndoe@example.com",
                        phone: "9876543210",
                        quantity: 2
                    },
                    response: {
                        success: true,
                        isFree: false,
                        message: "Order created successfully.",
                        data: {
                            orderId: "order_Book12345678",
                            bookingId: "64c3d4e5f6a2b10012345680",
                            bookingCode: "BK-2026-66CC01",
                            amount: 39800,
                            currency: "INR",
                            keyId: "rzp_test_YourKeyId",
                            totalAmount: 398,
                            unitPrice: 199,
                            quantity: 2,
                            ticketTypeName: "General Admission",
                            eventTitle: "Annual Tech Conference"
                        }
                    },
                    status: 200
                },
                {
                    id: 'verify-booking-payment',
                    title: 'Verify Booking Payment (Public)',
                    method: 'POST',
                    endpoint: '/api/bookings/verify-payment',
                    description: 'Verifies the cryptographic signature from Razorpay Checkout, confirms the booking, generates unique ticket QR codes, creates an official payment invoice PDF, and emails both the tickets and the invoice PDF to the buyer.',
                    requiresAuth: false,
                    request: {
                        razorpay_order_id: "order_Book12345678",
                        razorpay_payment_id: "pay_Book87654321",
                        razorpay_signature: "7c8d9e0f...",
                        bookingId: "64c3d4e5f6a2b10012345680"
                    },
                    response: {
                        success: true,
                        message: "Booking confirmed successfully. Your tickets have been sent to your email.",
                        data: {
                            bookingId: "64c3d4e5f6a2b10012345680",
                            bookingCode: "BK-2026-66CC01",
                            eventId: "64a2b1c3d4e5f60012345678",
                            eventTitle: "Annual Tech Conference",
                            ticketType: "General Admission",
                            quantity: 2,
                            unitPrice: 199,
                            totalAmount: 398,
                            email: "johndoe@example.com",
                            emailStatus: "sent",
                            tickets: [
                                { ticketCode: "TKT-2026-A1B2C3D4", qrData: "TKT-2026-A1B2C3D4" },
                                { ticketCode: "TKT-2026-E5F6G7H8", qrData: "TKT-2026-E5F6G7H8" }
                            ]
                        }
                    },
                    status: 200
                },
                {
                    id: 'cancel-booking-order',
                    title: 'Cancel Booking Order (Public)',
                    method: 'POST',
                    endpoint: '/api/bookings/cancel-order',
                    description: 'Releases held ticket inventory when a buyer cancels or dismisses the Razorpay payment modal.',
                    requiresAuth: false,
                    request: {
                        bookingId: "64c3d4e5f6a2b10012345680",
                        razorpayOrderId: "order_Book12345678"
                    },
                    response: {
                        success: true,
                        message: "Booking order cancelled and inventory released."
                    },
                    status: 200
                },
                {
                    id: 'retry-ticket-email',
                    title: 'Retry Ticket & Invoice Email',
                    method: 'POST',
                    endpoint: '/api/bookings/retry-email/:bookingId',
                    description: 'Safe recovery endpoint to re-generate and resend the ticket PDF and invoice PDF for confirmed, paid bookings without charging the buyer again or duplicating tickets.',
                    requiresAuth: false,
                    request: null,
                    response: {
                        success: true,
                        message: "Ticket and invoice email re-sent successfully."
                    },
                    status: 200
                },
                {
                    id: 'payment-webhook',
                    title: 'Razorpay Webhook',
                    method: 'POST',
                    endpoint: '/api/payment/webhook',
                    description: 'Receives signed webhook notifications from Razorpay (payment.captured, order.paid, payment.failed). Raw request body verified against RAZORPAY_WEBHOOK_SECRET. Fulfills purchases idempotently.',
                    requiresAuth: false,
                    request: {
                        event: "payment.captured",
                        payload: {
                            payment: {
                                entity: {
                                    id: "pay_Book87654321",
                                    order_id: "order_Book12345678",
                                    status: "captured",
                                    amount: 39800
                                }
                            }
                        }
                    },
                    response: {
                        status: "ok",
                        fulfilled: "booking"
                    },
                    status: 200
                },
                {
                    id: 'check-in-ticket',
                    title: 'Check-in Ticket',
                    method: 'POST',
                    endpoint: '/api/tickets/checkin',
                    description: 'Verify a ticket code and mark it as checked-in. Requires Authorization Bearer token from an approved scanner. Validates if the scanner has access to the event and if the ticket is valid.',
                    requiresAuth: true,
                    request: {
                        ticketCode: "TKT-2026-33BE4129"
                    },
                    response: {
                        success: true,
                        message: "Ticket verified and checked-in successfully.",
                        data: {
                            ticketCode: "TKT-2026-33BE4129",
                            ticketTypeName: "General Admission",
                            buyerName: "John Doe",
                            checkInStatus: "checked_in",
                            checkedInAt: "2026-11-15T10:05:00.000Z"
                        }
                    },
                    status: 200
                }
            ]
        },

        {
            name: 'Scanner API',
            icon: <Scan className="w-4 h-4 mr-2" />,
            endpoints: [
                {
                    id: 'get-scanner-announcements',
                    title: 'Get My Announcements',
                    method: 'GET',
                    endpoint: '/api/announcements/scanner',
                    description: 'Get all announcements sent to the logged-in scanner.',
                    requiresAuth: true,
                    request: null,
                    response: {
                        success: true,
                        data: [
                            {
                                _id: "64f0b3b3a3b3a3b3a3b3a3b3",
                                title: "Event Starts at 10 AM",
                                message: "All scanners must report to the main entrance by 9:30 AM.",
                                eventId: {
                                    _id: "64b3c2d4e5f6g70012345680",
                                    title: "Tech Conference 2026"
                                }
                            }
                        ]
                    },
                    status: 200
                },
                {
                    id: 'get-scanner-events',
                    title: 'Get My Assigned Events',
                    method: 'GET',
                    endpoint: '/api/scanner/events',
                    description: 'Get all events the logged-in scanner is assigned to.',
                    requiresAuth: true,
                    request: null,
                    response: {
                        success: true,
                        count: 1,
                        data: [
                            {
                                _id: "670a30000000000000000002",
                                scannerId: "64a2b1c3d4e5f60012345679",
                                eventId: {
                                    _id: "64b3c2d4e5f6g70012345680",
                                    title: "Tech Conference 2026",
                                    startDate: "2026-11-15T10:00:00.000Z",
                                    endDate: "2026-11-15T18:00:00.000Z",
                                    venue: { name: "Main Hall", address: "Ahmedabad, Gujarat" },
                                    status: "live"
                                },
                                organizerId: {
                                    _id: "64a2b1c3d4e5f60012345678",
                                    name: "Tech Events Inc",
                                    email: "john@techevents.com"
                                },
                                status: 1,
                                assignedAt: "2026-10-10T08:00:00.000Z"
                            }
                        ]
                    },
                    status: 200
                },
                {
                    id: 'get-scanner-event-by-id',
                    title: 'Get Assigned Event By ID',
                    method: 'GET',
                    endpoint: '/api/scanner/events/:eventId',
                    description: 'Get detailed information and assignment state for a specific assigned event. Requires Authorization Bearer token.',
                    requiresAuth: true,
                    request: null,
                    response: {
                        success: true,
                        data: {
                            _id: "670a30000000000000000002",
                            scannerId: "64a2b1c3d4e5f60012345679",
                            eventId: {
                                _id: "64b3c2d4e5f6g70012345680",
                                title: "Tech Conference 2026",
                                description: "Annual tech keynote and partner sessions.",
                                startDate: "2026-11-15T10:00:00.000Z",
                                endDate: "2026-11-15T18:00:00.000Z",
                                venue: { name: "Main Hall", address: "Ahmedabad, Gujarat" },
                                status: "live"
                            },
                            organizerId: {
                                _id: "64a2b1c3d4e5f60012345678",
                                name: "Tech Events Inc",
                                email: "john@techevents.com"
                            },
                            status: 1,
                            assignedAt: "2026-10-10T08:00:00.000Z"
                        }
                    },
                    status: 200
                },
                {
                    id: 'scan-ticket',
                    title: 'Scan Ticket',
                    method: 'POST',
                    endpoint: '/api/scanner/scan-ticket',
                    description: 'Verify a ticket QR code and mark it as checked-in by scanner. Validates if the scanner has access to the event and if the ticket is valid. If the ticket is invalid, it creates an invalid ScanLog entry.',
                    requiresAuth: true,
                    request: {
                        ticketCode: "TKT-2026-000101"
                    },
                    response: {
                        success: true,
                        message: "Ticket validated successfully. Check-in completed.",
                        data: {
                            ticketCode: "TKT-2026-000101",
                            eventId: "670a30000000000000000001",
                            ticketTypeName: "General",
                            attendeeName: "Rahul Patel",
                            checkInStatus: "checked_in",
                            checkedInAt: "2026-10-10T04:30:00.000Z"
                        }
                    },
                    status: 200,
                    errorResponses: [
                        {
                            status: 404,
                            description: 'Invalid QR / Ticket not found',
                            response: {
                                success: false,
                                message: "Ticket not found.",
                                data: {
                                    ticketCode: "FAKE-123",
                                    scanStatus: "invalid"
                                }
                            }
                        },
                        {
                            status: 400,
                            description: 'Ticket already scanned',
                            response: {
                                success: false,
                                message: "This ticket has already been scanned.",
                                data: {
                                    ticketCode: "TKT-2026-000101",
                                    scanStatus: "already_scanned"
                                }
                            }
                        }
                    ]
                },
                {
                    id: 'get-scanner-attendees',
                    title: 'Get Scanner Attendees (Scan Logs)',
                    method: 'GET',
                    endpoint: '/api/scanner/attendees',
                    description: 'Fetch paginated attendees/scan logs for the currently logged-in scanner. Supports `page`, `limit`, `search` (by ticketCode), `eventId`, and `status` query parameters. Requires Authorization Bearer token.',
                    requiresAuth: true,
                    request: null,
                    response: {
                        success: true,
                        data: [
                            {
                                _id: "64a2b1c3d4e5f60012345688",
                                ticketCode: "TKT-2026-000101",
                                eventId: {
                                    _id: "64a2b1c3d4e5f60012345678",
                                    title: "Tech Fest 2026"
                                },
                                ticketId: {
                                    _id: "64a2b1c3d4e5f60012345999",
                                    buyer: {
                                        fullName: "Jane Doe",
                                        email: "jane@example.com"
                                    },
                                    ticketTypeName: "General",
                                    checkInStatus: "checked_in"
                                },
                                scanStatus: "success",
                                message: "Ticket validated successfully. Check-in completed.",
                                scannedAt: "2026-10-10T10:00:00.000Z"
                            }
                        ],
                        pagination: {
                            total: 50,
                            page: 1,
                            limit: 10,
                            totalPages: 5
                        }
                    },
                    status: 200
                }
            ]
        },
        {
            name: 'Announcements',
            icon: <Megaphone className="w-4 h-4 mr-2" />,
            endpoints: [
                {
                    id: 'create-announcement',
                    title: 'Create Announcement / Broadcast',
                    method: 'POST',
                    endpoint: '/api/announcements',
                    description: 'Broadcast announcement to event attendees or gate staff with optional SMS delivery via Textbee API and email via Brevo SMTP. Recipients are automatically deduplicated by buyer contact info so attendees who purchased multiple tickets receive exactly 1 email and 1 SMS.',
                    headers: {
                        Authorization: "Bearer <organizer_token>"
                    },
                    request: {
                        eventId: "650c1f1e2f1a2b3c4d5e6f7a",
                        title: "Important Entrance Gate Update",
                        message: "Gate 4 is open for fast-track entry. Please have your digital QR codes ready.",
                        priority: "high",
                        targetAudience: "attendees",
                        recipientType: "all_attendees",
                        attendeeIds: [],
                        sendEmail: true,
                        sendSms: true
                    },
                    response: {
                        success: true,
                        message: "Announcement broadcasted to 1 attendee(s). SMS queued for 1 recipient(s).",
                        data: {
                            _id: "651a2b3c4d5e6f7a8b9c0d1e",
                            eventId: "650c1f1e2f1a2b3c4d5e6f7a",
                            organizerId: "64a2b1c3d4e5f60012345678",
                            title: "Important Entrance Gate Update",
                            message: "Gate 4 is open for fast-track entry. Please have your digital QR codes ready.",
                            type: "event_update",
                            priority: "high",
                            targetAudience: "attendees",
                            recipientType: "all_attendees",
                            recipientCount: 1,
                            attendeeEmails: ["attendee@example.com"],
                            emailSent: true,
                            sendSms: true,
                            smsStatus: "queued",
                            smsStats: {
                                totalRequested: 1,
                                validRecipients: 1,
                                acceptedCount: 1,
                                failedCount: 0,
                                skippedCount: 0
                            },
                            smsSentAt: "2026-10-16T10:00:00.000Z",
                            createdAt: "2026-10-16T10:00:00.000Z"
                        },
                        smsResult: {
                            success: true,
                            status: "queued",
                            acceptedCount: 1,
                            failedCount: 0,
                            skippedCount: 0,
                            totalRequested: 1,
                            validRecipientsCount: 1
                        }
                    },
                    status: 201
                },
                {
                    id: 'get-event-announcements',
                    title: 'Get Event Announcements',
                    method: 'GET',
                    endpoint: '/api/announcements/event/:eventId',
                    description: 'Fetch all announcements created for a particular event by the organizer.',
                    headers: {
                        Authorization: "Bearer <organizer_token>"
                    },
                    request: null,
                    response: {
                        success: true,
                        data: [
                            {
                                _id: "651a2b3c4d5e6f7a8b9c0d1e",
                                eventId: "650c1f1e2f1a2b3c4d5e6f7a",
                                title: "Important Entrance Gate Update",
                                message: "Gate 4 is open for fast-track entry. Please have your digital QR codes ready.",
                                priority: "high",
                                targetAudience: "attendees",
                                recipientType: "all_attendees",
                                recipientCount: 1,
                                emailSent: true,
                                createdAt: "2026-10-16T10:00:00.000Z"
                            }
                        ]
                    },
                    status: 200
                }
            ]
        },
        {
            name: 'AI Integration',
            icon: <Sparkles className="w-4 h-4 mr-2" />,
            endpoints: [

                {
                    id: 'ai-generate-event-description',
                    title: 'Generate Event Description',
                    method: 'POST',
                    endpoint: '/api/ai/generate-event-description',
                    requiresAuth: true,
                    description: 'Generates a strictly factual, professional event description. The backend automatically routes the request to whichever AI provider is active in Server/.env (Local Qwen3, ngrok Qwen3, or Gemini API) without needing any frontend changes or exposing API keys.',
                    request: {
                        eventName: "Tech Fest 2026",
                        category: "Technology",
                        venueName: "LJ University",
                        venueAddress: "Ahmedabad, Gujarat",
                        startDate: "2026-12-15",
                        endDate: "2026-12-15",
                        startTime: "10:00",
                        endTime: "18:00",
                        targetAudience: "College Students",
                        ticketTypes: [
                            {
                                name: "General",
                                price: 100
                            },
                            {
                                name: "VIP",
                                price: 300
                            }
                        ]
                    },
                    response: {
                        success: true,
                        data: {
                            description: "Tech Fest 2026 is an upcoming Technology event taking place on December 15, 2026, from 10:00 to 18:00 at LJ University in Ahmedabad, Gujarat. Designed for college students, the event offers General and VIP entry options."
                        },
                        _notes: {
                            active_provider_control: "Managed via backend .env: USE_LOCAL_LLM, USE_NGROK_LLM, or USE_AI_API (exactly one must be true)",
                            security: "All provider endpoints and API keys remain strictly server-side"
                        }
                    },
                    status: 200
                },
                {
                    id: 'ai-generate-announcement',
                    title: 'Generate Announcement',
                    method: 'POST',
                    endpoint: '/api/ai/generate-announcement',
                    requiresAuth: true,
                    description: 'Drafts targeted, high-impact broadcast headlines and messages tailored for either ticket attendees or gate scanner personnel. Generates structured JSON output with title and message.',
                    request: {
                        eventName: "Tech Fest 2026",
                        targetAudience: "attendees", // "attendees" | "scanners"
                        category: "Technology",
                        topic: "Gate 4 Express Entry Opened & Schedule Reminder",
                        priority: "high", // "low" | "medium" | "high"
                        tone: "urgent" // "professional" | "urgent" | "exciting" | "instructional"
                    },
                    response: {
                        success: true,
                        data: {
                            title: "Gate 4 Express Entrance Opened",
                            message: "Tech Fest 2026 attendees: Gate 4 express turnstiles are now open to expedite entrance. Please have your digital QR pass ready on your device for immediate scanning."
                        }
                    },
                    status: 200
                },
                {
                    id: 'ai-status',
                    title: 'Get AI Provider Status',
                    method: 'GET',
                    endpoint: '/api/ai/status',
                    requiresAuth: false,
                    description: 'Returns the live AI provider health, configured model, active deployment flags, and whether the provider is dynamically controlled via MongoDB or server .env.',
                    request: null,
                    response: {
                        success: true,
                        data: {
                            status: "active",
                            activeProvider: "Gemini API",
                            source: "database",
                            dynamicConfig: {
                                provider: "gemini",
                                ngrokBaseUrl: "https://example.ngrok-free.app/v1",
                                localBaseUrl: "http://127.0.0.1:8080/v1"
                            },
                            flags: {
                                USE_LOCAL_LLM: false,
                                USE_NGROK_LLM: false,
                                USE_AI_API: true
                            },
                            details: {
                                model: "gemini-1.5-flash",
                                apiKeyConfigured: true
                            }
                        }
                    },
                    status: 200
                },
                {
                    id: 'ai-update-config',
                    title: 'Update AI Provider (Live Runtime)',
                    method: 'POST',
                    endpoint: '/api/ai/config',
                    requiresAuth: true,
                    description: 'Dynamically switches the active AI provider (Google Gemini, ngrok Qwen3 tunnel, or local LLM) at runtime without requiring a backend restart or container redeploy.',
                    request: {
                        provider: "ngrok", // "gemini" | "ngrok" | "local" | "disabled"
                        ngrokBaseUrl: "https://xxxx-xx-xx.ngrok-free.app/v1", // Required if provider is "ngrok"
                        model: "default" // Optional
                    },
                    response: {
                        success: true,
                        message: "AI provider successfully switched to [ngrok].",
                        data: {
                            status: "active",
                            activeProvider: "ngrok Qwen3",
                            source: "database",
                            dynamicConfig: {
                                provider: "ngrok",
                                ngrokBaseUrl: "https://xxxx-xx-xx.ngrok-free.app/v1"
                            }
                        }
                    },
                    status: 200
                },
                {
                    id: 'ai-event-assistant-chat',
                    title: 'AI Event Assistant Chat (POST /api/ai/chat)',
                    method: 'POST',
                    endpoint: '/api/ai/chat',
                    requiresAuth: true,
                    description: 'Intelligent AI assistant endpoint for authenticated organizers (also accessible via /api/ai/event-assistant/chat). Deterministically aggregates MongoDB metrics (ticket sales, live status, attendance check-ins, staff deployment, revenue) and passes the calculated facts to NVIDIA Nemotron (or configured LLM) for grounded natural language synthesis.',
                    request: {
                        message: "How many VIP tickets were sold today?",
                        eventId: "64a2b1c3d4e5f60012345678", // Optional: scopes query to specific event
                        context: { // Optional: conversation context for follow-up questions
                            dateKeyword: "today",
                            categoryName: "VIP"
                        }
                    },
                    response: {
                        success: true,
                        data: {
                            answer: "Ticket Sales (2026-10-24, IST):\n- Total Tickets Sold: 12\n- Total Confirmed Bookings: 8\n- Gross Revenue: ₹3,600\n\nCategory Breakdown:\n- VIP: 12 tickets sold (₹3,600)",
                            intent: "ticket_category_sales",
                            metrics: {
                                dateLabel: "2026-10-24",
                                totalBookings: 8,
                                totalTicketsSold: 12,
                                totalGrossRevenue: 3600,
                                totalCapacity: 200,
                                totalRemainingTickets: 188,
                                categoryBreakdown: [
                                    {
                                        category: "VIP",
                                        ticketsSold: 12,
                                        revenue: 3600
                                    }
                                ]
                            },
                            context: {
                                eventId: "64a2b1c3d4e5f60012345678",
                                eventTitle: "Tech Fest 2026",
                                dateKeyword: "today",
                                categoryName: "VIP",
                                intent: "ticket_category_sales"
                            }
                        }
                    },
                    status: 200
                }
            ]
        },

        {
            name: 'System',
            icon: <Server className="w-4 h-4 mr-2" />,
            endpoints: [
                {
                    id: 'system-health',
                    title: 'API Health Check',
                    method: 'GET',
                    endpoint: '/api/health-check',
                    description: 'Check if the API is running.',
                    request: null,
                    response: {
                        success: true,
                        message: "Event CRM Backend API is working"
                    },
                    status: 200
                }
            ]
        }
    ];


    const toggleGroup = (groupName) => {
        setOpenGroups(prev => ({ ...prev, [groupName]: !prev[groupName] }));
    };

    const handleCopy = async (id, text) => {
        const content = typeof text === 'string' ? text : JSON.stringify(text, null, 2);
        try {
            if (navigator.clipboard && window.isSecureContext) {
                await navigator.clipboard.writeText(content);
            } else {
                const textArea = document.createElement("textarea");
                textArea.value = content;
                textArea.style.position = "absolute";
                textArea.style.left = "-999999px";
                document.body.prepend(textArea);
                textArea.select();
                try {
                    document.execCommand('copy');
                } catch (error) {
                    console.error("Fallback copy failed", error);
                } finally {
                    textArea.remove();
                }
            }
            setCopiedStates({ ...copiedStates, [id]: true });
            setTimeout(() => setCopiedStates(prev => ({ ...prev, [id]: false })), 2000);
        } catch (err) {
            console.error('Failed to copy text: ', err);
        }
    };

    let currentApi = null;
    apiGroups.forEach(group => {
        const found = group.endpoints.find(e => e.id === activeEndpoint);
        if (found) currentApi = found;
    });

    const fullEndpointUrl = currentApi ? `${activeEnv.url}${currentApi.endpoint}` : '';

    const getMethodColor = (method) => {
        switch (method) {
            case 'GET': return 'text-[#0CBB52]';
            case 'POST': return 'text-[#FFB400]';
            case 'PUT': return 'text-[#097BED]';
            case 'DELETE': return 'text-[#EB2013]';
            default: return 'text-gray-500';
        }
    };

    const getStatusColor = (status) => {
        if (status >= 200 && status < 300) return 'text-[#0CBB52]';
        if (status >= 400 && status < 500) return 'text-[#EB2013]';
        return 'text-[#FFB400]';
    };

    const generateCurl = (api, url) => {
        if (!api || !url) return '';
        let curl = `curl -X ${api.method} '${url}' \\\n  -H 'Content-Type: application/json'`;

        if (api.requiresAuth) {
            curl += ` \\\n  -H 'Authorization: Bearer <token>'`;
        }

        if (api.request && (api.method === 'POST' || api.method === 'PUT' || api.method === 'PATCH')) {
            const body = JSON.stringify(api.request);
            curl += ` \\\n  -d '${body}'`;
        }

        return curl;
    };

    const syntaxHighlight = (json) => {
        if (!json) return '';
        const jsonStr = JSON.stringify(json, null, 2);
        return jsonStr
            .replace(/"(.*?)":/g, '<span style="color: #9cdcfe;">"$1"</span>:')
            .replace(/: "(.*?)"/g, ': <span style="color: #ce9178;">"$1"</span>')
            .replace(/: true/g, ': <span style="color: #569cd6;">true</span>')
            .replace(/: false/g, ': <span style="color: #569cd6;">false</span>')
            .replace(/: ([0-9]+)/g, ': <span style="color: #b5cea8;">$1</span>');
    };

    const apiSchema = {
        "@context": "https://schema.org",
        "@graph": [
            {
                "@type": "BreadcrumbList",
                "itemListElement": [
                    {
                        "@type": "ListItem",
                        "position": 1,
                        "name": "Home",
                        "item": "https://event-crm-web-app.vercel.app/"
                    },
                    {
                        "@type": "ListItem",
                        "position": 2,
                        "name": "API Documentation",
                        "item": "https://event-crm-web-app.vercel.app/api-docs"
                    }
                ]
            },
            {
                "@type": "TechArticle",
                "@id": "https://event-crm-web-app.vercel.app/api-docs#article",
                "headline": "EventCRM REST API Documentation",
                "description": "Interactive REST API documentation, request models, authentication, and endpoint parameters for EventCRM.",
                "url": "https://event-crm-web-app.vercel.app/api-docs",
                "inLanguage": "en-US"
            }
        ]
    };

    return (
        <div className="h-screen flex bg-[#212121] text-[#CCCCCC] font-sans overflow-hidden selection:bg-[#007acc] selection:text-white relative">
            <SEO 
                title="REST API & Webhook Documentation | EventCRM"
                description="Interactive REST API reference, request payloads, response models, and integration endpoints for EventCRM."
                canonicalPath="/api-docs"
                schema={apiSchema}
            />

            {/* Mobile Sidebar Backdrop */}
            {sidebarOpen && (
                <div 
                    onClick={() => setSidebarOpen(false)}
                    className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 md:hidden transition-opacity"
                    aria-hidden="true"
                />
            )}

            {/* Sidebar */}
            <div className={`
                w-72 bg-[#282828] border-r border-[#333333] flex flex-col flex-shrink-0 h-full select-none
                fixed inset-y-0 left-0 z-50 transition-transform duration-300 ease-in-out md:static md:translate-x-0
                ${sidebarOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full md:translate-x-0'}
            `}>
                {/* Header */}
                <div className="p-4 border-b border-[#333333] flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <h2 className="font-bold text-lg text-gray-200 tracking-wider">API-DOCS</h2>
                    </div>
                    <div className="flex items-center gap-1.5">
                        <a
                            href="https://github.com/Purvarajsinh39/EventCRM-WebApp/raw/main/Documentation/EventCRM%20Documentation.docx"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-1 text-[11px] font-medium text-blue-400 hover:text-blue-300 bg-[#252525] hover:bg-[#2e2e2e] border border-blue-900/50 px-2 py-1 rounded transition-colors"
                            title="Download Project Documentation (.docx)"
                        >
                            <Download className="w-3.5 h-3.5" />
                            <span>Docs</span>
                        </a>
                        <button
                            onClick={() => setSidebarOpen(false)}
                            className="md:hidden p-1.5 rounded hover:bg-[#333333] text-gray-400 hover:text-white transition-colors"
                            aria-label="Close sidebar"
                        >
                            <X className="w-5 h-5" />
                        </button>
                    </div>
                </div>

                {/* Search Bar Area */}
                <div className="p-3 border-b border-[#333333] flex items-center space-x-2">
                    <div className="bg-[#1e1e1e] border border-[#333333] rounded flex-1 flex items-center px-2 py-1">
                        <Search className="w-3.5 h-3.5 text-gray-400 mr-2" />
                        <input
                            type="text"
                            placeholder="Filter"
                            value={filterQuery}
                            onChange={(e) => setFilterQuery(e.target.value)}
                            className="bg-transparent border-none outline-none text-xs text-gray-200 w-full"
                        />
                    </div>
                </div>

                {/* Collections list */}
                <div className="flex-1 overflow-y-auto custom-scrollbar p-2">
                    <div className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2 px-2 flex items-center">
                        Collections
                    </div>
                    {apiGroups.map((group) => {
                        const filteredEndpoints = group.endpoints.filter(api =>
                            api.title?.toLowerCase().includes(filterQuery.toLowerCase()) ||
                            api.endpoint?.toLowerCase().includes(filterQuery.toLowerCase()) ||
                            api.method?.toLowerCase().includes(filterQuery.toLowerCase())
                        );

                        if (filteredEndpoints.length === 0 && filterQuery) return null;

                        return (
                            <div key={group.name} className="mb-1">
                                <button
                                    onClick={() => toggleGroup(group.name)}
                                    className="flex items-center w-full px-1 py-1.5 text-sm text-gray-300 hover:bg-[#333333] rounded transition-colors"
                                >
                                    {(openGroups[group.name] || filterQuery) ?
                                        <ChevronDown className="w-4 h-4 mr-1 text-gray-400" /> :
                                        <ChevronRight className="w-4 h-4 mr-1 text-gray-400" />
                                    }
                                    <div className="text-gray-400 opacity-70">{group.icon}</div>
                                    <span className="font-medium">{group.name}</span>
                                </button>

                                {(openGroups[group.name] || filterQuery) && (
                                    <div className="ml-5 border-l border-[#444] pl-1 pb-1">
                                        {filteredEndpoints.map(api => {
                                            if (api.isSubHeader) {
                                                return (
                                                    <div key={api.id} className="text-[10px] font-bold text-gray-500 uppercase tracking-wider px-2 mt-2 mb-1">
                                                        {api.title}
                                                    </div>
                                                );
                                            }

                                            const isActive = activeEndpoint === api.id;
                                            return (
                                                <button
                                                    key={api.id}
                                                    onClick={() => {
                                                        setActiveEndpoint(api.id);
                                                        setSidebarOpen(false);
                                                    }}
                                                    className={`flex items-center w-full text-left px-2 py-1.5 my-0.5 text-xs rounded transition-colors ${isActive ? 'bg-[#1a1a1a] text-white font-medium' : 'text-gray-300 hover:bg-[#333333]'
                                                        }`}
                                                >
                                                    <span className={`font-semibold w-10 mr-1 ${getMethodColor(api.method)}`}>
                                                        {api.method}
                                                    </span>
                                                    <span className="truncate">{api.title}</span>
                                                    {api.requiresAuth && <Shield className="w-3 h-3 ml-auto text-yellow-500 opacity-80" title="Requires Authentication" />}
                                                </button>
                                            );
                                        })}
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>

                {/* Bottom Left Environment Status Card with Tabs */}
                <div className="p-2.5 border-t border-[#333333] bg-[#202020] shrink-0 text-xs">
                    {/* Header with Title and Tabs */}
                    <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-1 bg-[#151515] p-0.5 rounded border border-[#2d2d2d]">
                            <button
                                onClick={() => setEnvTab('ai')}
                                className={`px-2 py-0.5 rounded text-[10px] font-semibold transition-all ${envTab === 'ai'
                                        ? 'bg-[#333333] text-purple-300 shadow-sm'
                                        : 'text-gray-400 hover:text-gray-200'
                                    }`}
                            >
                                AI Config
                            </button>
                            <button
                                onClick={() => setEnvTab('server')}
                                className={`px-2 py-0.5 rounded text-[10px] font-semibold transition-all ${envTab === 'server'
                                        ? 'bg-[#333333] text-orange-400 shadow-sm'
                                        : 'text-gray-400 hover:text-gray-200'
                                    }`}
                            >
                                Server .env
                            </button>
                        </div>

                        <span className="flex h-2 w-2 relative" title={`Status: ${aiEnvStatus.data?.status || 'unknown'}`}>
                            <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${aiEnvStatus.data?.status === 'active' ? 'bg-emerald-400' : 'bg-amber-400'
                                }`}></span>
                            <span className={`relative inline-flex rounded-full h-2 w-2 ${aiEnvStatus.data?.status === 'active' ? 'bg-emerald-500' : 'bg-amber-500'
                                }`}></span>
                        </span>
                    </div>

                    {/* Tab 1: AI Configuration Details */}
                    {envTab === 'ai' && (
                        <div>
                            {aiEnvStatus.loading ? (
                                <div className="space-y-1.5 animate-pulse">
                                    <div className="bg-[#171717] rounded border border-[#2d2d2d] px-2 py-2 flex flex-col gap-1.5">
                                        <div className="flex justify-between items-center">
                                            <div className="h-2.5 w-16 bg-[#2d2d2d] rounded"></div>
                                            <div className="h-3 w-20 bg-[#2d2d2d] rounded"></div>
                                        </div>
                                    </div>
                                    <div className="bg-[#181818] rounded border border-[#2d2d2d] p-2 space-y-2">
                                        <div className="flex justify-between items-center">
                                            <div className="h-2.5 w-20 bg-[#282828] rounded"></div>
                                            <div className="h-3 w-8 bg-[#282828] rounded"></div>
                                        </div>
                                        <div className="flex justify-between items-center">
                                            <div className="h-2.5 w-20 bg-[#282828] rounded"></div>
                                            <div className="h-3 w-8 bg-[#282828] rounded"></div>
                                        </div>
                                        <div className="flex justify-between items-center">
                                            <div className="h-2.5 w-20 bg-[#282828] rounded"></div>
                                            <div className="h-3 w-8 bg-[#282828] rounded"></div>
                                        </div>
                                    </div>
                                    <div className="h-7 w-full bg-[#181818] border border-[#2d2d2d] rounded"></div>
                                </div>
                            ) : (
                                <>
                                    {/* Active Provider Pill */}
                                    <div className="bg-[#171717] rounded border border-[#2d2d2d] px-2 py-1 mb-1.5 flex flex-col gap-1">
                                        <div className="flex items-center justify-between">
                                            <span className="text-[10px] text-gray-400 font-mono">Active Provider</span>
                                            <span className="text-[11px] font-bold text-emerald-400 font-mono truncate max-w-[130px]" title={aiEnvStatus.data?.activeProvider || ''}>
                                                {aiEnvStatus.data?.activeProvider || aiEnvStatus.error || 'Disabled'}
                                            </span>
                                        </div>
                                        {aiEnvStatus.data?.source && (
                                            <div className="flex items-center justify-between text-[9px] pt-1 border-t border-[#252525]">
                                                <span className="text-gray-500">SOURCE</span>
                                                <span className={`px-1 rounded text-[9px] font-semibold ${
                                                    aiEnvStatus.data.source === 'database' 
                                                        ? 'bg-amber-950/80 text-amber-300 border border-amber-800/60' 
                                                        : 'bg-[#222222] text-gray-400'
                                                }`}>
                                                    {aiEnvStatus.data.source === 'database' ? 'Dynamic DB (Live)' : 'Server .env'}
                                                </span>
                                            </div>
                                        )}
                                    </div>

                                    {/* AI Flags Breakdown */}
                                    <div className="bg-[#181818] rounded border border-[#2d2d2d] p-1.5 space-y-1 font-mono text-[10px]">
                                        <div className="flex items-center justify-between">
                                            <span className="text-gray-400 truncate">USE_LOCAL_LLM</span>
                                            <span className={`px-1.5 py-0.2 rounded text-[9px] font-bold ${aiEnvStatus.data?.flags?.USE_LOCAL_LLM
                                                    ? 'bg-emerald-950/80 text-emerald-400 border border-emerald-800/60'
                                                    : 'bg-[#222222] text-gray-500'
                                                }`}>
                                                {aiEnvStatus.data ? String(aiEnvStatus.data.flags.USE_LOCAL_LLM) : '...'}
                                            </span>
                                        </div>

                                        <div className="flex items-center justify-between">
                                            <span className="text-gray-400 truncate">USE_NGROK_LLM</span>
                                            <span className={`px-1.5 py-0.2 rounded text-[9px] font-bold ${aiEnvStatus.data?.flags?.USE_NGROK_LLM
                                                    ? 'bg-emerald-950/80 text-emerald-400 border border-emerald-800/60'
                                                    : 'bg-[#222222] text-gray-500'
                                                }`}>
                                                {aiEnvStatus.data ? String(aiEnvStatus.data.flags.USE_NGROK_LLM) : '...'}
                                            </span>
                                        </div>

                                        <div className="flex items-center justify-between">
                                            <span className="text-gray-400 truncate">USE_AI_API</span>
                                            <span className={`px-1.5 py-0.2 rounded text-[9px] font-bold ${aiEnvStatus.data?.flags?.USE_AI_API
                                                    ? 'bg-emerald-950/80 text-emerald-400 border border-emerald-800/60'
                                                    : 'bg-[#222222] text-gray-500'
                                                }`}>
                                                {aiEnvStatus.data ? String(aiEnvStatus.data.flags.USE_AI_API) : '...'}
                                            </span>
                                        </div>

                                        {aiEnvStatus.data?.details?.model && (
                                            <div className="pt-1 border-t border-[#2a2a2a] flex items-center justify-between text-[9px]">
                                                <span className="text-gray-500">MODEL</span>
                                                <span className="text-purple-300 truncate max-w-[125px]" title={aiEnvStatus.data.details.model}>
                                                    {aiEnvStatus.data.details.model}
                                                </span>
                                            </div>
                                        )}
                                    </div>

                                    {/* Live Runtime Toggle Button */}
                                    <button
                                        onClick={() => setAiModalOpen(true)}
                                        className="w-full mt-2 py-1.5 px-2 rounded bg-[#171717] hover:bg-[#252525] border border-[#333333] hover:border-[#FF6C37] text-gray-300 hover:text-white flex items-center justify-center gap-1.5 font-medium text-[10px] transition-colors"
                                    >
                                        <Sparkles className="w-3 h-3 text-[#FF6C37]" />
                                        <span>Switch Engine (Live)</span>
                                    </button>
                                </>
                            )}
                        </div>
                    )}

                    {/* Tab 2: Server .env Config (OTP, Static OTP, Frontend URL, Services) */}
                    {envTab === 'server' && (
                        <div className="bg-[#181818] rounded border border-[#2d2d2d] p-1.5 space-y-1 font-mono text-[10px]">
                            {/* OTP Config */}
                            <div className="flex items-center justify-between">
                                <span className="text-gray-400">STATIC_OTP</span>
                                <span className="px-1.5 py-0.2 bg-amber-950/60 text-amber-300 border border-amber-800/50 rounded font-bold text-[10px]">
                                    {aiEnvStatus.data?.serverEnv?.otp?.staticOtp || '135790'}
                                </span>
                            </div>

                            <div className="flex items-center justify-between">
                                <span className="text-gray-400">OTP_RANDOM</span>
                                <span className={`px-1.5 py-0.2 rounded text-[9px] font-bold ${aiEnvStatus.data?.serverEnv?.otp?.random
                                        ? 'bg-emerald-950/80 text-emerald-400'
                                        : 'bg-[#222222] text-gray-400'
                                    }`}>
                                    {aiEnvStatus.data ? String(aiEnvStatus.data.serverEnv.otp.random) : 'false'}
                                </span>
                            </div>

                            <div className="flex items-center justify-between">
                                <span className="text-gray-400">OTP_EXPIRES</span>
                                <span className="text-gray-300">
                                    {aiEnvStatus.data?.serverEnv?.otp?.expiresMinutes || '1'} min
                                </span>
                            </div>

                            {/* Backend Port & Frontend URL */}
                            <div className="pt-1 border-t border-[#2a2a2a] flex items-center justify-between">
                                <span className="text-gray-400">PORT</span>
                                <span className="text-blue-400 font-semibold">{aiEnvStatus.data?.serverEnv?.port || '5000'}</span>
                            </div>

                            <div className="flex items-center justify-between">
                                <span className="text-gray-400">FRONTEND</span>
                                <span className="text-gray-300 truncate max-w-[110px]" title={aiEnvStatus.data?.serverEnv?.frontendUrl || ''}>
                                    {aiEnvStatus.data?.serverEnv?.frontendUrl ? new URL(aiEnvStatus.data.serverEnv.frontendUrl).host : '3000'}
                                </span>
                            </div>

                            {/* SMS Gateway (Textbee) */}
                            <div className="pt-1 border-t border-[#2a2a2a] flex items-center justify-between">
                                <span className="text-gray-400">SMS (Textbee)</span>
                                <span className={`px-1.5 py-0.2 rounded text-[9px] font-bold ${
                                    aiEnvStatus.data?.serverEnv?.services?.textbeeConfigured
                                        ? 'bg-emerald-950/80 text-emerald-400 border border-emerald-800/60'
                                        : 'bg-[#222222] text-gray-500'
                                }`}>
                                    {aiEnvStatus.data?.serverEnv?.services?.textbeeConfigured ? 'Ready' : 'Not set'}
                                </span>
                            </div>

                            {/* Services Check */}
                            <div className="pt-1 border-t border-[#2a2a2a] flex items-center justify-between text-[9px]">
                                <span className="text-gray-500">SERVICES</span>
                                <span className="text-emerald-400 flex items-center gap-1">
                                    <span>Email</span> • <span>SMS</span> • <span>Razorpay</span>
                                </span>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Main Workspace */}
            <div className="flex-1 flex flex-col h-full bg-[#1e1e1e] overflow-hidden min-w-0">

                {/* Tabs Bar & Environment Selector */}
                <div className="flex border-b border-[#333333] bg-[#2b2b2b] px-2 h-[38px] shrink-0 justify-between items-center relative">
                    <div className="flex items-center overflow-hidden mr-2">
                        {/* Hamburger button for mobile/tablet */}
                        <button
                            onClick={() => setSidebarOpen(true)}
                            className="md:hidden mr-2 p-1.5 rounded hover:bg-[#383838] text-gray-300 hover:text-white transition-colors shrink-0"
                            title="Toggle Collections"
                            aria-label="Open sidebar"
                        >
                            <Menu className="w-4 h-4" />
                        </button>

                        <div className="flex items-center px-2.5 sm:px-4 py-1.5 bg-[#1e1e1e] text-xs sm:text-sm text-gray-200 border-t-2 border-[#FF6C37] rounded-t-md font-medium truncate">
                            <span className={`font-bold mr-1.5 sm:mr-2 text-[10px] shrink-0 ${getMethodColor(currentApi?.method)}`}>{currentApi?.method}</span>
                            <span className="truncate">{currentApi?.title}</span>
                        </div>
                    </div>

                    {/* Right Toolbar: Environment Selector & AI Engine Switcher */}
                    <div className="flex items-center gap-2 shrink-0">
                        {/* Download Documentation (.docx) Button */}
                        <a
                            href="/documentation/EventCRM Documentation.docx"
                            download="EventCRM Documentation.docx"
                            className="flex items-center gap-1.5 text-[11px] sm:text-xs text-gray-300 hover:text-white bg-[#1e1e1e] hover:bg-[#333333] border border-[#3e3e3e] hover:border-blue-500/60 px-2.5 py-1 rounded transition-all group"
                            title="Download EventCRM Documentation (.docx)"
                        >
                            <Download className="w-3.5 h-3.5 text-blue-400 group-hover:text-blue-300" />
                            <span className="hidden sm:inline font-medium">Docs</span>
                            <span className="text-[9px] uppercase tracking-wider px-1 py-0.2 rounded bg-blue-950/60 text-blue-300 border border-blue-800/40 font-bold hidden md:inline">
                                .DOCX
                            </span>
                        </a>

                        {/* Download Presentation (.pptx) Button */}
                        <a
                            href="/documentation/EventCRM_Presentation.pptx"
                            download="EventCRM_Presentation.pptx"
                            className="flex items-center gap-1.5 text-[11px] sm:text-xs text-gray-300 hover:text-white bg-[#1e1e1e] hover:bg-[#333333] border border-[#3e3e3e] hover:border-orange-500/60 px-2.5 py-1 rounded transition-all group"
                            title="Download EventCRM Presentation (.pptx)"
                        >
                            <Download className="w-3.5 h-3.5 text-orange-400 group-hover:text-orange-300" />
                            <span className="hidden sm:inline font-medium">PPT</span>
                            <span className="text-[9px] uppercase tracking-wider px-1 py-0.2 rounded bg-orange-950/60 text-orange-300 border border-orange-800/40 font-bold hidden md:inline">
                                .PPTX
                            </span>
                        </a>

                        {/* AI Engine & Model Configuration quick button */}
                        <button
                            onClick={() => setAiModalOpen(true)}
                            className="flex items-center gap-1.5 text-[11px] sm:text-xs text-gray-300 hover:text-white bg-[#1e1e1e] hover:bg-[#333333] border border-[#3e3e3e] hover:border-[#FF6C37]/60 px-2 sm:px-2.5 py-1 rounded transition-all"
                            title="Switch AI engine dynamically without redeploying the backend server"
                        >
                            <Sparkles className="w-3.5 h-3.5 text-[#FF6C37] shrink-0" />
                            <span className="hidden xs:inline sm:inline font-medium">AI Engine</span>
                            <span className="text-[9px] uppercase tracking-wider px-1 py-0.2 rounded bg-[#2a2a2a] text-[#FF6C37] border border-[#FF6C37]/30 font-bold hidden md:inline">
                                Live Toggle
                            </span>
                        </button>

                        {/* Environment Selector Dropdown */}
                        <div className="relative">
                            <button
                                onClick={() => setEnvDropdownOpen(!envDropdownOpen)}
                                className="flex items-center text-[11px] sm:text-xs text-gray-300 hover:text-white hover:bg-[#333333] px-2 py-1 rounded transition-colors"
                            >
                                <Globe className="w-3.5 h-3.5 mr-1 sm:mr-1.5 opacity-70 shrink-0" />
                                <span className="hidden sm:inline">{activeEnv.name} Environment</span>
                                <span className="sm:hidden">{activeEnv.name}</span>
                                <ChevronDown className="w-3 h-3 ml-1 shrink-0" />
                            </button>

                            {envDropdownOpen && (
                                <div className="absolute right-0 top-full mt-1 w-56 bg-[#252525] border border-[#333333] rounded-md shadow-xl z-50 overflow-hidden">
                                    {environments.map(env => (
                                        <button
                                            key={env.name}
                                            onClick={() => { setActiveEnv(env); setEnvDropdownOpen(false); }}
                                            className={`w-full text-left px-4 py-2 text-xs flex flex-col hover:bg-[#333333] ${activeEnv.name === env.name ? 'bg-[#333333]' : ''}`}
                                        >
                                            <span className="font-semibold text-gray-200 mb-0.5">{env.name}</span>
                                            <span className="text-gray-500 font-mono truncate">{env.url}</span>
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>

                </div>

                {currentApi ? (
                    <div className="flex-1 flex flex-col p-2.5 sm:p-4 overflow-y-auto sm:overflow-hidden gap-3 sm:gap-4 min-h-0">

                        {/* URL Bar */}
                        <div className="flex flex-col sm:flex-row sm:h-10 shrink-0 shadow-sm border border-[#333333] rounded bg-[#2b2b2b] overflow-hidden">
                            <div className="flex items-center justify-between sm:justify-start px-3 py-1.5 sm:py-0 border-b sm:border-b-0 sm:border-r border-[#333333] bg-[#2b2b2b] text-xs sm:text-sm font-semibold select-none">
                                <span className={getMethodColor(currentApi.method)}>{currentApi.method}</span>
                                <span className="text-[11px] text-gray-500 font-mono sm:hidden truncate ml-2">HTTP</span>
                            </div>
                            <div className="flex-1 px-3 py-1.5 sm:py-2 font-mono text-xs sm:text-sm text-gray-300 bg-[#1e1e1e] overflow-x-auto whitespace-nowrap scrollbar-hide flex items-center">
                                {fullEndpointUrl}
                            </div>
                            <div className="flex items-center border-t sm:border-t-0 sm:border-l border-[#333333] divide-x divide-[#333333] bg-[#2b2b2b]">
                                <button
                                    onClick={() => handleCopy(`curl-${currentApi.id}`, generateCurl(currentApi, fullEndpointUrl))}
                                    className="flex-1 sm:flex-none bg-[#2b2b2b] hover:bg-[#444444] text-gray-300 hover:text-white px-3 py-1.5 sm:py-0 h-full transition-colors flex items-center justify-center"
                                    title="Copy as cURL"
                                >
                                    {copiedStates[`curl-${currentApi.id}`] ? <Check className="w-3.5 h-3.5 text-[#0CBB52]" /> : <Terminal className="w-3.5 h-3.5" />}
                                    <span className="ml-1.5 text-xs font-medium">cURL</span>
                                </button>
                                <button
                                    onClick={() => handleCopy(`url-${currentApi.id}`, fullEndpointUrl)}
                                    className="flex-1 sm:flex-none bg-[#2b2b2b] hover:bg-[#444444] text-gray-300 hover:text-white px-3 py-1.5 sm:py-0 h-full transition-colors flex items-center justify-center"
                                    title="Copy Endpoint"
                                >
                                    {copiedStates[`url-${currentApi.id}`] ? <Check className="w-3.5 h-3.5 text-[#0CBB52]" /> : <Copy className="w-3.5 h-3.5" />}
                                    <span className="ml-1.5 text-xs font-medium sm:hidden">URL</span>
                                </button>
                            </div>
                        </div>

                        {/* Description Area */}
                        {currentApi.description && (
                            <div className="text-xs sm:text-sm text-gray-300 bg-[#252525] p-2.5 sm:p-3 rounded border border-[#333333] shrink-0">
                                {currentApi.description}
                            </div>
                        )}

                        {/* Request Area */}
                        <div className="flex-1 flex flex-col border border-[#333333] rounded bg-[#1e1e1e] overflow-hidden min-h-[160px] sm:min-h-0 relative">
                            {/* Request Tabs */}
                            <div className="flex justify-between border-b border-[#333333] px-3 sm:px-4 pt-1 bg-[#252525]">
                                <button className="px-3 sm:px-4 py-1.5 sm:py-2 text-xs font-semibold text-[#CCCCCC] border-b-2 border-[#FF6C37]">
                                    Body
                                </button>
                                {currentApi.request && (
                                    <button
                                        onClick={() => handleCopy(`req-${currentApi.id}`, currentApi.request)}
                                        className="mb-1 p-1 rounded hover:bg-[#333333] text-gray-400 hover:text-gray-200 transition-colors z-10 flex items-center gap-1 text-xs"
                                        title="Copy Request"
                                    >
                                        {copiedStates[`req-${currentApi.id}`] ? <Check className="w-3.5 h-3.5 text-[#0CBB52]" /> : <Copy className="w-3.5 h-3.5" />}
                                    </button>
                                )}
                            </div>

                            {/* Request Content */}
                            <div className="flex-1 overflow-y-auto bg-[#1e1e1e] p-2 custom-scrollbar relative">
                                {currentApi.requiresAuth && (
                                    <div className="mb-2">
                                        <div className="text-[11px] sm:text-xs font-semibold text-gray-400 mb-1 ml-2">Headers</div>
                                        <pre className="text-xs sm:text-sm font-mono text-[#ce9178] p-2 bg-[#252525] rounded border border-[#333] overflow-x-auto">
                                            <code>{`{\n  "Authorization": "Bearer <token>"\n}`}</code>
                                        </pre>
                                        <div className="text-[11px] sm:text-xs font-semibold text-gray-400 mt-3 sm:mt-4 mb-1 ml-2">Body</div>
                                    </div>
                                )}
                                {currentApi.request ? (
                                    <pre className="text-xs sm:text-sm font-mono text-gray-300 p-2 overflow-x-auto">
                                        <code dangerouslySetInnerHTML={{ __html: syntaxHighlight(currentApi.request) }}></code>
                                    </pre>
                                ) : (
                                    <div className="text-[#888888] text-xs sm:text-sm italic p-4 text-center mt-4">This request does not have a body</div>
                                )}
                            </div>
                        </div>

                        {/* Drag Handle Area (Visual only) */}
                        <div className="h-1 bg-[#333333] cursor-row-resize hover:bg-[#FF6C37] transition-colors rounded shrink-0 hidden sm:block"></div>

                        {/* Response Area */}
                        <div className="flex-1 flex flex-col border border-[#333333] rounded bg-[#1e1e1e] overflow-hidden min-h-[160px] sm:min-h-0">
                            {/* Response Header/Tabs */}
                            <div className="flex items-center justify-between border-b border-[#333333] bg-[#252525] px-3 sm:pr-4 sm:px-0">
                                <div className="flex pt-1 sm:px-4">
                                    <button className="px-3 sm:px-4 py-1.5 sm:py-2 text-xs font-semibold text-[#CCCCCC] border-b-2 border-[#FF6C37]">
                                        Body
                                    </button>
                                </div>

                                <div className="flex items-center space-x-2 sm:space-x-4 text-xs font-mono">
                                    <button
                                        onClick={() => handleCopy(`res-${currentApi.id}`, currentApi.response)}
                                        className="p-1 rounded hover:bg-[#333333] text-gray-400 hover:text-gray-200 transition-colors flex items-center mr-1 sm:mr-2"
                                        title="Copy Response"
                                    >
                                        {copiedStates[`res-${currentApi.id}`] ? <Check className="w-3.5 h-3.5 text-[#0CBB52]" /> : <Copy className="w-3.5 h-3.5" />}
                                    </button>
                                    <div className="flex items-center">
                                        <span className="text-[#888888] mr-1">Status:</span>
                                        <span className={`font-medium ${getStatusColor(currentApi.status)}`}>{currentApi.status} OK</span>
                                    </div>
                                </div>
                            </div>

                            {/* Response Content */}
                            <div className="flex-1 overflow-y-auto bg-[#1e1e1e] p-2 custom-scrollbar">
                                <pre className="text-xs sm:text-sm font-mono text-gray-300 p-2 overflow-x-auto">
                                    <code dangerouslySetInnerHTML={{ __html: syntaxHighlight(currentApi.response) }}></code>
                                </pre>
                            </div>
                        </div>

                    </div>
                ) : (
                    <div className="flex-1 flex items-center justify-center text-[#888888] flex-col">
                        <div className="opacity-20 mb-4">
                            <Server className="w-20 h-20" />
                        </div>
                        <p className="text-sm font-medium">Select a request from the sidebar to view details</p>
                    </div>
                )}
            </div>

            {/* AI Engine & Model Configuration Modal (Live Runtime Toggle) */}
            {aiModalOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-2 sm:p-4 overflow-y-auto">
                    {/* Backdrop */}
                    <div
                        className="fixed inset-0 bg-black/80 backdrop-blur-sm transition-opacity"
                        onClick={() => !isSavingAiConfig && setAiModalOpen(false)}
                    />

                    {/* Modal Window styled exactly like ApiDoc / Postman Dark */}
                    <div className="relative bg-[#1e1e1e] border border-[#383838] rounded-xl sm:rounded-md shadow-2xl w-full max-w-2xl max-h-[92vh] flex flex-col overflow-hidden text-[#CCCCCC] font-sans my-auto">
                        {/* Modal Header */}
                        <div className="flex items-center justify-between px-3.5 sm:px-5 py-2.5 sm:py-3 border-b border-[#333333] bg-[#252525] shrink-0">
                            <div className="flex items-center gap-2 min-w-0 pr-2">
                                <Sparkles className="w-4 h-4 text-[#FF6C37] shrink-0" />
                                <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                                    <h3 className="text-xs sm:text-sm font-semibold text-white tracking-wide truncate">
                                        AI Engine & Model Config
                                    </h3>
                                    <span className="text-[8px] sm:text-[9px] uppercase tracking-wider px-1.5 py-0.5 rounded bg-[#1e1e1e] text-[#FF6C37] border border-[#FF6C37]/40 font-mono font-bold shrink-0">
                                        Live Toggle
                                    </span>
                                </div>
                            </div>

                            <button
                                onClick={() => !isSavingAiConfig && setAiModalOpen(false)}
                                disabled={isSavingAiConfig}
                                className="p-1 sm:p-1.5 rounded text-gray-400 hover:text-white hover:bg-[#333333] transition-colors disabled:opacity-50 shrink-0"
                                aria-label="Close"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        </div>

                        {/* Modal Subtitle bar */}
                        <div className="px-3.5 sm:px-5 py-2 bg-[#181818] border-b border-[#2d2d2d] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-1 text-[10px] sm:text-[11px] text-[#888888] shrink-0">
                            <span className="truncate max-w-full">Switch AI engines dynamically without server restart.</span>
                            <div className="flex items-center gap-1.5 font-mono text-[10px] shrink-0">
                                <span className="text-gray-500">ENV:</span>
                                <span className="text-gray-300 font-semibold">{activeEnv.name}</span>
                            </div>
                        </div>

                        {/* Modal Form Content - Scrollable on mobile */}
                        <form onSubmit={handleApplyAiConfig} className="p-3.5 sm:p-5 space-y-3 sm:space-y-4 overflow-y-auto custom-scrollbar flex-1">
                            {/* Current Active Provider Status bar */}
                            <div className="p-2 sm:p-2.5 rounded bg-[#181818] border border-[#2d2d2d] flex flex-wrap items-center justify-between gap-1.5 sm:gap-2 text-xs font-mono">
                                <div className="flex items-center flex-wrap gap-1.5 sm:gap-2">
                                    <span className="w-2 h-2 rounded-full bg-[#0CBB52] animate-ping shrink-0"></span>
                                    <span className="text-gray-400 text-[11px] sm:text-xs">Active:</span>
                                    <span className="text-[#0CBB52] font-bold text-[11px] sm:text-xs">
                                        {aiEnvStatus.data?.activeProvider || 'Loading...'}
                                    </span>
                                    {aiEnvStatus.data?.source && (
                                        <span className={`text-[9px] px-1 py-0.2 rounded font-semibold ${
                                            aiEnvStatus.data.source === 'database'
                                                ? 'bg-amber-950/80 text-amber-300 border border-amber-800/60'
                                                : 'bg-[#252525] text-gray-400'
                                        }`}>
                                            {aiEnvStatus.data.source === 'database' ? 'Dynamic DB' : '.env'}
                                        </span>
                                    )}
                                </div>

                                {aiEnvStatus.data?.details?.model && (
                                    <div className="text-[10px] text-gray-400 flex items-center gap-1 truncate max-w-full">
                                        <span>Model:</span>
                                        <span className="text-purple-300 font-semibold truncate">{aiEnvStatus.data.details.model}</span>
                                    </div>
                                )}
                            </div>

                            {/* Feedback Notification */}
                            {saveFeedback && (
                                <div className={`p-2.5 rounded text-xs font-mono flex items-center gap-2 border ${
                                    saveFeedback.type === 'success'
                                        ? 'bg-emerald-950/40 text-emerald-300 border-emerald-800/60'
                                        : 'bg-red-950/40 text-red-300 border-red-800/60'
                                }`}>
                                    {saveFeedback.type === 'success' ? (
                                        <Check className="w-4 h-4 text-[#0CBB52] shrink-0" />
                                    ) : (
                                        <AlertCircle className="w-4 h-4 text-[#EB2013] shrink-0" />
                                    )}
                                    <span className="break-words">{saveFeedback.message}</span>
                                </div>
                            )}

                            {/* Engine Selection Section */}
                            <div>
                                <div className="text-[10px] sm:text-[11px] font-semibold text-gray-400 uppercase tracking-wider mb-1.5 sm:mb-2 font-mono">
                                    Target Engine
                                </div>
                                <div className="grid grid-cols-1 xs:grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-2.5">
                                    {/* NVIDIA Nemotron 3.5 */}
                                    <div
                                        onClick={() => setSelectedProvider('nvidia')}
                                        className={`cursor-pointer rounded border p-2.5 sm:p-3 transition-colors ${
                                            selectedProvider === 'nvidia'
                                                ? 'border-[#0CBB52] bg-[#252525] text-white shadow-sm'
                                                : 'border-[#333333] bg-[#181818] text-[#888888] hover:border-[#444444] hover:text-[#cccccc]'
                                        }`}
                                    >
                                        <div className="flex items-center justify-between mb-1">
                                            <div className="flex items-center gap-1.5 font-semibold text-xs text-white">
                                                <Cpu className="w-3.5 h-3.5 text-[#0CBB52] shrink-0" />
                                                <span className="truncate">NVIDIA Nemotron</span>
                                            </div>
                                            {selectedProvider === 'nvidia' && (
                                                <span className="w-2 h-2 rounded-full bg-[#0CBB52] shrink-0"></span>
                                            )}
                                        </div>
                                        <p className="text-[10px] sm:text-[11px] text-gray-400 font-mono leading-relaxed">
                                            Hosted nemotron-3.5-bolt via NVIDIA NIM.
                                        </p>
                                    </div>

                                    {/* Gemini Cloud API */}
                                    <div
                                        onClick={() => setSelectedProvider('gemini')}
                                        className={`cursor-pointer rounded border p-2.5 sm:p-3 transition-colors ${
                                            selectedProvider === 'gemini'
                                                ? 'border-[#FF6C37] bg-[#252525] text-white'
                                                : 'border-[#333333] bg-[#181818] text-[#888888] hover:border-[#444444] hover:text-[#cccccc]'
                                        }`}
                                    >
                                        <div className="flex items-center justify-between mb-1">
                                            <div className="flex items-center gap-1.5 font-semibold text-xs text-white">
                                                <Globe className="w-3.5 h-3.5 text-[#097BED] shrink-0" />
                                                <span className="truncate">Google Gemini</span>
                                            </div>
                                            {selectedProvider === 'gemini' && (
                                                <span className="w-2 h-2 rounded-full bg-[#FF6C37] shrink-0"></span>
                                            )}
                                        </div>
                                        <p className="text-[10px] sm:text-[11px] text-gray-400 font-mono leading-relaxed">
                                            Cloud Gemini API with server key.
                                        </p>
                                    </div>

                                    {/* ngrok Custom LLM Tunnel */}
                                    <div
                                        onClick={() => setSelectedProvider('ngrok')}
                                        className={`cursor-pointer rounded border p-2.5 sm:p-3 transition-colors ${
                                            selectedProvider === 'ngrok'
                                                ? 'border-[#FF6C37] bg-[#252525] text-white'
                                                : 'border-[#333333] bg-[#181818] text-[#888888] hover:border-[#444444] hover:text-[#cccccc]'
                                        }`}
                                    >
                                        <div className="flex items-center justify-between mb-1">
                                            <div className="flex items-center gap-1.5 font-semibold text-xs text-white">
                                                <Link2 className="w-3.5 h-3.5 text-purple-400 shrink-0" />
                                                <span className="truncate">ngrok Tunnel</span>
                                            </div>
                                            {selectedProvider === 'ngrok' && (
                                                <span className="w-2 h-2 rounded-full bg-[#FF6C37] shrink-0"></span>
                                            )}
                                        </div>
                                        <p className="text-[10px] sm:text-[11px] text-gray-400 font-mono leading-relaxed">
                                            HTTPS tunnel to custom Qwen3 remote.
                                        </p>
                                    </div>

                                    {/* Local Qwen3 */}
                                    <div
                                        onClick={() => setSelectedProvider('local')}
                                        className={`cursor-pointer rounded border p-2.5 sm:p-3 transition-colors ${
                                            selectedProvider === 'local'
                                                ? 'border-[#FF6C37] bg-[#252525] text-white'
                                                : 'border-[#333333] bg-[#181818] text-[#888888] hover:border-[#444444] hover:text-[#cccccc]'
                                        }`}
                                    >
                                        <div className="flex items-center justify-between mb-1">
                                            <div className="flex items-center gap-1.5 font-semibold text-xs text-white">
                                                <Cpu className="w-3.5 h-3.5 text-[#FFB400] shrink-0" />
                                                <span className="truncate">Local Qwen3</span>
                                            </div>
                                            {selectedProvider === 'local' && (
                                                <span className="w-2 h-2 rounded-full bg-[#FF6C37] shrink-0"></span>
                                            )}
                                        </div>
                                        <p className="text-[10px] sm:text-[11px] text-gray-400 font-mono leading-relaxed">
                                            Localhost 127.0.0.1:8080/v1 endpoint.
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Conditional NVIDIA Model Field */}
                            {selectedProvider === 'nvidia' && (
                                <div className="p-2.5 sm:p-3 rounded border border-[#383838] bg-[#181818] space-y-2">
                                    <div className="flex flex-wrap items-center justify-between gap-1">
                                        <label className="text-[10px] sm:text-[11px] font-semibold text-gray-300 font-mono">
                                            NVIDIA MODEL IDENTIFIER
                                        </label>
                                        <span className="text-[9px] sm:text-[10px] text-gray-500 font-mono">build.nvidia.com catalog</span>
                                    </div>
                                    <input
                                        type="text"
                                        value={nvidiaModel}
                                        onChange={(e) => setNvidiaModel(e.target.value)}
                                        placeholder="nvidia/nemotron-3.5-bolt-e4b"
                                        className="w-full px-2.5 py-1.5 border border-[#333333] rounded bg-[#1e1e1e] text-xs font-mono text-emerald-400 focus:outline-none focus:border-[#0CBB52] transition-colors"
                                    />
                                    {/* Quick Presets */}
                                    <div className="flex flex-wrap items-center gap-1 sm:gap-1.5 pt-0.5">
                                        <span className="text-[9px] sm:text-[10px] text-gray-500 font-mono">Presets:</span>
                                        {[
                                            { label: 'nemotron-3.5-bolt', id: 'nvidia/nemotron-3.5-bolt-e4b' },
                                            { label: 'gpt-oss-20b', id: 'openai/gpt-oss-20b' },
                                            { label: 'nemotron-4-340b', id: 'nvidia/nemotron-4-340b-instruct' },
                                            { label: 'llama-3.1-70b', id: 'meta/llama-3.1-70b-instruct' },
                                            { label: 'mistral-large-2', id: 'mistralai/mistral-large-2-instruct' }
                                        ].map(preset => (
                                            <button
                                                key={preset.id}
                                                type="button"
                                                onClick={() => setNvidiaModel(preset.id)}
                                                className={`text-[9px] sm:text-[10px] px-1.5 sm:px-2 py-0.5 rounded font-mono border transition-all ${
                                                    nvidiaModel === preset.id
                                                        ? 'bg-[#0CBB52]/20 border-[#0CBB52] text-emerald-300'
                                                        : 'bg-[#252525] border-[#383838] text-gray-400 hover:text-white hover:border-gray-500'
                                                }`}
                                            >
                                                {preset.label}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Conditional ngrok URL Field */}
                            {selectedProvider === 'ngrok' && (
                                <div className="p-2.5 sm:p-3 rounded border border-[#383838] bg-[#181818] space-y-1.5">
                                    <div className="flex flex-wrap items-center justify-between gap-1">
                                        <label className="text-[10px] sm:text-[11px] font-semibold text-gray-300 font-mono">
                                            NGROK TUNNEL URL
                                        </label>
                                        <span className="text-[9px] sm:text-[10px] text-gray-500 font-mono">Include /v1 suffix</span>
                                    </div>
                                    <input
                                        type="text"
                                        value={ngrokUrl}
                                        onChange={(e) => setNgrokUrl(e.target.value)}
                                        placeholder="https://xxxx-xx-xx.ngrok-free.app/v1"
                                        className="w-full px-2.5 py-1.5 border border-[#333333] rounded bg-[#1e1e1e] text-xs font-mono text-[#ce9178] focus:outline-none focus:border-[#FF6C37] transition-colors"
                                    />
                                </div>
                            )}

                            {/* Modal Footer styled like ApiDoc's request/response bar */}
                            <div className="pt-2.5 sm:pt-3 border-t border-[#333333] flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5">
                                <span className="text-[9px] sm:text-[10px] text-gray-500 font-mono text-center sm:text-left">
                                    Instant switch across Description & Announcements APIs
                                </span>
                                <div className="flex items-center justify-end gap-2 shrink-0">
                                    <button
                                        type="button"
                                        onClick={() => setAiModalOpen(false)}
                                        disabled={isSavingAiConfig}
                                        className="flex-1 sm:flex-none px-3 py-1.5 text-xs text-gray-400 hover:text-white hover:bg-[#2e2e2e] rounded transition-colors disabled:opacity-50 text-center"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={isSavingAiConfig}
                                        className="flex-1 sm:flex-none px-3.5 py-1.5 text-xs font-semibold text-white bg-[#FF6C37] hover:bg-[#e05b2b] rounded transition-all active:scale-95 disabled:opacity-50 flex items-center justify-center gap-1.5"
                                    >
                                        {isSavingAiConfig ? (
                                            <>
                                                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                                                <span>Applying...</span>
                                            </>
                                        ) : (
                                            <span>Apply Engine →</span>
                                        )}
                                    </button>
                                </div>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            <style>{`
                .custom-scrollbar::-webkit-scrollbar { width: 10px; height: 10px; }
                .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
                .custom-scrollbar::-webkit-scrollbar-thumb { background-color: #424242; border: 2px solid #1e1e1e; border-radius: 10px; }
                .custom-scrollbar::-webkit-scrollbar-thumb:hover { background-color: #4f4f4f; }
                .scrollbar-hide::-webkit-scrollbar { display: none; }
            `}</style>
        </div>
    );
};

export default ApiDoc;
