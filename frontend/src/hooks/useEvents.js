import { useState, useEffect } from 'react';
import axios from 'axios';

/**
 * Custom hook to fetch all events from backend.
 * Returns: { events, loading, error, refetch }
 */
const useEvents = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchEvents = async () => {
    try {
      setLoading(true);
      const res = await axios.get(`/api/events/all`, { withCredentials: true });
      if (res.data.success) {
        setEvents(res.data.events);
        setError('');
      } else {
        setError(res.data.message || 'Failed to fetch events');
      }
    } catch (err) {
      console.error('Error fetching events:', err);
      setError('Something went wrong while fetching events.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  return { events, loading, error, refetch: fetchEvents };
};

export default useEvents;
