import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff } from 'lucide-react'; // Icons for input fields and eye toggle
import { Header } from '../../components/Header';
import { Navigation } from '../../components/Navigation';
import { Footer } from '../../components/Footer';
import { useDispatch, useSelector } from 'react-redux';
import { setUser } from '../../redux/authSlice';
import axios from 'axios'; // Ensure axios is imported

const AdminLogin = () => {
  // State for form fields - Changed collegeId to email
  const [formData, setFormData] = useState({
    email: '', // Changed from collegeId to email
    password: '',
  });
  const { user } = useSelector(store => store.auth);

  const dispatch = useDispatch();
  // UI state for error, success messages, and password visibility
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();


  // Handle form input changes
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    try {
      // Send login request to backend
      setLoading(true);
      const res = await axios.post(`/api/admins/login`, formData, {
        headers: {
          "Content-Type": "application/json"
        },
        withCredentials: true,
      });

      if (res.data.success) {
        setSuccess(res.data.message);
        dispatch(setUser(res.data.admin));
        if (res.data.admin.role === 'admin') {
          navigate('/admin/events');
        } else if (res.data.admin.role === 'admin1') {
          navigate('/admin1/events');
        } else {
          navigate('/');
        }
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Please try again.');
    }
    finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      if (user.role === 'admin') {
        navigate('/admin/events');
      } else if (user.role === 'admin1') {
        navigate('/admin1/events');
      }
    }
  }, [user]);

  const handleSelectPreset = (email, password) => {
    setFormData({ email, password });
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-2xl mx-auto w-full">
        <div className="bg-white p-8 rounded-xl shadow-lg border border-gray-100">
          <div className="text-center mb-6">
            <h2 className="text-3xl font-extrabold text-[#900]">RGUKT Sports Administration Portal</h2>
            <p className="text-sm text-gray-600 mt-2">
              Authorized access for Sports Board Secretary & Campus HODs
            </p>
          </div>

          {error && <p className="text-red-600 bg-red-50 p-3 rounded-md text-center text-sm font-medium mb-4">{error}</p>}
          {success && <p className="text-green-600 bg-green-50 p-3 rounded-md text-center text-sm font-medium mb-4">{success}</p>}

          {/* Preset Login Buttons for quick testing */}
          <div className="mb-6 p-4 bg-gray-50 rounded-lg border border-gray-200">
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
              Select Preset Account (Click to Autofill):
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
              <button
                type="button"
                onClick={() => handleSelectPreset('secretary@rgukt.ac.in', 'admin123')}
                className="p-2 bg-red-800 text-white rounded font-medium text-left hover:bg-red-900 transition flex justify-between"
              >
                <span>🏆 Secretary (Head Admin)</span>
                <span className="opacity-75">secretary@rgukt.ac.in</span>
              </button>

              <button
                type="button"
                onClick={() => handleSelectPreset('hod.nuzvid@rgukt.ac.in', 'hod123')}
                className="p-2 bg-blue-700 text-white rounded font-medium text-left hover:bg-blue-800 transition flex justify-between"
              >
                <span>🏛️ HOD Nuzvid</span>
                <span className="opacity-75">hod.nuzvid@rgukt.ac.in</span>
              </button>

              <button
                type="button"
                onClick={() => handleSelectPreset('hod.rkvalley@rgukt.ac.in', 'hod123')}
                className="p-2 bg-blue-700 text-white rounded font-medium text-left hover:bg-blue-800 transition flex justify-between"
              >
                <span>🏛️ HOD RK Valley</span>
                <span className="opacity-75">hod.rkvalley@rgukt.ac.in</span>
              </button>

              <button
                type="button"
                onClick={() => handleSelectPreset('hod.sklm@rgukt.ac.in', 'hod123')}
                className="p-2 bg-blue-700 text-white rounded font-medium text-left hover:bg-blue-800 transition flex justify-between"
              >
                <span>🏛️ HOD Srikakulam</span>
                <span className="opacity-75">hod.sklm@rgukt.ac.in</span>
              </button>

              <button
                type="button"
                onClick={() => handleSelectPreset('hod.ongole@rgukt.ac.in', 'hod123')}
                className="p-2 bg-blue-700 text-white rounded font-medium text-left hover:bg-blue-800 transition flex justify-between sm:col-span-2"
              >
                <span>🏛️ HOD Ongole</span>
                <span className="opacity-75">hod.ongole@rgukt.ac.in</span>
              </button>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 gap-6">
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">Email Address</label>
                <div className="relative">
                  <Mail className="absolute inset-y-0 left-0 pl-3 h-5 w-5 text-gray-400 mt-2.5" />
                  <input
                    id="email"
                    name="email"
                    type="email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                    placeholder="e.g. secretary@rgukt.ac.in or hod.nuzvid@rgukt.ac.in"
                    className="block w-full pl-10 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-[#900] focus:border-[#900]"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">Password</label>
                <div className="relative">
                  <Lock className="absolute inset-y-0 left-0 pl-3 h-5 w-5 text-gray-400 mt-2.5" />
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    value={formData.password}
                    onChange={handleChange}
                    required
                    placeholder="••••••••"
                    className="block w-full pl-10 pr-10 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-[#900] focus:border-[#900]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-500"
                    tabIndex={-1}
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>
            </div>

            {loading ? (
              <button
                type="button"
                disabled
                className="w-full bg-gray-400 text-white py-2.5 px-4 rounded-md flex items-center justify-center gap-2 cursor-not-allowed font-medium"
              >
                <svg
                  className="animate-spin h-5 w-5 text-white"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
                  />
                </svg>
                Authenticating...
              </button>
            ) : (
              <button
                type="submit"
                className="w-full bg-[#900] text-white py-2.5 px-4 rounded-md hover:bg-[#700] transition-colors font-semibold shadow"
              >
                Login to Portal
              </button>
            )}
          </form>

          <div className="mt-6 text-center space-y-3">
            <p className="text-sm text-gray-600">
              Are you a Student?{' '}
              <Link to="/login" className="text-[#900] hover:text-[#700] font-medium underline">
                Student Login Portal
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AdminLogin
