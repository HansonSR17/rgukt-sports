import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Mail } from 'lucide-react';

const USER_API_END_POINT = `/api/students`;

export default function VerifyOTP() {
  const location = useLocation();
  const { formData, profilePic } = location.state || {};
  const [otp, setOtp] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [resendDisabled, setResendDisabled] = useState(false);
  const [resendTimer, setResendTimer] = useState(30);
  const navigate = useNavigate();

  useEffect(() => {
    if (!formData || !formData.email) {
      navigate('/register');
    }
  }, [formData, navigate]);
  // Redirect if formData or email is missing
  if (!location.state || !formData?.email) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="bg-white p-8 rounded-lg shadow-md text-center">
          <h2 className="text-2xl font-bold text-[#900] mb-4">Invalid Access</h2>
          <p className="mb-4">Please complete the registration form first.</p>
          <button
            onClick={() => navigate('/register')}
            className="bg-[#900] text-white py-2 px-4 rounded-md hover:bg-[#700] transition-colors"
          >
            Go to Registration
          </button>
        </div>
      </div>
    );
  }

  const handleVerify = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    // Validate OTP
    if (otp.length !== 6 || !/^\d+$/.test(otp)) {
      setError("Please enter a valid 6-digit OTP.");
      setLoading(false);
      return;
    }

    try {
      // Verify OTP
      const verifyResponse = await axios.post(`${USER_API_END_POINT}/verify-otp`, {
        email: formData.email,
        otp
      });

      if (verifyResponse.data.success) {
        // Proceed with registration
        const data = new FormData();
        for (const key in formData) {
          data.append(key, formData[key]);
        }

        if (profilePic) {
          data.append("file", profilePic);
        }

        const registerResponse = await axios.post(`${USER_API_END_POINT}/register`, data, {
          headers: { 'Content-Type': 'multipart/form-data' },
          withCredentials: true,
        });

        if (registerResponse.data.success) {
          navigate('/login', {
            state: { success: 'Registration successful! Please login.' }
          });
        }
      }
    } catch (err) {
      setError(err.response?.data?.message || err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleResendOTP = async () => {
    try {
      setResendDisabled(true);
      await axios.post(`${USER_API_END_POINT}/resend-otp`, {
        email: formData.email
      });

      // Reset and start countdown
      let timer = 30;
      setResendTimer(timer);
      const interval = setInterval(() => {
        timer -= 1;
        setResendTimer(timer);
        if (timer <= 0) {
          clearInterval(interval);
          setResendDisabled(false);
        }
      }, 1000);
    } catch (err) {
      setError(err.response?.data?.message || err.message);
      setResendDisabled(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="bg-white p-8 rounded-lg shadow-md w-full max-w-md">
        <h2 className="text-2xl font-bold text-center text-[#900] mb-6">Verify Your Email</h2>

        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-2 rounded relative mb-4 text-center">
            {error}
          </div>
        )}

        <div className="text-center mb-6">
          <p>We've sent a 6-digit OTP to <strong>{formData.email}</strong></p>
          <p className="text-sm text-gray-600 mt-2">Please check your inbox and enter the code below</p>
        </div>

        <form onSubmit={handleVerify} className="space-y-6">
          <div className="relative">
            <Mail className="absolute inset-y-0 left-0 pl-3 h-5 w-5 text-gray-400 top-9" />
            <input
              type="text"
              value={formData.email}
              readOnly
              className="block w-full pl-10 py-2 border border-gray-300 rounded-md shadow-sm mb-4 bg-gray-100"
            />
          </div>

          <div>
            <label htmlFor="otp" className="block text-sm font-medium text-gray-700 mb-1">OTP Code</label>
            <input
              id="otp"
              name="otp"
              type="text"
              value={otp}
              onChange={(e) => setOtp(e.target.value.trim())}
              required
              maxLength="6"
              className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-[#900] focus:border-[#900] text-center text-xl tracking-widest"
              placeholder="------"
            />
          </div>

          <div className="flex justify-between items-center text-sm">
            <button
              type="button"
              onClick={handleResendOTP}
              disabled={resendDisabled}
              className={`text-[#900] hover:text-[#700] ${resendDisabled ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              Resend OTP {resendDisabled && `(${resendTimer}s)`}
            </button>
          </div>

          <button
            type="submit"
            disabled={loading}
            className={`w-full py-2 px-4 rounded-md transition-colors ${loading
              ? 'bg-gray-400 text-white cursor-not-allowed'
              : 'bg-[#900] text-white hover:bg-[#700]'
              }`}
          >
            {loading ? 'Verifying...' : 'Verify & Register'}
          </button>
        </form>
      </div>
    </div>
  );
}
