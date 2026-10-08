import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import { Power, ArrowLeft, Plus, X, Users, CheckCircle2, Ban } from 'lucide-react';
import { StatCard } from '../StatCard';

export const EventScannersPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  
  const [scanners, setScanners] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedScanners, setSelectedScanners] = useState([]);

  const fetchAssignments = async () => {
    try {
      const token = localStorage.getItem('token');
      const config = { headers: { Authorization: `Bearer ${token}` } };
      const baseUrl = process.env.REACT_APP_API_URL || 'http://localhost:5000';
      
      const [scannersRes, assignmentsRes, eventRes] = await Promise.all([
        axios.get(`${baseUrl}/api/organization/active-scanners`, config),
        axios.get(`${baseUrl}/api/organization/event/${id}/assignments`, config),
        axios.get(`${baseUrl}/api/events/${id}`, config)
      ]);
      
      if (scannersRes.data.success) setScanners(scannersRes.data.data);
      if (assignmentsRes.data.success) setAssignments(assignmentsRes.data.data);
      if (eventRes.data.success) setEvent(eventRes.data.data);
      
    } catch (err) {
      toast.error('Failed to fetch data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAssignments();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);



  const handleAssignMultiple = async () => {
    if (selectedScanners.length === 0) return;
    try {
      const token = localStorage.getItem('token');
      const baseUrl = process.env.REACT_APP_API_URL || 'http://localhost:5000';
      
      await Promise.all(selectedScanners.map(scannerId => 
        axios.post(`${baseUrl}/api/organization/assign-event`, {
          eventId: id,
          scannerId
        }, { headers: { Authorization: `Bearer ${token}` } })
      ));

      toast.success(`${selectedScanners.length} scanner(s) assigned successfully.`);
      fetchAssignments();
      setIsModalOpen(false);
      setSelectedScanners([]);
    } catch (error) {
      toast.error('Failed to assign some scanners');
    }
  };

  const handleUpdateStatus = async (assignmentId, currentStatus) => {
    try {
      const newStatus = currentStatus === 1 ? 0 : 1;
      const token = localStorage.getItem('token');
      const res = await axios.patch(`${process.env.REACT_APP_API_URL || 'http://localhost:5000'}/api/organization/assign-event/${assignmentId}/status`, {
        status: newStatus
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.data.success) {
        toast.success('Status updated successfully.');
        fetchAssignments();
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update status');
    }
  };

  if (loading) {
    return (
      <div className="p-4 lg:p-8 max-w-5xl mx-auto space-y-6 pb-20">
        <div className="animate-pulse">
          <div className="w-32 h-4 bg-gray-200 rounded mb-4"></div>
          <div className="w-64 h-8 bg-gray-200 rounded mb-2"></div>
          <div className="w-48 h-4 bg-gray-200 rounded"></div>
        </div>
        <div className="bg-white rounded-2xl shadow-sm border border-[#1F2328]/10 overflow-hidden">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 border-b border-[#1F2328]/5">
              <tr>
                <th className="px-6 py-3"><div className="w-24 h-4 bg-gray-200 rounded animate-pulse"></div></th>
                <th className="px-6 py-3"><div className="w-16 h-4 bg-gray-200 rounded mx-auto animate-pulse"></div></th>
                <th className="px-6 py-3"><div className="w-16 h-4 bg-gray-200 rounded ml-auto animate-pulse"></div></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1F2328]/5">
              {[1, 2, 3, 4, 5].map((i) => (
                <tr key={i}>
                  <td className="px-6 py-4"><div className="w-48 h-4 bg-gray-200 rounded animate-pulse"></div></td>
                  <td className="px-6 py-4"><div className="w-20 h-6 bg-gray-200 rounded-full mx-auto animate-pulse"></div></td>
                  <td className="px-6 py-4"><div className="w-8 h-8 bg-gray-200 rounded ml-auto animate-pulse"></div></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  const assignedScanners = scanners.filter(s => {
    const sId = s.id || s._id;
    return assignments.some(a => a.scannerId === sId || (a.scannerId && a.scannerId._id === sId));
  });

  const unassignedScanners = scanners.filter(s => {
    const sId = s.id || s._id;
    return !assignments.some(a => a.scannerId === sId || (a.scannerId && a.scannerId._id === sId));
  });

  const activeScannersCount = assignedScanners.filter(s => {
    const sId = s.id || s._id;
    const assignment = assignments.find(a => a.scannerId === sId || (a.scannerId && a.scannerId._id === sId));
    return assignment && assignment.status === 1;
  }).length;

  const suspendedScannersCount = assignedScanners.length - activeScannersCount;

  return (
    <div className="p-4 lg:p-8 max-w-5xl mx-auto space-y-6 pb-20">
      <div className="flex justify-between items-end">
        <div>
          <button 
            onClick={() => navigate('/events')}
            className="flex items-center gap-2 text-sm font-medium text-[#1F2328]/60 hover:text-[#F7A23B] mb-4 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Events
          </button>
          <h2 className="text-2xl lg:text-3xl font-bold text-[#1F2328]">Manage Scanners for {event?.title}</h2>
          <p className="text-[#1F2328]/60 mt-1">Assign scanners or toggle access for this event.</p>
        </div>
        {unassignedScanners.length > 0 && (
          <button
            onClick={() => setIsModalOpen(true)}
            className="px-4 py-2 bg-[#1F2328] hover:bg-opacity-90 text-white rounded-[10px] font-medium text-sm transition-all shadow-sm flex items-center gap-2"
          >
            <Plus className="w-4 h-4" /> Add Scanner
          </button>
        )}
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 lg:gap-6">
        <StatCard 
          title="Total Assigned" 
          value={assignedScanners.length} 
          supporting="All time" 
          icon={Users} 
          isLoading={loading}
        />
        <StatCard 
          title="Active Scanners" 
          value={activeScannersCount} 
          supporting="Currently scanning" 
          icon={CheckCircle2} 
          isLoading={loading}
        />
        <StatCard 
          title="Suspended Scanners" 
          value={suspendedScannersCount} 
          supporting="Access revoked" 
          icon={Ban} 
          isLoading={loading}
        />
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-[#1F2328]/10 overflow-hidden">
        <table className="w-full text-left text-sm text-[#1F2328]">
          <thead className="bg-gray-50 border-b border-[#1F2328]/5">
            <tr>
              <th className="px-6 py-3 font-medium text-[#1F2328]/60">Scanner Name</th>
              <th className="px-6 py-3 font-medium text-[#1F2328]/60 text-center">Status</th>
              <th className="px-6 py-3 font-medium text-[#1F2328]/60 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#1F2328]/5">
            {assignedScanners.map(scanner => {
              const scannerId = scanner.id || scanner._id;
              const assignment = assignments.find(a => a.scannerId === scannerId || (a.scannerId && a.scannerId._id === scannerId));
              
              return (
                <tr key={scannerId} className="hover:bg-gray-50/50 transition-colors">
                  <td className="px-6 py-4 font-medium">{scanner.fullName}</td>
                  <td className="px-6 py-4 text-center">
                    {assignment ? (
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${assignment.status === 1 ? 'bg-green-100 text-green-700 border border-green-200' : 'bg-orange-100 text-orange-700 border border-orange-200'}`}>
                        {assignment.status === 1 ? 'Active' : 'Suspended'}
                      </span>
                    ) : (
                      <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-gray-100 text-gray-500 border border-gray-200">
                        Unassigned
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button
                      onClick={() => handleUpdateStatus(assignment._id, assignment.status)}
                      className={`p-1.5 rounded transition-colors border inline-flex ${assignment.status === 1 ? 'bg-orange-50 hover:bg-orange-100 text-orange-600 border-orange-200' : 'bg-green-50 hover:bg-green-100 text-green-600 border-green-200'}`}
                      title={assignment.status === 1 ? "Suspend Access" : "Grant Access"}
                    >
                      <Power className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              );
            })}
            {assignedScanners.length === 0 && (
              <tr><td colSpan="3" className="px-6 py-8 text-center text-[#1F2328]/50">No assigned scanners found. Click "Add Scanner" to assign one.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {isModalOpen && createPortal(
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div 
            className="absolute inset-0 bg-[#1F2328]/40 backdrop-blur-md transition-opacity" 
            onClick={() => { setIsModalOpen(false); setSelectedScanners([]); }} 
          />
          
          <div className="relative bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden animate-auth-fade-in border border-[#1F2328]/10">
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-5 border-b border-[#1F2328]/5 bg-gray-50/50">
              <h3 className="text-lg font-bold text-[#1F2328] flex items-center gap-2 tracking-tight">
                <div className="p-1.5 bg-[#F7A23B]/10 rounded-lg">
                  <Plus className="w-5 h-5 text-[#F7A23B]" strokeWidth={2.5} />
                </div>
                Assign Scanner
              </h3>
              <button 
                onClick={() => { setIsModalOpen(false); setSelectedScanners([]); }}
                className="p-1.5 rounded-xl text-[#1F2328]/40 hover:text-[#1F2328] hover:bg-gray-200 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Content */}
            <div className="p-6 bg-white">
              <p className="text-[15px] text-[#59636E] leading-relaxed mb-4">
                Select an available scanner to assign to this event. You can select multiple.
              </p>
              
              <div className="max-h-[300px] overflow-y-auto space-y-2 pr-2 custom-scrollbar">
                {unassignedScanners.length > 0 ? (
                  unassignedScanners.map(s => {
                    const sId = s.id || s._id;
                    const isSelected = selectedScanners.includes(sId);
                    return (
                      <label 
                        key={sId}
                        className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-all ${isSelected ? 'border-[#F7A23B] bg-[#F7A23B]/5' : 'border-[#1F2328]/10 hover:border-[#F7A23B]/30 bg-white'}`}
                      >
                        <input 
                          type="checkbox"
                          className="w-4 h-4 rounded text-[#F7A23B] focus:ring-[#F7A23B] border-gray-300"
                          checked={isSelected}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setSelectedScanners([...selectedScanners, sId]);
                            } else {
                              setSelectedScanners(selectedScanners.filter(id => id !== sId));
                            }
                          }}
                        />
                        <div>
                          <p className="font-medium text-[#1F2328] text-[15px]">{s.fullName}</p>
                          <p className="text-xs text-[#1F2328]/60 mt-0.5">{s.email}</p>
                        </div>
                      </label>
                    );
                  })
                ) : (
                  <p className="text-[#1F2328]/60 text-center py-4">No unassigned scanners available.</p>
                )}
              </div>
            </div>

            {/* Footer */}
            <div className="flex items-center justify-end gap-3 px-6 py-5 bg-gray-50 border-t border-[#1F2328]/5">
              <button 
                onClick={() => { setIsModalOpen(false); setSelectedScanners([]); }} 
                className="px-5 py-2.5 text-sm font-bold text-[#59636E] hover:text-[#1F2328] hover:bg-gray-200 rounded-xl transition-colors"
              >
                Cancel
              </button>
              <button 
                onClick={handleAssignMultiple} 
                disabled={selectedScanners.length === 0} 
                className="px-5 py-2.5 text-sm font-bold text-white bg-[#1F2328] hover:bg-[#3a414a] disabled:opacity-50 disabled:cursor-not-allowed rounded-xl shadow-md transition-all active:scale-95"
              >
                Save ({selectedScanners.length})
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
};
