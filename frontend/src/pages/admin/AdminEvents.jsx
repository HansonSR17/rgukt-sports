import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import useEvents from '../../hooks/useEvents';
import useExpiryText from '../../hooks/useExpiryText';

const AdminEvents = () => {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [activeTab, setActiveTab] = useState('all');
  const [eventTypes, setEventTypes] = useState([]);
  const { events, loading, error, refetch } = useEvents();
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

  const handlePostEvent = () => navigate('/admin/postEvent');
  const handleDetails = (eventId) => navigate(`/${eventId}/applications`);

  return (
    <div className="min-h-screen bg-gray-50 p-4 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto bg-white rounded-xl shadow-md overflow-hidden border border-gray-100">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center p-4 sm:p-6 bg-[#900] gap-3">
          <h1 className="text-2xl sm:text-3xl font-bold text-white">Upcoming Sports Events</h1>
          <button
            onClick={handlePostEvent}
            className="bg-white hover:bg-red-50 text-[#900] font-semibold text-sm sm:text-base py-2 px-4 rounded-lg shadow transition duration-200"
          >
            + Post Event
          </button>
        </div>

        {eventTypes.length > 0 && (
          <div className="px-4 sm:px-6 pt-4 border-b">
            <div className="flex overflow-x-auto pb-1">
              {eventTypes.map(type => (
                <button
                  key={type.id}
                  onClick={() => setActiveTab(type.id)}
                  className={`whitespace-nowrap px-4 py-2 text-sm font-medium rounded-t-lg mr-2 transition-colors ${
                    activeTab === type.id 
                      ? 'bg-red-50 text-[#900] border-b-2 border-[#900]' 
                      : 'text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  {type.name}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="p-4 sm:px-6">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter by event or sport..."
            className="w-full sm:w-80 px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-[#900]"
          />
        </div>

        <div className="p-4 sm:p-6 overflow-x-auto">
          {loading ? (
            <p className="text-center text-[#900]">Loading events...</p>
          ) : error ? (
            <p className="text-center text-red-500 font-semibold">{error}</p>
          ) : (
            <table className="w-full min-w-[600px] border-collapse">
              <thead>
                <tr className="border-b-2 border-black">
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">S.no</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Event</th>
                  {eventTypes.length > 1 && (
                    <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Type</th>
                  )}
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Sport</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Date</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Expiry</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Venue</th>
                  <th className="text-right py-3 px-4 text-sm font-semibold text-gray-700">Details</th>
                </tr>
              </thead>
              <tbody>
                {filteredEvents.map((event, index) => (
                  <tr
                    key={event._id}
                    className={`border-b border-gray-200 ${index % 2 === 0 ? 'bg-white' : 'bg-gray-50'} hover:bg-red-50`}
                  >
                    <td className="py-3 px-4 text-sm text-gray-800 font-medium">{index + 1}</td>
                    <td className="py-3 px-4 text-sm font-semibold text-[#900]">{event.eventName}</td>
                    {eventTypes.length > 1 && (
                      <td className="py-3 px-4 text-sm font-medium capitalize">
                        {event.eventType && (
                          <span className={`px-2 py-1 rounded-full text-xs ${
                            event.eventType.includes('South-Zone') ? 'bg-purple-100 text-purple-800' :
                            event.eventType.includes('All-India') ? 'bg-yellow-100 text-yellow-800' :
                            event.eventType.includes('friendly') ? 'bg-green-100 text-green-800' :
                            'bg-red-100 text-[#900]'
                          }`}>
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
                        className="inline-block text-lg font-bold text-gray-600 cursor-pointer hover:text-gray-800"
                      >
                        ...
                      </span>
                    </td>
                  </tr>
                ))}
                {filteredEvents.length === 0 && (
                  <tr>
                    <td colSpan={eventTypes.length > 1 ? 8 : 7} className="py-4 px-4 text-center text-gray-500">
                      No {activeTab === 'all' ? '' : activeTab} events found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminEvents;
