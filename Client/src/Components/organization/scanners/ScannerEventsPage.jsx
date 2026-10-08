import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import { Power, ArrowLeft, Plus } from 'lucide-react';

export const ScannerEventsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  
  const [events, setEvents] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [scanner, setScanner] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchAssignments = async () => {
    try {
      const token = localStorage.getItem('token');
      const config = { headers: { Authorization: `Bearer ${token}` } };
      const baseUrl = process.env.REACT_APP_API_URL || 'http://localhost:5000';
      
      const [eventsRes, assignmentsRes, scannerRes] = await Promise.all([
        axios.get(`${baseUrl}/api/events`, config),
        axios.get(`${baseUrl}/api/organization/scanner/${id}/assignments`, config),
        axios.get(`${baseUrl}/api/organization/scanner/${id}`, config)
      ]);
      
      if (eventsRes.data.success) setEvents(eventsRes.data.data);
      if (assignmentsRes.data.success) setAssignments(assignmentsRes.data.data);
      if (scannerRes.data.success) setScanner(scannerRes.data.data);
      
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

  const handleAssignEvent = async (eventId) => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.post(`${process.env.REACT_APP_API_URL || 'http://localhost:5000'}/api/organization/assign-event`, {
        eventId,
        scannerId: id
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.data.success) {
        toast.success('Event assigned successfully.');
        fetchAssignments();
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to assign event');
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

  return (
    <div className="p-4 lg:p-8 max-w-5xl mx-auto space-y-6 pb-20">
      <div>
        <button 
          onClick={() => navigate('/scanners')}
          className="flex items-center gap-2 text-sm font-medium text-[#1F2328]/60 hover:text-[#F7A23B] mb-4 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Scanners
        </button>
        <h2 className="text-2xl lg:text-3xl font-bold text-[#1F2328]">Manage Events for {scanner?.fullName}</h2>
        <p className="text-[#1F2328]/60 mt-1">Assign events or toggle access for this scanner.</p>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-[#1F2328]/10 overflow-hidden">
        <table className="w-full text-left text-sm text-[#1F2328]">
          <thead className="bg-gray-50 border-b border-[#1F2328]/5">
            <tr>
              <th className="px-6 py-3 font-medium text-[#1F2328]/60">Event Name</th>
              <th className="px-6 py-3 font-medium text-[#1F2328]/60 text-center">Status</th>
              <th className="px-6 py-3 font-medium text-[#1F2328]/60 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#1F2328]/5">
            {events.map(event => {
              const evtId = event.id || event._id;
              const assignment = assignments.find(a => a.eventId === evtId || (a.eventId && a.eventId._id === evtId));
              
              return (
                <tr key={evtId} className="hover:bg-gray-50/50 transition-colors">
                  <td className="px-6 py-4 font-medium">{event.title}</td>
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
                    {assignment ? (
                      <button
                        onClick={() => handleUpdateStatus(assignment._id, assignment.status)}
                        className={`p-1.5 rounded transition-colors border inline-flex ${assignment.status === 1 ? 'bg-orange-50 hover:bg-orange-100 text-orange-600 border-orange-200' : 'bg-green-50 hover:bg-green-100 text-green-600 border-green-200'}`}
                        title={assignment.status === 1 ? "Suspend Access" : "Grant Access"}
                      >
                        <Power className="w-4 h-4" />
                      </button>
                    ) : (
                      <button
                        onClick={() => handleAssignEvent(evtId)}
                        className="px-3 py-1.5 flex items-center gap-1.5 ml-auto bg-[#1F2328] hover:bg-opacity-90 text-white rounded-[8px] font-medium text-xs transition-all shadow-sm"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        Assign
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}
            {events.length === 0 && (
              <tr><td colSpan="3" className="px-6 py-8 text-center text-[#1F2328]/50">No events found. Create an event first.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
