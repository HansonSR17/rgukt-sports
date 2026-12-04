import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import useEvents from '../hooks/useEvents';
import useExpiryText from '../hooks/useExpiryText'; // Import the expiry text hook
import dayjs from 'dayjs';
import * as Tooltip from '@radix-ui/react-tooltip';
import { ArrowRight } from "lucide-react";

const statusStyles = {
  pending: 'bg-yellow-100 text-yellow-800',
  accepted: 'bg-green-100 text-green-800',
  rejected: 'bg-red-100 text-red-800',
};

const statusTooltips = {
  pending: {
    text: 'Your application is under review.',
    bg: 'bg-yellow-600',
  },
  accepted: {
    text: "Congratulations, you've been accepted!",
    bg: 'bg-green-600',
  },
  rejected: {
    text: 'Unfortunately, your application was rejected.',
    bg: 'bg-red-600',
  },
};

const Events = () => {
  const { events, loading, error } = useEvents();
  const { user } = useSelector((state) => state.auth);
  const navigate = useNavigate();
  const getExpiryText = useExpiryText(); // Initialize the expiry text hook

  const [search, setSearch] = useState('');
  const [activeTab, setActiveTab] = useState('all');
  const [eventTypes, setEventTypes] = useState([]);

  useEffect(() => {
    if (events?.length > 0) {
      const types = [...new Set(events.map((e) => e.eventType))];
      setEventTypes([{ id: 'all', name: 'All Events' }, ...types.map((t) => ({ id: t, name: t }))]);
    }
  }, [events]);

  const filteredEvents = events.filter((e) => {
    const matchesSearch =
      e.eventName?.toLowerCase().includes(search.toLowerCase()) ||
      e.sport?.toLowerCase().includes(search.toLowerCase());
    const matchesType =
      activeTab === 'all' || e.eventType?.toLowerCase() === activeTab.toLowerCase();
    return matchesSearch && matchesType;
  });

  return (
    <div className="min-h-screen bg-gray-50 p-2 sm:p-8">
      <div className="max-w-7xl mx-auto bg-white rounded-lg shadow-md overflow-hidden">
        <div className="p-3 sm:p-6 bg-[#900]">
          <h1 className="text-lg sm:text-2xl font-bold text-white">Student Events Portal</h1>
          <p className="text-red-100 text-xs sm:text-sm mt-1">Apply for upcoming events</p>
        </div>

        {/* Tabs */}
        {eventTypes.length > 0 && (
          <div className="px-3 sm:px-6 pt-4 border-b">
            <div className="flex overflow-x-auto pb-1">
              {eventTypes.map((type) => (
                <button
                  key={type.id}
                  onClick={() => setActiveTab(type.id)}
                  className={`whitespace-nowrap px-4 py-2 text-sm font-medium rounded-t-lg mr-2 transition-colors ${activeTab === type.id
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

        {/* Search */}
        <div className="p-3 sm:px-6">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter by event or sport..."
            className="w-full sm:w-80 px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-[#900]"
          />
        </div>

        {/* Table */}
        <div className="overflow-x-auto p-1 sm:p-4">
          {loading ? (
            <p className="text-center text-sm text-gray-600">Loading events...</p>
          ) : error ? (
            <p className="text-center text-sm text-red-500">{error}</p>
          ) : (
            <table className="w-full min-w-[700px]">
              <thead>
                <tr className="border-b-2 border-black">
                  <th className="text-left p-2 sm:p-3 text-xs sm:text-sm font-semibold">S.no</th>
                  <th className="text-left p-2 sm:p-3 text-xs sm:text-sm font-semibold">Event</th>
                  {eventTypes.length > 1 && (
                    <th className="text-left p-2 sm:p-3 text-xs sm:text-sm font-semibold">Type</th>
                  )}
                  <th className="text-left p-2 sm:p-3 text-xs sm:text-sm font-semibold">Sport</th>
                  <th className="text-left p-2 sm:p-3 text-xs sm:text-sm font-semibold">Date</th>
                  <th className="text-left p-2 sm:p-3 text-xs sm:text-sm font-semibold">Expiry</th>
                  <th className="text-left p-2 sm:p-3 text-xs sm:text-sm font-semibold">Venue</th>
                  <th className="text-right p-2 sm:p-3 text-xs sm:text-sm font-semibold">Status</th>
                </tr>
              </thead>
              <tbody>
                {filteredEvents.map((event, index) => {
                  const formattedDate = dayjs(event.createdAt).format('DD-MM-YY');
                  const expiryText = getExpiryText(event.expiryDate); // Get formatted expiry text
                  const isExpired = expiryText.startsWith('expired'); // Check if event is expired

                  const applicant = event.applicants?.find(
                    (a) => a.studentId === user?._id
                  );
                  const status = applicant?.status;

                  return (
                    <tr
                      key={event._id}
                      className={`border-b border-gray-200 ${index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}`}
                    >
                      <td className="p-2 sm:p-3 text-xs sm:text-sm">{index + 1}</td>
                      <td className="p-2 sm:p-3 text-xs sm:text-sm font-semibold text-[#900]">
                        {event.eventName}
                      </td>

                      {eventTypes.length > 1 && (
                        <td className="p-2 sm:p-3 text-xs sm:text-sm font-medium capitalize">
                          <span className={`px-2 py-1 rounded-full text-xs ${event.eventType.includes('South-Zone') ? 'bg-purple-100 text-purple-800' :
                            event.eventType.includes('All-India') ? 'bg-yellow-100 text-yellow-800' :
                              event.eventType.includes('friendly') ? 'bg-green-100 text-green-800' :
                                'bg-red-100 text-[#900]'
                            }`}>
                            {event.eventType}
                          </span>
                        </td>
                      )}

                      <td className="p-2 sm:p-3 text-xs sm:text-sm font-medium text-green-700">{event.sport}</td>
                      <td className="p-2 sm:p-3 text-xs sm:text-sm">{formattedDate}</td>
                      <td className="p-2 sm:p-3 text-xs sm:text-sm">
                        <span className={isExpired ? 'text-red-600' : 'text-gray-700'}>
                          {expiryText}
                        </span>
                      </td>
                      <td className="p-2 sm:p-3 text-xs sm:text-sm">
                        <div className="flex items-center">
                          <svg className="w-3 h-3 sm:w-4 sm:h-4 mr-1 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                          </svg>
                          <span className="truncate max-w-[80px] sm:max-w-none">{event.venue}</span>
                        </div>
                      </td>

                      {/* Status or Apply */}
                      <td className="p-2 sm:p-3 text-right">
                        <Tooltip.Provider delayDuration={150}>
                          {applicant ? (
                            <Tooltip.Root>
                              <Tooltip.Trigger asChild>
                                <span
                                  className={`inline-flex items-center gap-1 px-3 py-1 text-xs sm:text-sm font-medium rounded-full cursor-default ${statusStyles[status] || 'bg-gray-100 text-gray-800'
                                    }`}
                                >
                                  {status === 'pending' && <span className="text-yellow-500">🕒</span>}
                                  {status === 'accepted' && <span className="text-green-600">✅</span>}
                                  {status === 'rejected' && <span className="text-red-500">❌</span>}
                                  {status.charAt(0).toUpperCase() + status.slice(1)}
                                </span>
                              </Tooltip.Trigger>
                              <Tooltip.Content
                                side="top"
                                className={`text-white px-3 py-1 rounded text-xs shadow-md ${statusTooltips[status]?.bg || 'bg-gray-800'
                                  }`}
                              >
                                {statusTooltips[status]?.text}
                                <Tooltip.Arrow className="fill-current" />
                              </Tooltip.Content>
                            </Tooltip.Root>
                          ) : isExpired ? (
                            // Show "Event Expired" button if event is expired
                            <button
                              disabled
                              className="inline-flex items-center px-2 py-1 rounded bg-gray-400 text-white text-xs sm:text-sm cursor-not-allowed"
                            >
                              Event Expired
                            </button>
                          ) : (
                            // Show "Apply" button if event is not expired
                            <Tooltip.Root>
                              <Tooltip.Trigger asChild>
                                <button
                                  onClick={() => navigate(`/apply/${event._id}`)}
                                  className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-green-500 to-emerald-600 text-white text-sm sm:text-base font-medium shadow-md hover:shadow-lg hover:from-green-600 hover:to-emerald-700 transition-all duration-200 ease-in-out"
                                >
                                  Apply
                                  <ArrowRight size={16} />
                                </button>

                              </Tooltip.Trigger>
                              <Tooltip.Content
                                side="top"
                                className="bg-gradient-to-br from-blue-600 to-indigo-600 text-white px-4 py-2 rounded-md text-sm font-medium shadow-lg animate-fade-in transition-opacity duration-200"
                              >
                                Apply to this Event
                                <Tooltip.Arrow className="fill-blue-600" />
                              </Tooltip.Content>
                            </Tooltip.Root>
                          )}
                        </Tooltip.Provider>
                      </td>
                    </tr>
                  );
                })}

                {filteredEvents.length === 0 && (
                  <tr>
                    <td
                      colSpan={eventTypes.length > 1 ? 8 : 7}
                      className="text-center py-4 text-gray-500"
                    >
                      No events found for this filter.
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

export default Events;