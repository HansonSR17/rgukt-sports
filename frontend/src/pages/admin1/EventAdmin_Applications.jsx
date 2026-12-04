import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import useApplicationAdmin1 from '../../hooks/useApplicationAdmin1';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useSelector } from 'react-redux';

const EventAdmin_Applications = () => {
  const { id: eventId } = useParams();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);

  const [actionLoading, setActionLoading] = useState({ id: null, action: null });
  const [selectedSport, setSelectedSport] = useState('all');

  const { applications, loading, error, refetch } = useApplicationAdmin1(eventId);

  const handleDetailsClick = (application) => {
    navigate('/event/admin1/application/details', {
      state: {
        details: application.details,
        aadharFile: application.aadharFile,
        pucCertificateFile: application.pucCertificateFile,
        photo: application.photo,
        eventId: eventId,
        eventDetails: application.eventId,
      },
    });
  };

  // HOD forwards application to Sports Board Secretary
  const handleSendToSecretary = async (applicationId) => {
    setActionLoading({ id: applicationId, action: 'sendToSecretary' });
    try {
      const res = await axios.get(
        `/api/applications/${applicationId}/handleChange`,
        { withCredentials: true }
      );
      if (res.data.success) {
        toast.success('Application successfully sent to Sports Board Secretary! 📤');
        await refetch();
      }
    } catch (err) {
      console.error('Error forwarding to Secretary:', err);
      toast.error(err.response?.data?.message || 'Failed to send to Secretary.');
    } finally {
      setActionLoading({ id: null, action: null });
    }
  };

  // HOD rejects application
  const handleReject = async (applicationId) => {
    setActionLoading({ id: applicationId, action: 'reject' });
    try {
      const res = await axios.put(
        `/api/applications/${applicationId}/status`,
        { status: 'rejected' },
        { withCredentials: true }
      );
      if (res.data.success) {
        toast.success('Application rejected ❌');
        await refetch();
      }
    } catch (err) {
      console.error('Error rejecting application:', err);
      toast.error('Failed to reject application.');
    } finally {
      setActionLoading({ id: null, action: null });
    }
  };

  // Extract unique sports for Segregation Tabs
  const uniqueSports = Array.from(
    new Set(
      applications.map(
        (app) => app.eventId?.sport || app.details?.sport || 'General'
      )
    )
  );

  const filteredApplications = applications.filter((app) => {
    if (selectedSport === 'all') return true;
    const sport = app.eventId?.sport || app.details?.sport || 'General';
    return sport.toLowerCase() === selectedSport.toLowerCase();
  });

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen bg-gray-50">
        <div className="flex flex-col items-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#900] mb-4"></div>
          <p className="text-gray-600 font-medium">Loading campus applications...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex justify-center items-center h-screen bg-gray-50">
        <div className="bg-red-50 border border-red-300 text-red-700 px-6 py-4 rounded-xl max-w-md text-center shadow-md">
          <p className="font-semibold">{error}</p>
          <button
            onClick={() => navigate('/admin1/events')}
            className="mt-4 bg-[#900] hover:bg-[#700] text-white py-2 px-4 rounded-lg text-sm font-medium transition"
          >
            Back to Events
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Back button and Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
          <button
            onClick={() => navigate('/admin1/events')}
            className="flex items-center text-[#900] hover:text-[#700] font-semibold transition-colors"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-1" viewBox="0 0 20 20" fill="currentColor">
              <path
                fillRule="evenodd"
                d="M9.707 16.707a1 1 0 01-1.414 0l-6-6a1 1 0 010-1.414l6-6a1 1 0 011.414 1.414L5.414 9H17a1 1 0 110 2H5.414l4.293 4.293a1 1 0 010 1.414z"
                clipRule="evenodd"
              />
            </svg>
            Back to Events
          </button>
          <div className="text-left sm:text-right">
            <h1 className="text-2xl font-bold text-gray-900">Campus HOD Applications Review</h1>
            <p className="text-xs font-bold text-[#900] mt-1">
              Campus: {user?.college || 'RGUKT Campus'} | Review & Forward Applications to Secretary
            </p>
          </div>
        </div>

        {/* Event Banner */}
        {applications.length > 0 && (
          <div className="mb-6 bg-gradient-to-r from-[#900] to-[#700] rounded-xl shadow-lg p-6 text-white">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-2xl font-bold">{applications[0]?.eventId?.eventName}</h2>
                <div className="flex flex-wrap items-center gap-4 mt-2 text-sm text-red-100">
                  <div className="flex items-center">
                    <span className="mr-1.5">📍</span>
                    <span>{applications[0]?.eventId?.venue}</span>
                  </div>
                  <div className="flex items-center">
                    <span className="mr-1.5">🏆</span>
                    <span>{applications[0]?.eventId?.sport}</span>
                  </div>
                </div>
              </div>
              <div className="bg-white text-[#900] px-4 py-2 rounded-lg font-bold shadow text-sm">
                Total Campus Applications: {applications.length}
              </div>
            </div>
          </div>
        )}

        {/* Sport Segregation Tabs */}
        <div className="mb-6 bg-white p-4 rounded-xl shadow-sm border border-gray-200">
          <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">
            Segregate Applications by Sport:
          </h3>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setSelectedSport('all')}
              className={`px-4 py-2 rounded-lg text-sm font-semibold transition ${
                selectedSport === 'all'
                  ? 'bg-[#900] text-white shadow'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              All Sports ({applications.length})
            </button>
            {uniqueSports.map((sport) => {
              const count = applications.filter(
                (a) => (a.eventId?.sport || a.details?.sport || 'General').toLowerCase() === sport.toLowerCase()
              ).length;
              return (
                <button
                  key={sport}
                  onClick={() => setSelectedSport(sport)}
                  className={`px-4 py-2 rounded-lg text-sm font-semibold transition ${
                    selectedSport.toLowerCase() === sport.toLowerCase()
                      ? 'bg-[#900] text-white shadow'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  🏆 {sport} ({count})
                </button>
              );
            })}
          </div>
        </div>

        {/* Applications Table */}
        <div className="bg-white rounded-xl shadow-md overflow-hidden border border-gray-200">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3.5 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">S.No</th>
                  <th className="px-6 py-3.5 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">College ID</th>
                  <th className="px-6 py-3.5 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">Student Name</th>
                  <th className="px-6 py-3.5 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">Sport</th>
                  <th className="px-6 py-3.5 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">Campus</th>
                  <th className="px-6 py-3.5 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">Full Details</th>
                  <th className="px-6 py-3.5 text-center text-xs font-bold text-gray-600 uppercase tracking-wider">HOD Action</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredApplications.length > 0 ? (
                  filteredApplications.map((application, index) => (
                    <tr key={application._id} className="hover:bg-red-50/50 transition">
                      <td className="px-6 py-4 text-sm text-gray-500 font-medium">{index + 1}</td>
                      <td className="px-6 py-4 text-sm font-bold text-gray-900">{application.details?.collegeId}</td>
                      <td className="px-6 py-4 text-sm font-semibold text-gray-800">{application.details?.fullName}</td>
                      <td className="px-6 py-4 text-sm font-medium text-green-700">
                        {application.eventId?.sport || application.details?.sport || 'General'}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600">{application.details?.collegeName}</td>
                      <td className="px-6 py-4 text-sm">
                        <button
                          onClick={() => handleDetailsClick(application)}
                          className="text-[#900] font-semibold hover:underline"
                        >
                          View Details
                        </button>
                      </td>
                      <td className="px-6 py-4 text-sm text-center font-medium">
                        {application.status === 'accepted' ? (
                          <span className="inline-block px-3 py-1 bg-green-100 text-green-800 font-semibold rounded-full text-xs">
                            Accepted by Secretary ✅
                          </span>
                        ) : application.status === 'rejected' ? (
                          <span className="inline-block px-3 py-1 bg-red-100 text-red-800 font-semibold rounded-full text-xs">
                            Rejected ❌
                          </span>
                        ) : application.handleHOD ? (
                          <span className="inline-block px-3 py-1 bg-amber-100 text-amber-800 font-semibold rounded-full text-xs">
                            Sent to Secretary 📤
                          </span>
                        ) : (
                          <div className="flex justify-center items-center gap-2">
                            <button
                              onClick={() => handleSendToSecretary(application._id)}
                              disabled={actionLoading.id === application._id}
                              className="bg-[#900] hover:bg-[#700] text-white px-3 py-1.5 rounded-lg text-xs font-semibold shadow transition flex items-center gap-1 disabled:opacity-50"
                            >
                              {actionLoading.id === application._id && actionLoading.action === 'sendToSecretary' ? (
                                'Sending...'
                              ) : (
                                'Send to Secretary 📤'
                              )}
                            </button>
                            <button
                              onClick={() => handleReject(application._id)}
                              disabled={actionLoading.id === application._id}
                              className="bg-red-600 hover:bg-red-700 text-white px-3 py-1.5 rounded-lg text-xs font-semibold transition disabled:opacity-50"
                            >
                              Reject ❌
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="7" className="px-6 py-8 text-center text-sm text-gray-500">
                      No applications found for {selectedSport === 'all' ? 'this event' : selectedSport}.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EventAdmin_Applications;
