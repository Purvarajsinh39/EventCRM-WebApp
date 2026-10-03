import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { ScanLine } from '../Icons';
import { Trash2, CalendarPlus, RotateCcw } from 'lucide-react';
import { AssignEventModal, ConfirmActionModal } from './Modals';
import { Toast } from '../Toast';
import { StatCard } from '../StatCard';

export const ScannersPage = () => {
  const navigate = useNavigate();

  // State
  const [pendingRequests, setPendingRequests] = useState([]);
  const [activeScanners, setActiveScanners] = useState([]);
  const [trashedScanners, setTrashedScanners] = useState([]);
  const [showTrashed, setShowTrashed] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [eventFilter, setEventFilter] = useState('All Events');
  const [statusFilter, setStatusFilter] = useState('All Status');
  const [searchQuery, setSearchQuery] = useState('');

  // UI State
  const [toast, setToast] = useState({ show: false, message: '', type: 'success' });
  const [assignEventModal, setAssignEventModal] = useState({ isOpen: false, scannerId: null, scannerName: '' });
  const [confirmModal, setConfirmModal] = useState({ isOpen: false, type: '', id: null, title: '', message: '', confirmText: '', confirmStyle: 'danger' });

  // Helpers
  const showToast = (message, type = 'success') => {
    setToast({ show: true, message, type });
  };

  const fetchTrashedScanners = async () => {
    try {
      const token = localStorage.getItem('token');
      const config = { headers: { Authorization: `Bearer ${token}` } };
      const baseUrl = process.env.REACT_APP_API_URL || 'http://localhost:5000';

      const trashedRes = await axios.get(`${baseUrl}/api/organization/trashed-scanners`, config);
      if (trashedRes.data.success) {
        const mappedTrashed = trashedRes.data.data.map(s => ({
          id: s.id,
          name: s.fullName,
          email: s.email,
          phone: s.mobile,
          event: s.event || 'Unassigned',
          scansToday: s.scansToday || 0,
          totalScans: s.totalScans || 0,
          lastScan: s.lastScan || 'Never',
          status: 'Trashed',
          isTrashed: true
        }));
        setTrashedScanners(mappedTrashed);
      }
    } catch (error) {
      console.error("Failed to fetch trashed scanners:", error);
    }
  };

  const fetchScanners = async () => {
    setIsLoading(true);
    try {
      const token = localStorage.getItem('token');
      const config = { headers: { Authorization: `Bearer ${token}` } };
      const baseUrl = process.env.REACT_APP_API_URL || 'http://localhost:5000';

      const [activeRes, pendingRes] = await Promise.all([
        axios.get(`${baseUrl}/api/organization/active-scanners`, config),
        axios.get(`${baseUrl}/api/organization/pending-scanners`, config)
      ]);

      if (activeRes.data.success) {
        const mappedScanners = activeRes.data.data.map(s => ({
          id: s.id,
          name: s.fullName,
          email: s.email,
          phone: s.mobile,
          event: s.event || 'Unassigned',
          scansToday: s.scansToday || 0,
          totalScans: s.totalScans || 0,
          lastScan: s.lastScan || 'Never',
          status: 'Active',
          isTrashed: false
        }));
        setActiveScanners(mappedScanners);
      }

      if (pendingRes.data.success) {
        const mappedPending = pendingRes.data.data.map(s => ({
          id: s.id,
          name: s.fullName,
          companyCode: s.orgCode,
          email: s.email,
          phone: s.mobile,
          event: 'Unassigned',
          requestedAt: new Date(s.createdAt).toLocaleDateString()
        }));
        setPendingRequests(mappedPending);
      }
    } catch (error) {
      console.error("Failed to fetch scanners:", error);
      showToast("Failed to fetch scanners", "error");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchScanners();
    if (showTrashed) fetchTrashedScanners();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (showTrashed) {
      fetchTrashedScanners();
    }
  }, [showTrashed]);

  // Actions
  const handleApprove = async (id) => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.put(`${process.env.REACT_APP_API_URL || 'http://localhost:5000'}/api/organization/approve-scanner/${id}`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (res.data.success) {
        showToast('Scanner approved successfully.');
        fetchScanners(); // Refresh the lists
      }
    } catch (error) {
      console.error("Failed to approve scanner:", error);
      showToast(error.response?.data?.message || 'Failed to approve scanner', 'error');
    }
  };

  const handleRemovePrompt = (id) => {
    setConfirmModal({
      isOpen: true,
      type: 'remove',
      id,
      title: 'Delete Scanner?',
      message: 'Are you sure you want to move this scanner to the trash?',
      confirmText: 'Delete Scanner',
      confirmStyle: 'danger'
    });
  };

  const executeRemove = async (id) => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.patch(`${process.env.REACT_APP_API_URL || 'http://localhost:5000'}/api/organization/delete-scanner/${id}`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.data.success) {
        showToast('Scanner moved to trash.', 'success');
        fetchScanners();
        if (showTrashed) fetchTrashedScanners();
      }
    } catch (error) {
      showToast(error.response?.data?.message || 'Failed to delete scanner', 'error');
    }
    setConfirmModal({ ...confirmModal, isOpen: false });
  };

  const handleRestore = async (id) => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.patch(`${process.env.REACT_APP_API_URL || 'http://localhost:5000'}/api/organization/restore-scanner/${id}`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.data.success) {
        showToast('Scanner restored.', 'success');
        fetchScanners();
        if (showTrashed) fetchTrashedScanners();
      }
    } catch (error) {
      showToast(error.response?.data?.message || 'Failed to restore scanner', 'error');
    }
  };

  const handleAssignEvent = (eventId) => {
    setActiveScanners(prev => prev.map(s => s.id === assignEventModal.scannerId ? { ...s, event: eventId } : s));
    setAssignEventModal({ isOpen: false, scannerId: null, scannerName: '' });
    showToast('Event assigned successfully.');
  };

  // Filters
  const sourceScanners = showTrashed ? trashedScanners : activeScanners;
  const filteredScanners = sourceScanners.filter(s => {
    if (eventFilter !== 'All Events' && s.event !== eventFilter) return false;
    if (statusFilter !== 'All Status' && s.status !== statusFilter) return false;
    if (searchQuery && !s.name.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    return true;
  });

  const totalScansAll = activeScanners.reduce((acc, s) => acc + (s.totalScans || 0), 0);
  const todayScansAll = activeScanners.reduce((acc, s) => acc + (s.scansToday || 0), 0);

  if (isLoading) {
    return (
      <div className="p-4 lg:p-8 max-w-7xl mx-auto space-y-6 lg:space-y-8 font-outfit">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <div className="h-8 w-48 bg-gray-200 rounded-md animate-pulse mb-2"></div>
            <div className="h-4 w-64 bg-gray-200 rounded-md animate-pulse"></div>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="bg-white p-5 rounded-xl border border-[#1F2328]/10 h-28 flex flex-col justify-center">
              <div className="flex justify-between items-center mb-3">
                <div className="h-4 w-24 bg-gray-200 rounded animate-pulse"></div>
                <div className="h-8 w-8 bg-gray-200 rounded-full animate-pulse"></div>
              </div>
              <div className="h-8 w-16 bg-gray-200 rounded animate-pulse"></div>
            </div>
          ))}
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-[#1F2328]/10 overflow-hidden">
          <div className="p-6 border-b border-[#1F2328]/10">
            <div className="h-6 w-40 bg-gray-200 rounded animate-pulse mb-2"></div>
            <div className="h-4 w-64 bg-gray-200 rounded animate-pulse"></div>
          </div>
          <div className="p-6 space-y-4">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="flex gap-4 items-center w-full">
                <div className="w-full">
                  <div className="h-4 w-1/4 bg-gray-200 rounded animate-pulse mb-2"></div>
                  <div className="h-3 w-1/3 bg-gray-200 rounded animate-pulse"></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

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
        <StatCard title="Active Scanners" value={activeScanners.filter(s => s.status === 'Active').length} supporting="Currently approved" icon={ScanLine} />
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
              <p className="text-sm text-[#1F2328]/60 mt-1">Review registration requests before allowing scanners to access the web app.</p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-[#1F2328]">
              <thead className="bg-gray-50 border-b border-[#1F2328]/5 hidden sm:table-header-group">
                <tr>
                  <th className="px-6 py-3 font-medium text-[#1F2328]/60">Scanner</th>
                  <th className="px-6 py-3 font-medium text-[#1F2328]/60">Contact</th>
                  <th className="px-6 py-3 font-medium text-[#1F2328]/60">Requested</th>
                  <th className="px-6 py-3 font-medium text-[#1F2328]/60 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1F2328]/5">
                {pendingRequests.map(req => (
                  <tr key={req.id} className="hover:bg-gray-50/50 transition-colors flex flex-col sm:table-row">
                    <td className="px-6 py-4">
                      <div className="font-semibold text-[#1F2328]">{req.name}</div>
                    </td>
                    <td className="px-6 py-2 sm:py-4">
                      <div className="text-[#1F2328]/80">{req.email}</div>
                      <div className="text-[#1F2328]/60 text-xs">{req.phone}</div>
                    </td>
                    <td className="px-6 py-2 sm:py-4 text-[#1F2328]/60 text-xs">{req.requestedAt}</td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end gap-2" onClick={e => e.stopPropagation()}>
                        <button onClick={() => handleApprove(req.id)} className="px-3 py-1.5 text-xs font-medium bg-[#1F2328] hover:bg-black text-white rounded shadow-sm transition-colors">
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

      {/* Active/Trashed Scanners Section */}
      <div className="bg-white rounded-xl shadow-sm border border-[#1F2328]/10 overflow-hidden">

        <div className="p-6 border-b border-[#1F2328]/10">
          <h3 className="font-bold text-lg text-[#1F2328]">{showTrashed ? 'Trashed Scanners' : 'Active Scanners'}</h3>
          <p className="text-sm text-[#1F2328]/60 mt-1">Approved staff members who can scan tickets using the web app.</p>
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

          <div className="flex flex-col sm:flex-row items-center gap-2 sm:gap-4">
            <label className="flex items-center gap-2 text-sm text-[#1F2328] font-medium mr-2">
              <input
                type="checkbox"
                checked={showTrashed}
                onChange={(e) => setShowTrashed(e.target.checked)}
                className="w-4 h-4 rounded text-[#F7A23B] focus:ring-[#F7A23B]"
              />
              Show Trashed
            </label>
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
              <option value="Trashed">Trashed</option>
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
              {filteredScanners.length > 0 ? filteredScanners.map(scanner => (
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
                    <div className="flex justify-center items-center gap-2">
                      {scanner.isTrashed ? (
                        <button
                          onClick={(e) => { e.stopPropagation(); handleRestore(scanner.id); }}
                          className="p-1.5 bg-green-50 hover:bg-green-100 text-green-600 rounded transition-colors border border-green-200"
                          title="Restore Scanner"
                        >
                          <RotateCcw className="w-4 h-4" />
                        </button>
                      ) : (
                        <>
                          <button
                            onClick={(e) => { e.stopPropagation(); setAssignEventModal({ isOpen: true, scannerId: scanner.id, scannerName: scanner.name }); }}
                            className="p-1.5 bg-gray-50 hover:bg-gray-100 text-[#1F2328] rounded transition-colors border border-[#1F2328]/10"
                            title="Assign Event"
                          >
                            <CalendarPlus className="w-4 h-4" />
                          </button>
                          <button
                            onClick={(e) => { e.stopPropagation(); handleRemovePrompt(scanner.id); }}
                            className="p-1.5 bg-red-50 hover:bg-red-100 text-red-600 rounded transition-colors border border-red-200"
                            title="Delete Scanner"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </>
                      )}
                    </div>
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
          {filteredScanners.map(scanner => (
            <div key={scanner.id} className="bg-white p-4 rounded-xl shadow-sm border border-[#1F2328]/10">
              <div className="flex justify-between items-start mb-2">
                <div>
                  <h4 className="font-semibold text-[#1F2328] hover:text-[#F7A23B]" onClick={() => navigate(`/scanners/${scanner.id}`)}>{scanner.name}</h4>
                  <p className="text-xs text-[#1F2328]/60">{scanner.email}</p>
                </div>
                <div className="flex items-center gap-2">
                  {scanner.isTrashed ? (
                    <button
                      onClick={(e) => { e.stopPropagation(); handleRestore(scanner.id); }}
                      className="p-1.5 bg-green-50 hover:bg-green-100 text-green-600 rounded transition-colors border border-green-200"
                      title="Restore Scanner"
                    >
                      <RotateCcw className="w-4 h-4" />
                    </button>
                  ) : (
                    <>
                      <button
                        onClick={(e) => { e.stopPropagation(); setAssignEventModal({ isOpen: true, scannerId: scanner.id, scannerName: scanner.name }); }}
                        className="p-1.5 bg-gray-50 hover:bg-gray-100 text-[#1F2328] rounded transition-colors border border-[#1F2328]/10"
                        title="Assign Event"
                      >
                        <CalendarPlus className="w-4 h-4" />
                      </button>
                      <button
                        onClick={(e) => { e.stopPropagation(); handleRemovePrompt(scanner.id); }}
                        className="p-1.5 bg-red-50 hover:bg-red-100 text-red-600 rounded transition-colors border border-red-200"
                        title="Delete Scanner"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </>
                  )}
                </div>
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
          if (confirmModal.type === 'remove') executeRemove(confirmModal.id);
        }}
      />
    </div>
  );
};

// Sub-components
const StatusBadge = ({ status }) => {
  const getStyles = () => {
    switch (status.toLowerCase()) {
      case 'active': return 'bg-green-100 text-green-700 border-green-200';
      case 'offline': return 'bg-gray-100 text-gray-700 border-gray-200';
      case 'suspended': return 'bg-red-100 text-red-700 border-red-200';
      case 'pending': return 'bg-orange-100 text-orange-700 border-orange-200';
      case 'trashed': return 'bg-red-100 text-red-700 border-red-200';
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


