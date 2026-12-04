
import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff } from 'lucide-react'; // Icons for input fields and eye toggle
import { Header } from '../../components/Header';
import { Navigation } from '../../components/Navigation';
import { Footer } from '../../components/Footer';
import { useDispatch, useSelector } from 'react-redux';
import { setUser } from '../../redux/authSlice';
import axios from 'axios'; // Ensure axios is imported

export default function Login() {
  // State for form fields - Changed collegeId to email
  const [formData, setFormData] = useState({
    email: '', // Changed from collegeId to email
    password: '',
  });
  const { user } = useSelector(store => store.auth);
  useEffect(() => {
    if (user) {
      navigate("/");
    }
  }, [])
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
      const res = await axios.post(`/api/students/login`, formData, {
        headers: {
          "Content-Type": "application/json"
        },
        withCredentials: true,
      });

      if (res.data.success) {
        setSuccess(res.data.message);
        dispatch(setUser(res.data.student));
        navigate('/');
      }
    } catch (err) {
      // Set error message based on backend response or general error
      setError(err.response?.data?.message || 'Login failed. Please try again.');
    }
    finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-2xl mx-auto my-16 px-4">
        <div className="bg-white p-8 rounded-lg shadow-md">
          <h2 className="text-2xl font-bold text-center text-[#900] mb-8">Student Login</h2>

          {error && <p className="text-red-500 text-center mb-4">{error}</p>}
          {success && <p className="text-green-500 text-center mb-4">{success}</p>}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 gap-6">
              {/* Email Field - Changed from College ID */}
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                <div className="relative">
                  <Mail className="absolute inset-y-0 left-0 pl-3 h-5 w-5 text-gray-400" />
                  <input
                    id="email"
                    name="email"
                    type="email" // Changed to email type for better validation
                    value={formData.email}
                    onChange={handleChange}
                    required
                    className="block w-full pl-10 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-[#900] focus:border-[#900]"
                  />
                </div>
              </div>

              {/* Password Field with Eye Toggle */}
              <div>
                <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">Password</label>
                <div className="relative">
                  <Lock className="absolute inset-y-0 left-0 pl-3 h-5 w-5 text-gray-400" />
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    value={formData.password}
                    onChange={handleChange}
                    required
                    className="block w-full pl-10 pr-10 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-[#900] focus:border-[#900]"
                  />
                  {/* Eye button to toggle visibility */}
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-500"
                    tabIndex={-1}
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
                {/* Forgot Password Link */}
                <div className="text-right mt-1">
                  <Link
                    to="/forgot-password"
                    className="text-sm text-[#900] hover:text-[#700] hover:underline"
                  >
                    Forgot Password?
                  </Link>
                </div>
              </div>
            </div>

            {/* Submit button or spinner */}
            {loading ? (
              <button
                type="button"
                disabled
                className="w-full bg-gray-400 text-white py-2 px-4 rounded-md flex items-center justify-center gap-2 cursor-not-allowed"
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
                Please wait...
              </button>
            ) : (
              <button
                type="submit"
                className="w-full bg-[#900] text-white py-2 px-4 rounded-md hover:bg-[#700] transition-colors"
              >
                Login
              </button>
            )}
          </form>

          {/* Redirect to Register and Admin Login */}
          <div className="mt-6 text-center space-y-3">
            <p className="text-sm text-gray-600">
              Don't have an account?{' '}
              <Link to="/register" className="text-[#900] hover:text-[#700] font-medium">
                Register here
              </Link>
            </p>

            {/* Added Admin Login Link */}
            <p className="text-sm text-gray-600">
              Are you an admin?{' '}
              <Link to="/admin/login" className="text-[#900] hover:text-[#700] font-medium">
                Login as admin
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}