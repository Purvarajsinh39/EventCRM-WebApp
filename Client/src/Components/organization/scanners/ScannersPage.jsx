import React, { useState, useRef, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { ScanLine, MoreVertical } from '../Icons';
import { initialPendingRequests, initialActiveScanners } from './mockData';
import { AssignEventModal, ConfirmActionModal, PendingDetailsModal } from './Modals';
import { Toast } from '../Toast';
import { StatCard } from '../StatCard';

export const ScannersPage = () => {
  const navigate = useNavigate();
  
  // State
  const [pendingRequests, setPendingRequests] = useState(initialPendingRequests);
  const [activeScanners, setActiveScanners] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [eventFilter, setEventFilter] = useState('All Events');
  const [statusFilter, setStatusFilter] = useState('All Status');
  const [searchQuery, setSearchQuery] = useState('');
  
  // UI State
  const [toast, setToast] = useState({ show: false, message: '', type: 'success' });
  const [assignEventModal, setAssignEventModal] = useState({ isOpen: false, scannerId: null, scannerName: '' });
  const [confirmModal, setConfirmModal] = useState({ isOpen: false, type: '', id: null, title: '', message: '', confirmText: '', confirmStyle: 'danger' });
  const [pendingDetailsModal, setPendingDetailsModal] = useState({ isOpen: false, request: null });

  // Helpers
  const showToast = (message, type = 'success') => {
    setToast({ show: true, message, type });
  };

  useEffect(() => {
    const fetchActiveScanners = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await axios.get(`${process.env.REACT_APP_API_URL || 'http://localhost:5000'}/api/organization/active-scanners`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        
        if (res.data.success) {
          const mappedScanners = res.data.data.map(s => ({
            id: s.id,
            name: s.fullName,
            email: s.email,
            phone: s.mobile,
            event: s.event || 'Unassigned',
            scansToday: s.scansToday || 0,
            totalScans: s.totalScans || 0,
            lastScan: s.lastScan || 'Never',
            status: 'Active'
          }));
          setActiveScanners(mappedScanners);
        }
      } catch (error) {
        console.error("Failed to fetch active scanners:", error);
        showToast("Failed to fetch active scanners", "error");
      } finally {
        setIsLoading(false);
      }
    };
    fetchActiveScanners();
  }, []);

  // Actions
  const handleApprove = (id) => {
    const request = pendingRequests.find(r => r.id === id);
    if (request) {
      setPendingRequests(prev => prev.filter(r => r.id !== id));
      setActiveScanners(prev => [{
        ...request,
        status: 'Active',
        scansToday: 0,
        totalScans: 0,
        lastScan: 'Never',
        device: 'Not connected'
      }, ...prev]);
      setPendingDetailsModal({ isOpen: false, request: null });
      showToast('Scanner approved successfully.');
    }
  };

  const handleRejectPrompt = (id) => {
    const request = pendingRequests.find(r => r.id === id);
    setConfirmModal({
      isOpen: true,
      type: 'reject',
      id,
      title: 'Reject scanner request?',
      message: `Are you sure you want to reject ${request.name}'s scanner registration request?`,
      confirmText: 'Reject Request',
      confirmStyle: 'danger'
    });
  };

  const executeReject = (id) => {
    setPendingRequests(prev => prev.filter(r => r.id !== id));
    setPendingDetailsModal({ isOpen: false, request: null });
    setConfirmModal({ ...confirmModal, isOpen: false });
    showToast('Scanner request rejected.', 'error');
  };

  const handleSuspendPrompt = (id) => {
    setConfirmModal({
      isOpen: true,
      type: 'suspend',
      id,
      title: 'Suspend Scanner?',
      message: 'Are you sure you want to suspend this scanner? They will immediately lose access to the mobile app.',
      confirmText: 'Suspend Scanner',
      confirmStyle: 'danger'
    });
  };

  const executeSuspend = (id) => {
    setActiveScanners(prev => prev.map(s => s.id === id ? { ...s, status: 'Suspended' } : s));
    setConfirmModal({ ...confirmModal, isOpen: false });
    showToast('Scanner suspended.', 'error');
  };

  const handleRemovePrompt = (id) => {
    setConfirmModal({
      isOpen: true,
      type: 'remove',
      id,
      title: 'Remove Scanner?',
      message: 'Are you sure you want to permanently remove this scanner? This action cannot be undone.',
      confirmText: 'Remove Scanner',
      confirmStyle: 'danger'
    });
  };

  const executeRemove = (id) => {
    setActiveScanners(prev => prev.filter(s => s.id !== id));
    setConfirmModal({ ...confirmModal, isOpen: false });
    showToast('Scanner removed.', 'success');
  };

  const handleAssignEvent = (eventId) => {
    setActiveScanners(prev => prev.map(s => s.id === assignEventModal.scannerId ? { ...s, event: eventId } : s));
    setAssignEventModal({ isOpen: false, scannerId: null, scannerName: '' });
    showToast('Event assigned successfully.');
  };

  // Filters
  const filteredActiveScanners = activeScanners.filter(s => {
    if (eventFilter !== 'All Events' && s.event !== eventFilter) return false;
    if (statusFilter !== 'All Status' && s.status !== statusFilter) return false;
    if (searchQuery && !s.name.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    return true;
  });

  const totalScansAll = activeScanners.reduce((acc, s) => acc + (s.totalScans || 0), 0);
  const todayScansAll = activeScanners.reduce((acc, s) => acc + (s.scansToday || 0), 0);

  return (
    <div className="p-4 lg:p-8 max-w-7xl mx-auto space-y-8 pb-20 font-outfit">
      
      {/* Toast */}
      {toast.show && <Toast message={toast.message} type={toast.type} onClose={() => setToast({ ...toast, show: false })} />}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl lg:text-3xl font-bold text-[#1F2328]">Scanners</h2>
          <p className="text-[#1F2328]/70 mt-1">Manage scanner staff and control who can verify tickets at your events.</p>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
        <StatCard title="Pending Requests" value={pendingRequests.length} supporting="Awaiting approval" icon={ScanLine} />
        <StatCard title="Active Scanners" value={activeScanners.filter(s=>s.status==='Active').length} supporting="Currently approved" icon={ScanLine} />
        <StatCard title="Total Scans" value={totalScansAll.toLocaleString()} supporting="Across all scanners" icon={ScanLine} />
        <StatCard title="Today's Scans" value={todayScansAll.toLocaleString()} supporting="Tickets scanned today" icon={ScanLine} />
      </div>

      {/* Pending Requests Section */}
      {pendingRequests.length > 0 && (
        <div className="bg-white rounded-xl shadow-sm border border-orange-200 overflow-hidden relative">
          <div className="absolute top-0 left-0 w-1 h-full bg-orange-400" />
          <div className="p-6 border-b border-[#1F2328]/10 flex items-center justify-between bg-orange-50/30">
            <div>
              <div className="flex items-center gap-3">
                <h3 className="font-bold text-lg text-[#1F2328]">Pending Scanner Requests</h3>
                <span className="bg-orange-100 text-orange-700 px-2.5 py-0.5 rounded-full text-xs font-bold border border-orange-200">
                  {pendingRequests.length} Pending
                </span>
              </div>
              <p className="text-sm text-[#1F2328]/60 mt-1">Review registration requests before allowing scanners to access the mobile app.</p>
            </div>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-[#1F2328]">
              <thead className="bg-gray-50 border-b border-[#1F2328]/5 hidden sm:table-header-group">
                <tr>
                  <th className="px-6 py-3 font-medium text-[#1F2328]/60">Scanner</th>
                  <th className="px-6 py-3 font-medium text-[#1F2328]/60">Contact</th>
                  <th className="px-6 py-3 font-medium text-[#1F2328]/60">Requested Event</th>
                  <th className="px-6 py-3 font-medium text-[#1F2328]/60">Requested</th>
                  <th className="px-6 py-3 font-medium text-[#1F2328]/60 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1F2328]/5">
                {pendingRequests.map(req => (
                  <tr key={req.id} className="hover:bg-gray-50/50 transition-colors flex flex-col sm:table-row cursor-pointer sm:cursor-default" onClick={() => { if(window.innerWidth < 640) setPendingDetailsModal({ isOpen: true, request: req }) }}>
                    <td className="px-6 py-4">
                      <div className="font-semibold text-[#1F2328] hover:text-[#F7A23B] sm:cursor-pointer" onClick={(e) => { e.stopPropagation(); setPendingDetailsModal({ isOpen: true, request: req }); }}>{req.name}</div>
                      <div className="text-xs font-mono text-[#1F2328]/60 mt-1 bg-[#FEF0D1] inline-block px-2 py-0.5 rounded border border-[#F7A23B]/30">Code: {req.companyCode}</div>
                    </td>
                    <td className="px-6 py-2 sm:py-4">
                      <div className="text-[#1F2328]/80">{req.email}</div>
                      <div className="text-[#1F2328]/60 text-xs">{req.phone}</div>
                    </td>
                    <td className="px-6 py-2 sm:py-4 font-medium">{req.event}</td>
                    <td className="px-6 py-2 sm:py-4 text-[#1F2328]/60 text-xs">{req.requestedAt}</td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end gap-2" onClick={e => e.stopPropagation()}>
                        <button onClick={() => handleRejectPrompt(req.id)} className="px-3 py-1.5 text-xs font-medium text-[#1F2328]/60 hover:bg-red-50 hover:text-red-600 rounded border border-[#1F2328]/10 hover:border-red-200 transition-colors">
                          Reject
                        </button>
                        <button onClick={() => handleApprove(req.id)} className="px-3 py-1.5 text-xs font-medium bg-[#F7A23B] hover:bg-[#e08f2a] text-[#1F2328] rounded shadow-sm transition-colors">
                          Approve
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Active Scanners Section */}
      <div className="bg-white rounded-xl shadow-sm border border-[#1F2328]/10 overflow-hidden">
        
        <div className="p-6 border-b border-[#1F2328]/10">
          <h3 className="font-bold text-lg text-[#1F2328]">Active Scanners</h3>
          <p className="text-sm text-[#1F2328]/60 mt-1">Approved staff members who can scan tickets using the mobile application.</p>
        </div>

        {/* Filters */}
        <div className="p-4 border-b border-[#1F2328]/10 flex flex-col sm:flex-row gap-4 justify-between bg-gray-50/50">
          <div className="relative w-full sm:w-64">
            <input 
              type="text" 
              placeholder="Search scanners..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full px-3 py-2 pl-8 border border-[#1F2328]/10 rounded-lg text-sm bg-white focus:outline-none focus:ring-1 focus:ring-[#F7A23B]" 
            />
            <svg className="w-4 h-4 absolute left-2.5 top-2.5 text-[#1F2328]/40" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
          </div>
          
          <div className="flex flex-col sm:flex-row gap-2 sm:gap-4">
            <select value={eventFilter} onChange={(e) => setEventFilter(e.target.value)} className="px-3 py-2 border border-[#1F2328]/10 rounded-lg text-sm bg-white">
              <option value="All Events">All Events</option>
              <option value="Tech Fest">Tech Fest</option>
              <option value="Garba Night">Garba Night</option>
              <option value="College Fest">College Fest</option>
            </select>
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="px-3 py-2 border border-[#1F2328]/10 rounded-lg text-sm bg-white">
              <option value="All Status">All Status</option>
              <option value="Active">Active</option>
              <option value="Offline">Offline</option>
              <option value="Suspended">Suspended</option>
            </select>
          </div>
        </div>

        {/* Desktop Table */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left text-sm text-[#1F2328]">
            <thead className="bg-gray-50 border-b border-[#1F2328]/5">
              <tr>
                <th className="px-6 py-3 font-medium text-[#1F2328]/60">Scanner</th>
                <th className="px-6 py-3 font-medium text-[#1F2328]/60">Assigned Event</th>
                <th className="px-6 py-3 font-medium text-[#1F2328]/60 text-right">Scans Today</th>
                <th className="px-6 py-3 font-medium text-[#1F2328]/60 text-right">Total Scans</th>
                <th className="px-6 py-3 font-medium text-[#1F2328]/60 text-right">Last Scan</th>
                <th className="px-6 py-3 font-medium text-[#1F2328]/60 text-center">Status</th>
                <th className="px-6 py-3 font-medium text-[#1F2328]/60 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1F2328]/5">
              {filteredActiveScanners.length > 0 ? filteredActiveScanners.map(scanner => (
                <tr key={scanner.id} className="hover:bg-gray-50/50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="font-medium hover:text-[#F7A23B] cursor-pointer" onClick={() => navigate(`/scanners/${scanner.id}`)}>{scanner.name}</div>
                    <div className="text-xs text-[#1F2328]/60">{scanner.email}</div>
                  </td>
                  <td className="px-6 py-4 font-medium">{scanner.event}</td>
                  <td className="px-6 py-4 text-right font-medium">{scanner.scansToday}</td>
                  <td className="px-6 py-4 text-right font-medium">{scanner.totalScans}</td>
                  <td className="px-6 py-4 text-right text-xs text-[#1F2328]/60">{scanner.lastScan}</td>
                  <td className="px-6 py-4 text-center">
                    <StatusBadge status={scanner.status} />
                  </td>
                  <td className="px-6 py-4 text-center">
                    <ActiveActionMenu 
                      scanner={scanner} 
                      onAssign={() => setAssignEventModal({ isOpen: true, scannerId: scanner.id, scannerName: scanner.name })}
                      onSuspend={() => handleSuspendPrompt(scanner.id)}
                      onRemove={() => handleRemovePrompt(scanner.id)}
                      onView={() => navigate(`/scanners/${scanner.id}`)}
                    />
                  </td>
                </tr>
              )) : (
                <tr><td colSpan="7" className="px-6 py-8 text-center text-[#1F2328]/50">No scanners found.</td></tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Mobile Cards */}
        <div className="md:hidden p-4 space-y-4 bg-gray-50/50">
          {filteredActiveScanners.map(scanner => (
            <div key={scanner.id} className="bg-white p-4 rounded-xl shadow-sm border border-[#1F2328]/10">
              <div className="flex justify-between items-start mb-2">
                <div>
                  <h4 className="font-semibold text-[#1F2328] hover:text-[#F7A23B]" onClick={() => navigate(`/scanners/${scanner.id}`)}>{scanner.name}</h4>
                  <p className="text-xs text-[#1F2328]/60">{scanner.email}</p>
                </div>
                <ActiveActionMenu 
                  scanner={scanner} 
                  onAssign={() => setAssignEventModal({ isOpen: true, scannerId: scanner.id, scannerName: scanner.name })}
                  onSuspend={() => handleSuspendPrompt(scanner.id)}
                  onRemove={() => handleRemovePrompt(scanner.id)}
                  onView={() => navigate(`/scanners/${scanner.id}`)}
                />
              </div>
              <div className="my-2">
                <span className="text-xs font-medium bg-gray-100 text-[#1F2328]/80 px-2 py-1 rounded">Event: {scanner.event}</span>
              </div>
              <div className="flex justify-between items-end mt-4">
                <div className="flex gap-4">
                  <div>
                    <p className="text-[10px] text-[#1F2328]/50 uppercase tracking-wider">Today</p>
                    <p className="font-semibold text-[#1F2328]">{scanner.scansToday}</p>
                  </div>
                  <div>
                    <p className="text-[10px] text-[#1F2328]/50 uppercase tracking-wider">Total</p>
                    <p className="font-semibold text-[#1F2328]">{scanner.totalScans}</p>
                  </div>
                </div>
                <StatusBadge status={scanner.status} />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Modals */}
      <AssignEventModal 
        isOpen={assignEventModal.isOpen} 
        onClose={() => setAssignEventModal({ isOpen: false, scannerId: null, scannerName: '' })} 
        scannerName={assignEventModal.scannerName}
        onAssign={handleAssignEvent}
      />
      <ConfirmActionModal 
        isOpen={confirmModal.isOpen}
        onClose={() => setConfirmModal({ ...confirmModal, isOpen: false })}
        title={confirmModal.title}
        message={confirmModal.message}
        confirmText={confirmModal.confirmText}
        confirmStyle={confirmModal.confirmStyle}
        onConfirm={() => {
          if (confirmModal.type === 'reject') executeReject(confirmModal.id);
          if (confirmModal.type === 'suspend') executeSuspend(confirmModal.id);
          if (confirmModal.type === 'remove') executeRemove(confirmModal.id);
        }}
      />
      <PendingDetailsModal 
        isOpen={pendingDetailsModal.isOpen}
        onClose={() => setPendingDetailsModal({ isOpen: false, request: null })}
        request={pendingDetailsModal.request}
        onApprove={handleApprove}
        onReject={handleRejectPrompt}
      />
    </div>
  );
};

// Sub-components
const StatusBadge = ({ status }) => {
  const getStyles = () => {
    switch(status.toLowerCase()) {
      case 'active': return 'bg-green-100 text-green-700 border-green-200';
      case 'offline': return 'bg-gray-100 text-gray-700 border-gray-200';
      case 'suspended': return 'bg-red-100 text-red-700 border-red-200';
      case 'pending': return 'bg-orange-100 text-orange-700 border-orange-200';
      default: return 'bg-gray-100 text-gray-700 border-gray-200';
    }
  };

  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold tracking-wide uppercase border ${getStyles()}`}>
      <span className="w-1.5 h-1.5 rounded-full bg-current opacity-75"></span>
      {status}
    </span>
  );
};

const ActiveActionMenu = ({ scanner, onAssign, onSuspend, onRemove, onView }) => {
  const [open, setOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) setOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="relative inline-block text-left" ref={menuRef}>
      <button onClick={(e) => { e.stopPropagation(); setOpen(!open); }} className="p-1.5 rounded hover:bg-[#1F2328]/5 text-[#1F2328]/60 hover:text-[#1F2328]">
        <MoreVertical className="w-5 h-5" />
      </button>
      
      {open && (
        <div className="absolute right-0 top-full mt-1 w-48 bg-white rounded-xl shadow-lg border border-[#1F2328]/10 z-20 overflow-hidden text-sm">
          <button className="w-full text-left px-4 py-2 hover:bg-gray-50 text-[#1F2328]" onClick={(e) => { e.stopPropagation(); setOpen(false); onView(); }}>View Details</button>
          <button className="w-full text-left px-4 py-2 hover:bg-gray-50 text-[#1F2328]" onClick={(e) => { e.stopPropagation(); setOpen(false); onAssign(); }}>Assign Event</button>
          <div className="border-t border-[#1F2328]/5 my-1"></div>
          {scanner.status !== 'Suspended' && (
            <button className="w-full text-left px-4 py-2 hover:bg-red-50 text-red-600" onClick={(e) => { e.stopPropagation(); setOpen(false); onSuspend(); }}>Suspend Scanner</button>
          )}
          <button className="w-full text-left px-4 py-2 hover:bg-red-50 text-red-600" onClick={(e) => { e.stopPropagation(); setOpen(false); onRemove(); }}>Remove Scanner</button>
        </div>
      )}
    </div>
  );
};
