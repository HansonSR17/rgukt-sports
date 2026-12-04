// hooks/useApplicationAdmin1.js
import { useState, useEffect } from 'react';
import axios from 'axios';

const useApplicationAdmin1 = (eventId) => {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchApplications = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await axios.get(
        `/api/applications/${eventId}/applications/handleHod`,
        { withCredentials: true }
      );
      if (response.data.success) {
        setApplications(response.data.applications || []);
      } else {
        setError('Failed to fetch applications');
      }
    } catch (err) {
      console.error('Error fetching applications:', err);
      setError('Error loading applications. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplications();
  }, [eventId]);

  return {
    applications,
    loading,
    error,
    refetch: fetchApplications,
  };
};

export default useApplicationAdmin1;