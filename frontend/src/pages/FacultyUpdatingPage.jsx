import React, { useState } from 'react';
import { useParams, useLocation, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import { Loader2, ArrowLeft } from 'lucide-react';
import 'react-toastify/dist/ReactToastify.css';

const FacultyUpdatingPage = () => {
  const { id } = useParams();
  const location = useLocation();
  const member = location?.state?.member;

  const [showAdvanced, setShowAdvanced] = useState(false);
  const [passwordMode, setPasswordMode] = useState(false);

  const [basicForm, setBasicForm] = useState({
    fullName: member?.fullName || '',
    email: member?.email || '',
  });

  const [advancedForm, setAdvancedForm] = useState({
    specialization: member?.specialization || '',
    college: member?.college || '',
    password: '',
    confirmPassword: '',
    profilePic: null,
  });

  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleBasicChange = (e) => {
    setBasicForm({ ...basicForm, [e.target.name]: e.target.value });
  };

  const handleAdvancedChange = (e) => {
    const { name, value, files } = e.target;
    if (name === 'profilePic') {
      setAdvancedForm({ ...advancedForm, profilePic: files[0] });
    } else {
      setAdvancedForm({ ...advancedForm, [name]: value });
    }
  };

  const handleBasicSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const formData = {
      fullName: basicForm.fullName,
      email: basicForm.email,
    };

    try {
      const otpResponse = await axios.post(
        `/api/admins/generate-otp`,
        formData,
        { withCredentials: true }
      );

      if (otpResponse.data.success) {
        toast.success('OTP sent to email!');
        navigate(`/admin/${member?._id}/verify`, { state: { formData } });
      } else {
        toast.error('Failed to send OTP. Please try again.');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'OTP request failed!');
    } finally {
      setLoading(false);
    }
  };

  const handleAdvancedSubmit = async (e) => {
    e.preventDefault();

    if (passwordMode) {
      if (!advancedForm.password || !advancedForm.confirmPassword) {
        return toast.error('Please enter and confirm your new password!');
      }
      if (advancedForm.password !== advancedForm.confirmPassword) {
        return toast.error('Passwords do not match!');
      }

      const confirmPasswordChange = window.confirm(
        'Are you sure you want to update your password?'
      );
      if (!confirmPasswordChange) return;
    }

    setLoading(true);

    try {
      const formData = new FormData();

      if (passwordMode) {
        formData.append('password', advancedForm.password);
      } else {
        formData.append('specialization', advancedForm.specialization);
        formData.append('college', advancedForm.college);
        if (advancedForm.profilePic) {
          formData.append('file', advancedForm.profilePic);
        }
      }

      const updateResponse = await axios.put(
        `/api/admins/updateAdmin`,
        formData,
        {
          withCredentials: true,
          headers: { 'Content-Type': 'multipart/form-data' },
        }
      );

      if (updateResponse.data.success) {
        toast.success(
          passwordMode
            ? 'Password updated successfully!'
            : 'Advanced details updated successfully!'
        );
        navigate('/faculty');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed!');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen bg-gray-100">
      {/* ✅ Fixed Back Button at top-left of screen */}
      <button
        onClick={() => navigate('/faculty')}
        className="fixed top-4 left-4 flex items-center text-gray-700 hover:text-blue-600 transition bg-white px-3 py-2 rounded-lg shadow-md"
      >
        <ArrowLeft className="w-5 h-5 mr-1" />
        Back
      </button>

      <div className="max-w-xl mx-auto p-6 bg-white rounded-xl shadow-md mt-16 border border-gray-200">
        <h1 className="text-2xl font-bold text-center text-gray-800 mb-6">
          You're about to modify the Admin Details
        </h1>

        {/* Display Section */}
        <div className="bg-gray-50 p-4 rounded-lg mb-6 border border-gray-200">
          <div className="flex items-center gap-4 mb-4">
            {member?.profilePhoto && (
              <img
                src={member.profilePhoto}
                alt="Profile"
                className="w-20 h-20 rounded-full object-cover border shadow"
              />
            )}
            <div className="text-gray-700 space-y-1">
              <p>
                <strong>Full Name:</strong> {member?.fullName}
              </p>
              <p>
                <strong>College:</strong> {member?.college || 'N/A'}
              </p>
              <p>
                <strong>Role:</strong>{' '}
                {member?.role === 'admin1' ? 'HOD' : 'Admin'}
              </p>
              <p>
                <strong>Email:</strong> {member?.email}
              </p>
              <p>
                <strong>Specialization:</strong>{member?.specialization || 'N/A'}
              </p>
            </div>
          </div>
        </div>

        {/* Forms */}
        {!showAdvanced ? (
          <form
            onSubmit={handleBasicSubmit}
            className="space-y-4 bg-gray-50 p-5 rounded-lg border"
          >
            <input
              type="text"
              name="fullName"
              value={basicForm.fullName}
              onChange={handleBasicChange}
              placeholder="Full Name"
              className="w-full p-3 border rounded-lg shadow-sm text-gray-800 focus:ring-2 focus:ring-blue-500"
              required
            />
            <input
              type="email"
              name="email"
              value={basicForm.email}
              onChange={handleBasicChange}
              placeholder="Email"
              className="w-full p-3 border rounded-lg shadow-sm text-gray-800 focus:ring-2 focus:ring-blue-500"
              required
            />

            <button
              type="submit"
              className="w-full flex justify-center items-center gap-2 bg-blue-600 text-white py-2 rounded-lg shadow hover:bg-blue-700 transition"
              disabled={loading}
            >
              {loading && <Loader2 className="animate-spin w-5 h-5" />}
              Update Admin
            </button>

            <p
              className="text-sm text-blue-600 underline text-center cursor-pointer hover:text-blue-800"
              onClick={() => setShowAdvanced(true)}
            >
              Do you want to modify profile photo, college, specialization, or password?
            </p>
          </form>
        ) : (
          <form
            onSubmit={handleAdvancedSubmit}
            className="space-y-4 bg-gray-50 p-5 rounded-lg border"
          >
            {!passwordMode ? (
              <>
                <input
                  type="text"
                  name="college"
                  value={advancedForm.college}
                  onChange={handleAdvancedChange}
                  placeholder="College"
                  className="w-full p-3 border rounded-lg shadow-sm text-gray-800 focus:ring-2 focus:ring-green-500"
                />

                <input
                  type="text"
                  name="specialization"
                  value={advancedForm.specialization}
                  onChange={handleAdvancedChange}
                  placeholder="Specialization"
                  className="w-full p-3 border rounded-lg shadow-sm text-gray-800 focus:ring-2 focus:ring-green-500"
                />

                <input
                  type="file"
                  name="profilePic"
                  onChange={handleAdvancedChange}
                  className="w-full p-3 border rounded-lg shadow-sm text-gray-800 focus:ring-2 focus:ring-green-500"
                  accept="image/*"
                />

                <p
                  className="text-sm text-blue-600 underline text-center cursor-pointer hover:text-blue-800"
                  onClick={() => setPasswordMode(true)}
                >
                  Click if you want to change your password
                </p>
              </>
            ) : (
              <>
                <input
                  type="password"
                  name="password"
                  value={advancedForm.password}
                  onChange={handleAdvancedChange}
                  placeholder="New Password"
                  className="w-full p-3 border rounded-lg shadow-sm text-gray-800 focus:ring-2 focus:ring-red-500"
                  required
                />

                <input
                  type="password"
                  name="confirmPassword"
                  value={advancedForm.confirmPassword}
                  onChange={handleAdvancedChange}
                  placeholder="Confirm Password"
                  className="w-full p-3 border rounded-lg shadow-sm text-gray-800 focus:ring-2 focus:ring-red-500"
                  required
                />

                <p
                  className="text-sm text-gray-600 underline text-center cursor-pointer hover:text-gray-900"
                  onClick={() => setPasswordMode(false)}
                >
                  Undo → Go back to update college & specialization
                </p>
              </>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full flex justify-center items-center gap-2 bg-green-600 text-white py-2 rounded-lg shadow hover:bg-green-700 transition"
            >
              {loading && <Loader2 className="animate-spin w-5 h-5" />}
              {passwordMode ? 'Update Password' : 'Update Your Info'}
            </button>

            <p
              className="text-sm text-gray-600 underline text-center cursor-pointer hover:text-gray-900"
              onClick={() => setShowAdvanced(false)}
            >
              Go back to update only Full Name and Email
            </p>
          </form>
        )}
      </div>
    </div>
  );
};

export default FacultyUpdatingPage;
