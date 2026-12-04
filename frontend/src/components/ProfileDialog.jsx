import React, { useState } from "react";
import {
  Edit3,
  LogOut,
  User,
  X,
  Flame,
  Mail,
  BadgeInfo,
  Phone,
  ImagePlus,
  Loader2,
} from "lucide-react";
import { useDispatch } from "react-redux";
import { setUser } from "../redux/authSlice";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const sportsList = [
  "fencing", "volleyball", "basketball", "softball", "yoga",
  "archery", "badminton", "football", "cricket", "kabaddi",
];

export const ProfileDialog = ({ user, onClose, onLogout }) => {
  const [editMode, setEditMode] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    fullName: user.fullName,
    phone: user.phone,
    sport: user.sport,
    profilePhoto: null,
  });

  const [previewImage, setPreviewImage] = useState(user.profilePhoto);

  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleLogout = () => {
    onLogout();
    onClose();
  };

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    if (name === "profilePhoto" && files[0]) {
      setFormData({ ...formData, profilePhoto: files[0] });
      setPreviewImage(URL.createObjectURL(files[0])); // preview immediately
    } else {
      setFormData({ ...formData, [name]: value });
    }
  };

  const handleSave = async () => {
    setLoading(true);
    try {
      const data = new FormData();
      Object.entries(formData).forEach(([key, value]) => {
        if (key === "profilePhoto" && value) {
          data.append("file", value);
        } else if (value) {
          data.append(key, value);
        }
      });

      const res = await axios.put(
        `/api/students/update-profile`,
        data,
        {
          headers: { "Content-Type": "multipart/form-data" },
          withCredentials: true,
        }
      );

      if (res.data.success) {
        toast.success(res.data.message, {
          position: "bottom-center",
          autoClose: 2000,
        });
        dispatch(setUser(res.data.student));
        setPreviewImage(res.data.student.profilePhoto); // update preview
        setEditMode(false);
        setLoading(false);
        navigate("/");
      }
    } catch (err) {
      toast.error("Update failed. Please try again.", {
        position: "bottom-center",
      });
      console.log(err);
      setLoading(false);
    }
  };

  const handleCancel = () => {
    setEditMode(false);
    setFormData({
      fullName: user.fullName,
      phone: user.phone,
      sport: user.sport,
      profilePhoto: null,
    });
    setPreviewImage(user.profilePhoto);
  };

  // ✅ Check if the user is admin
  const isAdmin = user?.role === "admin" || user?.role === "admin1";

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-sm px-4"
      onClick={onClose}
    >
      <ToastContainer />
      <div
        className="relative bg-white text-gray-800 w-full max-w-md sm:rounded-2xl rounded-lg p-6 sm:p-8 shadow-xl overflow-hidden animate-fadeScale"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Background Effects */}
        <div className="absolute inset-0 -z-10 pointer-events-none">
          <div className="absolute top-0 left-1/2 w-48 h-48 bg-orange-400 rounded-full blur-2xl opacity-20 animate-fireMove" />
          <div className="absolute bottom-0 right-1/2 w-40 h-40 bg-red-400 rounded-full blur-2xl opacity-10 animate-fireMoveRev" />
        </div>

        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-red-600"
        >
          <X className="w-6 h-6" />
        </button>

        {/* Profile Header */}
        <div className="flex flex-col items-center mb-6 gap-2">
          <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-full border-4 border-red-500 overflow-hidden shadow-md">
            {previewImage ? (
              <img
                src={previewImage}
                alt="Profile"
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-gray-100 text-red-500 text-4xl font-bold">
                {user?.fullName?.charAt(0) || <User className="w-10 h-10" />}
              </div>
            )}
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-red-600">
            {user?.fullName}
          </h2>
          <p className="text-sm text-gray-500">{user?.role || "User"}</p>
        </div>

        {/* Conditional Section (View vs Edit) */}
        {!editMode ? (
          <div className="space-y-4 text-sm">
            {/* Admin: College & Specialization */}
            {isAdmin ? (
              <>
                <InfoCard
                  icon={<BadgeInfo className="text-red-500" />}
                  label="College"
                  value={user?.college}
                />
                <InfoCard
                  icon={<Flame className="text-orange-500" />}
                  label="Specialization"
                  value={user?.specialization}
                  capitalize
                />
              </>
            ) : (
              <>
                <InfoCard
                  icon={<BadgeInfo className="text-red-500" />}
                  label="College ID"
                  value={user?.collegeId}
                />
                <InfoCard
                  icon={<Flame className="text-orange-500" />}
                  label="Sport"
                  value={user?.sport}
                  capitalize
                />
              </>
            )}

            {/* Always show Email */}
            <InfoCard
              icon={<Mail className="text-blue-500" />}
              label="Email"
              value={user?.email}
            />

            {/* ✅ Show phone ONLY if not admin */}
            {!isAdmin && (
              <InfoCard
                icon={<Phone className="text-green-500" />}
                label="Phone"
                value={user?.phone}
              />
            )}
          </div>
        ) : (
          <form className="space-y-4 text-sm">
            {/* Edit mode only available for Students */}
            <InputField
              name="fullName"
              value={formData.fullName}
              onChange={handleChange}
              placeholder="Full Name"
            />
            <InputField
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              placeholder="Phone"
            />
            <div className="flex items-center bg-yellow-50 border border-yellow-200 rounded-lg px-3 py-2 gap-2">
              <Flame className="text-orange-500" />
              <select
                name="sport"
                value={formData.sport}
                onChange={handleChange}
                className="w-full bg-transparent outline-none capitalize"
              >
                {sportsList.map((sport) => (
                  <option key={sport} value={sport}>
                    {sport}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex items-center bg-blue-50 border border-blue-200 rounded-lg px-3 py-2 gap-2">
              <ImagePlus className="text-blue-500" />
              <input
                type="file"
                name="profilePhoto"
                onChange={handleChange}
                className="w-full bg-transparent outline-none"
              />
            </div>
          </form>
        )}

        {/* Action Buttons */}
        <div className="mt-8 flex justify-center gap-4 flex-wrap">
          {!editMode ? (
            <>
              {/* Admin cannot edit */}
              {!isAdmin && (
                <button
                  onClick={() => setEditMode(true)}
                  className="px-6 py-2 rounded-full bg-gradient-to-r from-red-500 to-orange-500 hover:opacity-90 text-white shadow-md transition font-medium flex items-center gap-2"
                >
                  <Edit3 className="w-4 h-4" /> Edit
                </button>
              )}
              <button
                onClick={handleLogout}
                className="px-6 py-2 rounded-full bg-gray-200 hover:bg-red-100 text-red-600 transition font-medium flex items-center gap-2"
              >
                <LogOut className="w-4 h-4" /> Logout
              </button>
            </>
          ) : (
            <>
              {/* Save & Cancel only for Students */}
              <button
                onClick={handleSave}
                disabled={loading}
                className={`px-6 py-2 rounded-full bg-gradient-to-r from-red-500 to-orange-500 text-white shadow-md transition font-medium flex items-center gap-2 ${loading ? "cursor-wait opacity-80" : "hover:opacity-90"
                  }`}
              >
                {loading ? <Loader2 className="animate-spin w-4 h-4" /> : null}
                Save Changes
              </button>
              <button
                onClick={handleCancel}
                className="px-6 py-2 rounded-full bg-gray-200 hover:bg-gray-300 text-gray-800 transition font-medium"
              >
                Cancel
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

// Reusable Info Card Component
const InfoCard = ({ icon, label, value, capitalize = false }) => (
  <div className="bg-gray-50/50 rounded-lg px-4 py-3 flex items-start gap-3 border border-gray-200">
    <div className="mt-1">{icon}</div>
    <div>
      <p className="text-xs text-gray-500">{label}</p>
      <p className={`font-medium text-gray-800 ${capitalize ? "capitalize" : ""}`}>
        {value}
      </p>
    </div>
  </div>
);

// Reusable Input Field for Edit Mode
const InputField = ({ name, value, onChange, placeholder }) => {
  const iconMap = {
    fullName: <User className="text-red-500" />,
    phone: <Phone className="text-green-500" />,
  };
  return (
    <div className="flex items-center bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 gap-2">
      {iconMap[name]}
      <input
        type="text"
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className="w-full bg-transparent outline-none"
      />
    </div>
  );
};
