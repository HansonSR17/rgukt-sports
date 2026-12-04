import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import useEvents from '../../hooks/useEvents';
import useExpiryText from '../../hooks/useExpiryText';

import { useSelector } from 'react-redux';

const Admin_Events = () => {
  const navigate = useNavigate();
  const { user } = useSelector(state => state.auth);
  const [search, setSearch] = useState('');
  const [activeTab, setActiveTab] = useState('all');
  const [eventTypes, setEventTypes] = useState([]);
  const { events, loading, error } = useEvents();
  const getExpiryText = useExpiryText();

  useEffect(() => {
    if (events && events.length > 0) {
      const types = [...new Set(events.map(event => event.eventType))];
      setEventTypes([
        { id: 'all', name: 'All Events' },
        ...types.map(type => ({ id: type, name: type }))
      ]);
    }
  }, [events]);

  const filteredEvents = events.filter(e => {
    const matchesSearch =
      e.eventName?.toLowerCase().includes(search.toLowerCase()) ||
      e.sport?.toLowerCase().includes(search.toLowerCase());

    const matchesType =
      activeTab === 'all' ||
      e.eventType?.toLowerCase() === activeTab.toLowerCase();

    return matchesSearch && matchesType;
  });

  const handleDetails = (eventId) => navigate(`/admin1/${eventId}/applications`);

  return (
    <div className="min-h-screen bg-[#F7F7F7] p-4 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto bg-white rounded-xl shadow-md overflow-hidden">

        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center p-4 sm:p-6 bg-[#900] gap-3">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-white">HOD Sports Portal</h1>
            <p className="text-red-100 text-sm mt-1 font-medium">
              Campus: <span className="text-yellow-300 font-bold">{user?.college || "RGUKT Campus"}</span> | Head of Department Applications Review
            </p>
          </div>
        </div>

        {/* Tabs */}
        {eventTypes.length > 0 && (
          <div className="px-4 sm:px-6 pt-4 border-b border-[#900]">
            <div className="flex overflow-x-auto pb-1">
              {eventTypes.map(type => (
                <button
                  key={type.id}
                  onClick={() => setActiveTab(type.id)}
                  className={`whitespace-nowrap px-4 py-2 text-sm font-medium rounded-t-lg mr-2 transition-colors 
                    ${activeTab === type.id
                      ? 'bg-[#f3d1d1] text-[#900] border-b-2 border-[#900]'
                      : 'text-[#900] hover:bg-red-50'
                    }`}
                >
                  {type.name}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Search bar */}
        <div className="p-4 sm:px-6">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter by event or sport..."
            className="w-full sm:w-80 px-4 py-2 border border-[#900] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#900]"
          />
        </div>

        {/* Events Table */}
        <div className="p-4 sm:p-6 overflow-x-auto">
          {loading ? (
            <p className="text-center text-[#001f3f]">Loading events...</p>
          ) : error ? (
            <p className="text-center text-red-600 font-semibold">{error}</p>
          ) : (
            <div
              className={`${filteredEvents.length > 10
                  ? 'max-h-[450px] overflow-y-auto'
                  : filteredEvents.length > 5
                    ? 'max-h-[350px] overflow-y-auto'
                    : ''
                }`}
            >
              <table className="w-full min-w-[600px] border-collapse">
                <thead className="bg-[#f7faff] sticky top-0 border-b border-[#001f3f]">
                  <tr>
                    <th className="text-left py-3 px-4 text-sm font-semibold text-[#001f3f]">S.no</th>
                    <th className="text-left py-3 px-4 text-sm font-semibold text-[#001f3f]">Event</th>
                    {eventTypes.length > 1 && (
                      <th className="text-left py-3 px-4 text-sm font-semibold text-[#001f3f]">Type</th>
                    )}
                    <th className="text-left py-3 px-4 text-sm font-semibold text-[#001f3f]">Sport</th>
                    <th className="text-left py-3 px-4 text-sm font-semibold text-[#001f3f]">Date</th>
                    <th className="text-left py-3 px-4 text-sm font-semibold text-[#001f3f]">Expiry</th>
                    <th className="text-left py-3 px-4 text-sm font-semibold text-[#001f3f]">Venue</th>
                    <th className="text-right py-3 px-4 text-sm font-semibold text-[#001f3f]">Details</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredEvents.map((event, index) => (
                    <tr
                      key={event._id}
                      className={`border-b border-gray-300 ${index % 2 === 0 ? 'bg-white' : 'bg-[#f7faff]'
                        } hover:bg-[#e6f0ff] cursor-pointer`}
                    >
                      <td className="py-3 px-4 text-sm text-[#001f3f] font-medium">{index + 1}</td>
                      <td className="py-3 px-4 text-sm font-semibold text-[#001f3f]">{event.eventName}</td>
                      {eventTypes.length > 1 && (
                        <td className="py-3 px-4 text-sm font-medium capitalize">
                          {event.eventType && (
                            <span
                              className={`px-2 py-1 rounded-full text-xs ${event.eventType.includes('South-Zone')
                                  ? 'bg-purple-100 text-purple-800'
                                  : event.eventType.includes('All-India')
                                    ? 'bg-yellow-100 text-yellow-800'
                                    : event.eventType.includes('friendly')
                                      ? 'bg-green-100 text-green-800'
                                      : 'bg-[#001f3f] text-white'
                                }`}
                            >
                              {event.eventType}
                            </span>
                          )}
                        </td>
                      )}
                      <td className="py-3 px-4 text-sm font-medium text-green-700">{event.sport}</td>
                      <td className="py-3 px-4 text-sm text-gray-700">
                        {new Date(event.createdAt).toLocaleDateString()}
                      </td>
                      <td className="py-3 px-4 text-sm text-gray-700">
                        {getExpiryText(event.expiryDate)}
                      </td>
                      <td className="py-3 px-4 text-sm">{event.venue}</td>
                      <td className="py-3 px-4 text-right">
                        <span
                          onClick={() => handleDetails(event._id)}
                          className="inline-block text-lg font-bold text-[#990000] cursor-pointer hover:text-[#661111]"
                        >
                          ...
                        </span>
                      </td>
                    </tr>
                  ))}
                  {filteredEvents.length === 0 && (
                    <tr>
                      <td
                        colSpan={eventTypes.length > 1 ? 8 : 7}
                        className="py-4 px-4 text-center text-gray-500"
                      >
                        No {activeTab === 'all' ? '' : activeTab} events found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Admin_Events;