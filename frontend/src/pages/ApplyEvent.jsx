import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import axios from 'axios';

const ApplyEvent = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);

  const [form, setForm] = useState({
    fullName: user?.fullName || '',
    fatherName: '',
    motherName: '',
    collegeName: user?.college || '',
    collegeId: user?.collegeId || '',
    dateOfBirth: '',
    durationOfCourse: '6 Years (Integrated PUC + B.Tech)',
    presentStudying: '',
    branch: '',
    yearOfPassingPuc: '',
    dateOfJoiningUniversity: '',
    dateOfJoiningBtech: '',
    numOfPrevParticipations: '0',
    mobileNumber: user?.phone || '',
    email: user?.email || '',
  });

  const collegeOptions = [
    'IIIT Nuzvid',
    'IIIT SKLM',
    'IIIT Rk Valley',
    'IIIT Ongole'
  ];

  const presentStudyingOptions = [
    'PUC-1 (Pre-University 1st Year)',
    'PUC-2 (Pre-University 2nd Year)',
    'E1 (B.Tech 1st Year)',
    'E2 (B.Tech 2nd Year)',
    'E3 (B.Tech 3rd Year)',
    'E4 (B.Tech 4th Year)'
  ];

  const branchOptions = [
    'General (PUC)',
    'Computer Science & Engineering (CSE)',
    'Electronics & Communication Engineering (ECE)',
    'Electrical & Electronics Engineering (EEE)',
    'Mechanical Engineering (ME)',
    'Civil Engineering (CE)',
    'Metallurgical & Materials Engineering (MME)',
    'Chemical Engineering (CHE)'
  ];

  const durationOptions = [
    '6 Years (Integrated PUC + B.Tech)',
    '4 Years (B.Tech)',
    '2 Years (PUC)'
  ];

  const currentYear = new Date().getFullYear();
  const pucPassingYears = [
    'Pursuing PUC',
    ...Array.from({ length: 10 }, (_, i) => String(currentYear - i))
  ];

  // Helper date strings
  const todayStr = new Date().toISOString().split('T')[0];
  const maxDobStr = new Date(new Date().setFullYear(currentYear - 14)).toISOString().split('T')[0];
  const minDobStr = '1985-01-01';

  const [aadharFile, setAadharFile] = useState(null);
  const [pucFile, setPucFile] = useState(null);
  const [photoFile, setPhotoFile] = useState(null);
  const [fileErrors, setFileErrors] = useState({ aadhar: '', puc: '', photo: '' });
  const [message, setMessage] = useState({ text: '', type: '' });
  const [loading, setLoading] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [confirmed, setConfirmed] = useState(false);

  // Field change handler with strict type restrictions
  const handleChange = (e) => {
    const { name, value } = e.target;

    // 1. Name restriction: Disallow numbers
    if (['fullName', 'fatherName', 'motherName'].includes(name)) {
      const sanitized = value.replace(/[0-9]/g, '');
      setForm((prev) => ({ ...prev, [name]: sanitized }));
      return;
    }

    // 2. Mobile number restriction: Digits only, max 10
    if (name === 'mobileNumber') {
      const sanitized = value.replace(/[^0-9]/g, '').slice(0, 10);
      setForm((prev) => ({ ...prev, [name]: sanitized }));
      return;
    }

    // 3. Date validation
    if (name === 'dateOfBirth') {
      if (value > maxDobStr) {
        setMessage({ text: 'Student must be at least 14 years old', type: 'error' });
      } else {
        setMessage({ text: '', type: '' });
      }
    }

    setForm((prev) => ({ ...prev, [name]: value }));
  };

  // Upload field handler with strict format & size restrictions
  const handleFileChange = (e, setFile, fieldKey, allowedExts, maxSizeMB, label) => {
    const file = e.target.files[0];
    if (!file) {
      setFile(null);
      setFileErrors((prev) => ({ ...prev, [fieldKey]: '' }));
      return;
    }

    const ext = file.name.split('.').pop().toLowerCase();
    const isValidExt = allowedExts.includes(ext);
    const isValidSize = file.size <= maxSizeMB * 1024 * 1024;

    if (!isValidExt) {
      const errMsg = `${label} must be a file of type: ${allowedExts.join(', ')}`;
      setFileErrors((prev) => ({ ...prev, [fieldKey]: errMsg }));
      e.target.value = null;
      setFile(null);
      return;
    }

    if (!isValidSize) {
      const errMsg = `${label} file size must not exceed ${maxSizeMB} MB.`;
      setFileErrors((prev) => ({ ...prev, [fieldKey]: errMsg }));
      e.target.value = null;
      setFile(null);
      return;
    }

    setFileErrors((prev) => ({ ...prev, [fieldKey]: '' }));
    setFile(file);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setMessage({ text: '', type: '' });

    // Validate name fields
    const nameRegex = /^[a-zA-Z\s.'-]+$/;
    if (!nameRegex.test(form.fullName)) {
      setMessage({ text: 'Full Name cannot contain numbers or special characters.', type: 'error' });
      return;
    }
    if (!nameRegex.test(form.fatherName)) {
      setMessage({ text: "Father's Name cannot contain numbers or special characters.", type: 'error' });
      return;
    }
    if (!nameRegex.test(form.motherName)) {
      setMessage({ text: "Mother's Name cannot contain numbers or special characters.", type: 'error' });
      return;
    }

    // Validate mobile number
    if (form.mobileNumber.length !== 10) {
      setMessage({ text: 'Mobile Number must be exactly 10 digits.', type: 'error' });
      return;
    }

    // Validate dates
    if (form.dateOfBirth > maxDobStr) {
      setMessage({ text: 'Invalid Date of Birth. Student must be at least 14 years old.', type: 'error' });
      return;
    }
    if (form.dateOfJoiningUniversity > todayStr) {
      setMessage({ text: 'Date of joining university cannot be in the future.', type: 'error' });
      return;
    }
    if (form.dateOfJoiningBtech && form.dateOfJoiningBtech > todayStr) {
      setMessage({ text: 'Date of joining B.Tech cannot be in the future.', type: 'error' });
      return;
    }

    // Validate uploads
    if (!aadharFile || !pucFile || !photoFile) {
      setMessage({ text: 'All files (Aadhar Card, PUC Certificate, Passport Photo) are required.', type: 'error' });
      return;
    }

    setIsDialogOpen(true);
  };

  const confirmSubmission = async () => {
    if (!confirmed) {
      setMessage({ text: 'Please check the confirmation box to proceed.', type: 'error' });
      return;
    }

    setLoading(true);
    setMessage({ text: '', type: '' });
    setIsDialogOpen(false);

    const formData = new FormData();
    formData.append('details', JSON.stringify(form));
    formData.append('aadhar', aadharFile);
    formData.append('pucCertificate', pucFile);
    formData.append('photo', photoFile);

    try {
      const res = await axios.post(
        `/api/applications/${id}/apply`,
        formData,
        {
          withCredentials: true,
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        }
      );
      setMessage({ text: res.data.message || 'Application submitted successfully!', type: 'success' });
      setTimeout(() => navigate('/events'), 1500);
    } catch (err) {
      console.error('Submission error:', err);
      setMessage({
        text: err.response?.data?.message || 'Submission failed. Please try again.',
        type: 'error'
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <button
            onClick={() => navigate('/events')}
            className="flex items-center text-[#900] hover:text-[#700] font-semibold transition-colors"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-5 w-5 mr-1"
              viewBox="0 0 20 20"
              fill="currentColor"
            >
              <path
                fillRule="evenodd"
                d="M9.707 16.707a1 1 0 01-1.414 0l-6-6a1 1 0 010-1.414l6-6a1 1 0 011.414 1.414L5.414 9H17a1 1 0 110 2H5.414l4.293 4.293a1 1 0 010 1.414z"
                clipRule="evenodd"
              />
            </svg>
            Back to Events
          </button>
          <h2 className="text-2xl font-bold text-[#900]">Event Application Form</h2>
          <div className="w-5"></div>
        </div>

        <div className="bg-white shadow-xl rounded-xl border border-gray-100 p-6 sm:p-8">
          {/* Header Banner */}
          <div className="mb-6 p-4 bg-red-50 border-l-4 border-[#900] rounded-r-md">
            <h3 className="text-sm font-semibold text-[#900] uppercase tracking-wider">
              RGUKT 6-Year Integrated Sports Event Application
            </h3>
            <p className="text-xs text-gray-600 mt-1">
              Please ensure all student credentials and academic details match your official university record.
            </p>
          </div>

          {message.text && (
            <div
              className={`mb-6 p-4 rounded-lg font-medium text-sm border ${
                message.type === 'success'
                  ? 'bg-green-50 text-green-800 border-green-200'
                  : 'bg-red-50 text-red-800 border-red-200'
              }`}
            >
              {message.text}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-8">
            {/* Section 1: Personal Information */}
            <div>
              <h3 className="text-lg font-bold text-gray-800 border-b pb-2 mb-4">
                1. Personal Details
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Full Name */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">
                    Full Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="fullName"
                    value={form.fullName}
                    onChange={handleChange}
                    placeholder="Enter student full name"
                    required
                    disabled={loading}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#900] focus:border-[#900]"
                  />
                  <p className="text-xs text-gray-500 mt-1">Numbers are not allowed</p>
                </div>

                {/* Father Name */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">
                    Father's Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="fatherName"
                    value={form.fatherName}
                    onChange={handleChange}
                    placeholder="Enter father's name"
                    required
                    disabled={loading}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#900] focus:border-[#900]"
                  />
                  <p className="text-xs text-gray-500 mt-1">Numbers are not allowed</p>
                </div>

                {/* Mother Name */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">
                    Mother's Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="motherName"
                    value={form.motherName}
                    onChange={handleChange}
                    placeholder="Enter mother's name"
                    required
                    disabled={loading}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#900] focus:border-[#900]"
                  />
                  <p className="text-xs text-gray-500 mt-1">Numbers are not allowed</p>
                </div>

                {/* Date of Birth */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">
                    Date of Birth <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="date"
                    name="dateOfBirth"
                    value={form.dateOfBirth}
                    onChange={handleChange}
                    max={maxDobStr}
                    min={minDobStr}
                    required
                    disabled={loading}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#900] focus:border-[#900]"
                  />
                  <p className="text-xs text-gray-500 mt-1">Must be at least 14 years old</p>
                </div>

                {/* Mobile Number */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">
                    Mobile Number <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="tel"
                    name="mobileNumber"
                    value={form.mobileNumber}
                    onChange={handleChange}
                    placeholder="10-digit mobile number"
                    maxLength={10}
                    required
                    disabled={loading}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#900] focus:border-[#900]"
                  />
                  <p className="text-xs text-gray-500 mt-1">10 digits only, letters not allowed</p>
                </div>

                {/* Email */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">
                    Email Address <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={form.email}
                    onChange={handleChange}
                    placeholder="student@rgukt.ac.in"
                    required
                    disabled={loading}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#900] focus:border-[#900]"
                  />
                </div>
              </div>
            </div>

            {/* Section 2: Academic Information (RGUKT Integrated Course) */}
            <div>
              <h3 className="text-lg font-bold text-gray-800 border-b pb-2 mb-4">
                2. Academic Details (RGUKT 6-Year Course)
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* College Name */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">
                    Campus / College Name <span className="text-red-500">*</span>
                  </label>
                  <select
                    name="collegeName"
                    value={form.collegeName}
                    onChange={handleChange}
                    required
                    disabled={loading}
                    className="w-full p-3 border border-gray-300 rounded-lg bg-white focus:ring-2 focus:ring-[#900] focus:border-[#900]"
                  >
                    <option value="">Select RGUKT Campus</option>
                    {collegeOptions.map((college) => (
                      <option key={college} value={college}>{college}</option>
                    ))}
                  </select>
                </div>

                {/* College ID */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">
                    College ID (ID No.) <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="collegeId"
                    value={form.collegeId}
                    onChange={handleChange}
                    placeholder="e.g. N190123"
                    required
                    disabled={loading}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#900] focus:border-[#900]"
                  />
                </div>

                {/* Duration of Course */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">
                    Duration of Course <span className="text-red-500">*</span>
                  </label>
                  <select
                    name="durationOfCourse"
                    value={form.durationOfCourse}
                    onChange={handleChange}
                    required
                    disabled={loading}
                    className="w-full p-3 border border-gray-300 rounded-lg bg-white focus:ring-2 focus:ring-[#900] focus:border-[#900]"
                  >
                    {durationOptions.map((opt) => (
                      <option key={opt} value={opt}>{opt}</option>
                    ))}
                  </select>
                </div>

                {/* Present Studying */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">
                    Present Year & Course <span className="text-red-500">*</span>
                  </label>
                  <select
                    name="presentStudying"
                    value={form.presentStudying}
                    onChange={handleChange}
                    required
                    disabled={loading}
                    className="w-full p-3 border border-gray-300 rounded-lg bg-white focus:ring-2 focus:ring-[#900] focus:border-[#900]"
                  >
                    <option value="">Select Present Studying Year</option>
                    {presentStudyingOptions.map((opt) => (
                      <option key={opt} value={opt}>{opt}</option>
                    ))}
                  </select>
                </div>

                {/* Branch */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">
                    Branch / Department <span className="text-red-500">*</span>
                  </label>
                  <select
                    name="branch"
                    value={form.branch}
                    onChange={handleChange}
                    required
                    disabled={loading}
                    className="w-full p-3 border border-gray-300 rounded-lg bg-white focus:ring-2 focus:ring-[#900] focus:border-[#900]"
                  >
                    <option value="">Select Branch</option>
                    {branchOptions.map((b) => (
                      <option key={b} value={b}>{b}</option>
                    ))}
                  </select>
                </div>

                {/* Year of Passing PUC */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">
                    Year of Passing PUC <span className="text-red-500">*</span>
                  </label>
                  <select
                    name="yearOfPassingPuc"
                    value={form.yearOfPassingPuc}
                    onChange={handleChange}
                    required
                    disabled={loading}
                    className="w-full p-3 border border-gray-300 rounded-lg bg-white focus:ring-2 focus:ring-[#900] focus:border-[#900]"
                  >
                    <option value="">Select PUC Passing Year</option>
                    {pucPassingYears.map((yr) => (
                      <option key={yr} value={yr}>{yr}</option>
                    ))}
                  </select>
                </div>

                {/* Date of Joining University */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">
                    Date of Joining University <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="date"
                    name="dateOfJoiningUniversity"
                    value={form.dateOfJoiningUniversity}
                    onChange={handleChange}
                    max={todayStr}
                    required
                    disabled={loading}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#900] focus:border-[#900]"
                  />
                  <p className="text-xs text-gray-500 mt-1">Cannot be a future date</p>
                </div>

                {/* Date of Joining BTech */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">
                    Date of Joining B.Tech <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="date"
                    name="dateOfJoiningBtech"
                    value={form.dateOfJoiningBtech}
                    onChange={handleChange}
                    max={todayStr}
                    required
                    disabled={loading}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#900] focus:border-[#900]"
                  />
                  <p className="text-xs text-gray-500 mt-1">Cannot be a future date (use university joining date if in PUC)</p>
                </div>

                {/* Number of Previous Participations */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">
                    Number of Previous Participations <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    name="numOfPrevParticipations"
                    value={form.numOfPrevParticipations}
                    onChange={handleChange}
                    min={0}
                    max={50}
                    required
                    disabled={loading}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#900] focus:border-[#900]"
                  />
                </div>
              </div>
            </div>

            {/* Section 3: Document Uploads */}
            <div>
              <h3 className="text-lg font-bold text-gray-800 border-b pb-2 mb-4">
                3. Document Uploads (Strict Requirements)
              </h3>
              <div className="space-y-4">
                {/* Aadhar Upload */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">
                    Aadhar Card File <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="file"
                    onChange={(e) => handleFileChange(e, setAadharFile, 'aadhar', ['pdf', 'jpg', 'jpeg', 'png'], 5, 'Aadhar Card')}
                    required
                    disabled={loading}
                    accept=".pdf,.jpg,.jpeg,.png"
                    className="block w-full text-sm text-gray-600 file:mr-4 file:py-2.5 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-red-50 file:text-[#900] hover:file:bg-red-100 cursor-pointer"
                  />
                  <p className="text-xs text-gray-500 mt-1">Allowed formats: PDF, JPG, PNG (Max size: 5 MB)</p>
                  {fileErrors.aadhar && <p className="text-xs text-red-600 mt-1">{fileErrors.aadhar}</p>}
                </div>

                {/* PUC Certificate Upload */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">
                    PUC Certificate / Marksheet File <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="file"
                    onChange={(e) => handleFileChange(e, setPucFile, 'puc', ['pdf', 'jpg', 'jpeg', 'png'], 5, 'PUC Certificate')}
                    required
                    disabled={loading}
                    accept=".pdf,.jpg,.jpeg,.png"
                    className="block w-full text-sm text-gray-600 file:mr-4 file:py-2.5 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-red-50 file:text-[#900] hover:file:bg-red-100 cursor-pointer"
                  />
                  <p className="text-xs text-gray-500 mt-1">Allowed formats: PDF, JPG, PNG (Max size: 5 MB)</p>
                  {fileErrors.puc && <p className="text-xs text-red-600 mt-1">{fileErrors.puc}</p>}
                </div>

                {/* Passport Photo Upload */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">
                    Passport Photo File <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="file"
                    onChange={(e) => handleFileChange(e, setPhotoFile, 'photo', ['jpg', 'jpeg', 'png'], 2, 'Passport Photo')}
                    required
                    disabled={loading}
                    accept=".jpg,.jpeg,.png"
                    className="block w-full text-sm text-gray-600 file:mr-4 file:py-2.5 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-red-50 file:text-[#900] hover:file:bg-red-100 cursor-pointer"
                  />
                  <p className="text-xs text-gray-500 mt-1">Allowed formats: Image only (JPG, PNG) (Max size: 2 MB)</p>
                  {fileErrors.photo && <p className="text-xs text-red-600 mt-1">{fileErrors.photo}</p>}
                </div>
              </div>
            </div>

            {/* Submit Button */}
            <div className="pt-4">
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-[#900] text-white py-3 px-6 rounded-lg text-base font-semibold hover:bg-[#700] transition-colors shadow-md disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {loading ? 'Processing Application...' : 'Review & Submit Application'}
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Confirmation Dialog */}
      {isDialogOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
            <div className="fixed inset-0 transition-opacity" aria-hidden="true">
              <div className="absolute inset-0 bg-gray-500 opacity-75"></div>
            </div>
            <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>
            <div className="inline-block align-bottom bg-white rounded-xl text-left overflow-hidden shadow-2xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full border border-gray-200">
              <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
                <h3 className="text-lg leading-6 font-bold text-[#900] mb-4">
                  Confirm Application Submission
                </h3>
                <div className="mt-2">
                  <p className="text-sm text-gray-600">
                    Once submitted, your application details and uploaded documents cannot be modified. Please review all fields carefully.
                  </p>
                </div>
                <div className="mt-4 flex items-center">
                  <input
                    id="confirmation-checkbox"
                    name="confirmation-checkbox"
                    type="checkbox"
                    checked={confirmed}
                    onChange={(e) => setConfirmed(e.target.checked)}
                    className="h-4 w-4 text-[#900] focus:ring-[#900] border-gray-300 rounded cursor-pointer"
                  />
                  <label htmlFor="confirmation-checkbox" className="ml-2 block text-sm font-medium text-gray-700 cursor-pointer">
                    I confirm that all provided details are accurate and complete.
                  </label>
                </div>
              </div>
              <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
                <button
                  type="button"
                  onClick={confirmSubmission}
                  disabled={!confirmed}
                  className={`w-full inline-flex justify-center rounded-lg border border-transparent shadow-sm px-4 py-2 text-base font-medium text-white sm:ml-3 sm:w-auto sm:text-sm ${
                    confirmed ? 'bg-[#900] hover:bg-[#700]' : 'bg-red-300 cursor-not-allowed'
                  }`}
                >
                  Submit Application
                </button>
                <button
                  type="button"
                  onClick={() => setIsDialogOpen(false)}
                  className="mt-3 w-full inline-flex justify-center rounded-lg border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Loading Overlay */}
      {loading && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-xl shadow-xl max-w-sm w-full text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#900] mx-auto mb-4"></div>
            <p className="text-base font-semibold text-gray-800">Submitting application...</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default ApplyEvent;