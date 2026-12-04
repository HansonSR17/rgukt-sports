import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const allSportsList = [
  'Archery',
  'Badminton',
  'Basketball',
  'Cricket',
  'Fencing',
  'Football',
  'Kabaddi',
  'Softball',
  'Volleyball',
  'Yoga',
];

const venueOptions = [
  'RGUKT Nuzvid',
  'RGUKT RK Valley',
  'RGUKT Srikakulam',
  'RGUKT Ongole',
];

const AdminPostEvent = () => {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    eventName: '',
    venue: '',
    expiryDate: '',
    eventType: '',
  });

  const [selectedSports, setSelectedSports] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const getTodayString = () => {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const todayStr = getTodayString();

  const handleChange = (e) => {
    setError('');
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSportToggle = (sport) => {
    setError('');
    setSelectedSports((prev) =>
      prev.includes(sport)
        ? prev.filter((s) => s !== sport)
        : [...prev, sport]
    );
  };

  const handleSelectAllSports = () => {
    setError('');
    if (selectedSports.length === allSportsList.length) {
      setSelectedSports([]);
    } else {
      setSelectedSports([...allSportsList]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (selectedSports.length === 0) {
      setError('Please select at least one sport (or All Sports) for this event.');
      return;
    }

    if (form.expiryDate < todayStr) {
      setError('Expiry date cannot be in the past. Please select today or a future date.');
      return;
    }

    const confirm = window.confirm(
      `Are you sure you want to post this event with ${
        selectedSports.length === allSportsList.length
          ? 'ALL sports'
          : selectedSports.length + ' sport(s)'
      }?`
    );
    if (!confirm) return;

    setLoading(true);
    try {
      const payload = {
        ...form,
        sports: selectedSports,
        sport: selectedSports.join(', '),
      };

      const res = await axios.post(`/api/events/post`, payload, {
        headers: { 'Content-Type': 'application/json' },
        withCredentials: true,
      });
      navigate('/admin/events');
    } catch (err) {
      console.error('Error posting event:', err);
      setError(err.response?.data?.message || 'Failed to post event. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-50 to-rose-100 flex items-center justify-center px-4 py-8">
      <div className="bg-white w-full max-w-xl rounded-2xl shadow-lg p-6 sm:p-8 border border-gray-100">
        {/* Back button */}
        <button
          onClick={() => navigate('/admin/events')}
          className="mb-6 inline-flex items-center gap-2 text-[#900] font-semibold hover:text-[#700] transition duration-150"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
          </svg>
          Back to Events
        </button>

        <h2 className="text-2xl sm:text-3xl font-bold mb-6 text-center text-[#900]">Post New Event</h2>

        {error && (
          <div className="mb-4 p-3 bg-red-100 border border-red-300 text-red-700 text-sm rounded-lg font-medium">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Event Name */}
          <div>
            <label htmlFor="eventName" className="block text-sm font-semibold text-gray-700 mb-1">
              Event Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              id="eventName"
              name="eventName"
              placeholder="Enter event name (e.g. RGUKT Inter-Campus Meet 2026)"
              value={form.eventName}
              onChange={handleChange}
              required
              className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-[#900]"
            />
          </div>

          {/* Multiple Sports Selection */}
          <div>
            <div className="flex justify-between items-center mb-2">
              <label className="block text-sm font-semibold text-gray-700">
                Select Sports Participating <span className="text-red-500">*</span>
              </label>
              <button
                type="button"
                onClick={handleSelectAllSports}
                className="text-xs font-bold text-[#900] bg-red-50 hover:bg-red-100 px-2.5 py-1 rounded-md transition border border-red-200"
              >
                {selectedSports.length === allSportsList.length ? 'Deselect All' : '🏆 Select All Sports'}
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 p-3 bg-gray-50 border rounded-xl max-h-48 overflow-y-auto">
              {allSportsList.map((sport) => {
                const isChecked = selectedSports.includes(sport);
                return (
                  <label
                    key={sport}
                    className={`flex items-center gap-2 p-2 rounded-lg cursor-pointer text-xs font-semibold border transition ${
                      isChecked
                        ? 'bg-[#900] text-white border-[#900]'
                        : 'bg-white text-gray-700 hover:bg-gray-100 border-gray-200'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={isChecked}
                      onChange={() => handleSportToggle(sport)}
                      className="hidden"
                    />
                    <span>{isChecked ? '✅' : '⚽'}</span>
                    <span>{sport}</span>
                  </label>
                );
              })}
            </div>
            <p className="text-xs text-gray-500 mt-1">
              Selected ({selectedSports.length}): {selectedSports.join(', ') || 'None'}
            </p>
          </div>

          {/* Venue (Dropdown - Four Campuses) */}
          <div>
            <label htmlFor="venue" className="block text-sm font-semibold text-gray-700 mb-1">
              Venue / Host Campus <span className="text-red-500">*</span>
            </label>
            <select
              id="venue"
              name="venue"
              value={form.venue}
              onChange={handleChange}
              required
              className="w-full px-4 py-2 border rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-[#900]"
            >
              <option value="" disabled>Select venue / campus</option>
              {venueOptions.map((v) => (
                <option key={v} value={v}>{v}</option>
              ))}
            </select>
          </div>

          {/* Expiry Date (With restriction: min=today) */}
          <div>
            <label htmlFor="expiryDate" className="block text-sm font-semibold text-gray-700 mb-1">
              Expiry Date <span className="text-red-500">*</span>
            </label>
            <input
              type="date"
              id="expiryDate"
              name="expiryDate"
              min={todayStr}
              value={form.expiryDate}
              onChange={handleChange}
              required
              className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-[#900]"
            />
            <p className="text-xs text-gray-500 mt-1">
              Must be today or a future date.
            </p>
          </div>

          {/* Event Type (Dropdown) */}
          <div>
            <label htmlFor="eventType" className="block text-sm font-semibold text-gray-700 mb-1">
              Event Type <span className="text-red-500">*</span>
            </label>
            <select
              id="eventType"
              name="eventType"
              value={form.eventType}
              onChange={handleChange}
              required
              className="w-full px-4 py-2 border rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-[#900]"
            >
              <option value="" disabled>Select event type</option>
              <option value="South-Zone">South-Zone</option>
              <option value="All-India">All-India</option>
            </select>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className={`w-full text-white text-base font-semibold py-2.5 rounded-lg transition duration-200 shadow ${
              loading ? 'bg-red-400 cursor-not-allowed' : 'bg-[#900] hover:bg-[#700]'
            }`}
          >
            {loading ? (
              <div className="flex justify-center items-center gap-2">
                <svg
                  className="w-5 h-5 animate-spin text-white"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8v8z"
                  />
                </svg>
                Posting Event...
              </div>
            ) : (
              'Submit Event'
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

export default AdminPostEvent;
