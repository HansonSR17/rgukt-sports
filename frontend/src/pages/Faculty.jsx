import React, { useEffect, useState } from "react";
import axios from "axios";
import { useSelector } from "react-redux";
import { Pencil, Plus, Trash } from "lucide-react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";

export function Faculty() {
  const [faculty, setFaculty] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [loadingImages, setLoadingImages] = useState({});
  const [showDialog, setShowDialog] = useState(false);
  const [formData, setFormData] = useState({
    fullName: "",
    specialization: "",
    college: "",
    profilePhoto: null,
  });
  const [previewImage, setPreviewImage] = useState(null);

  // Loading states
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { user } = useSelector((state) => state.auth);
  const isAdmin = user?.role === "admin" || user?.role === "admin1";
  const navigate = useNavigate();

  const fetchFaculty = async () => {
    setIsLoading(true);
    try {
      const res = await axios.get(`/api/admins/get`);
      if (res.data.success) {
        setFaculty(res.data.admins);
        const teacher_response = await axios.get(`/api/admins/get-teachers`);
        if (teacher_response.data.success) {
          setTeachers(teacher_response.data.teachers);
        }
      } else {
        console.error("Failed to fetch faculty");
      }
    } catch (error) {
      console.error("Error fetching faculty:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchFaculty();
  }, []);

  const defaultImage = "https://cdn-icons-png.flaticon.com/512/149/149071.png";

  const handleImageLoad = (index) => {
    setLoadingImages((prev) => ({ ...prev, [index]: false }));
  };

  const admin1s = faculty.filter((f) => f.role === "admin1");
  const admins = faculty.filter((f) => f.role === "admin");

  const handleAddFacultySubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    const data = new FormData();
    data.append("fullName", formData.fullName);
    data.append("specialization", formData.specialization);
    data.append("college", formData.college || user?.college || "");
    data.append("file", formData.profilePhoto);

    try {
      const res = await axios.post(`/api/admins/add-faculty`, data, {
        withCredentials: true,
        headers: { "Content-Type": "multipart/form-data" },
      });
      if (res.data.success) {
        toast.success("Faculty added successfully.");
        setShowDialog(false);
        setFormData({ fullName: "", specialization: "", college: "", profilePhoto: null });
        setPreviewImage(null);
        fetchFaculty();
      }
    } catch (err) {
      console.error(err);
      toast.error("Failed to add faculty.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDialogClose = () => {
    setShowDialog(false);
    setPreviewImage(null);
    setFormData({ fullName: "", specialization: "", profilePhoto: null });
  };

  const deleteTeacher = async (id) => {
    const confirmDelete = window.confirm("Are you sure you want to delete this teacher?");
    if (confirmDelete) {
      setIsLoading(true);
      try {
        const res = await axios.delete(`/api/admins/delete/${id}`, {
          withCredentials: true,
        });
        if (res.data.success) {
          toast.success("Teacher deleted successfully.");
          fetchFaculty();
        } else {
          toast.error("Failed to delete teacher.");
        }
      } catch (error) {
        console.error("Error deleting teacher:", error);
        toast.error("An error occurred while deleting the teacher.");
      } finally {
        setIsLoading(false);
      }
    }
  };

  const renderMemberCard = (member, index, roleGroup) => {
    const key = `${roleGroup}-${index}`;
    const imageUrl = member.profilePhoto?.trim() ? member.profilePhoto : defaultImage;
    const isLoadingImg = loadingImages[key] ?? true;
    const isCurrentUser = user && user._id === member._id;

    return (
      <div
        key={key}
        className="bg-white rounded-lg shadow-md overflow-hidden relative group transition hover:shadow-lg"
      >
        {isCurrentUser && (
          <div className="absolute top-2 right-2 z-10">
            <button
              title="Edit"
              className="p-1 rounded-full bg-white border border-gray-300 hover:bg-[#fcdcdc] transition-all shadow-sm cursor-pointer"
              onClick={() => navigate(`/faculty/update/${member._id}`, { state: { member } })}
            >
              <Pencil className="w-4 h-4 text-[#900]" />
            </button>
          </div>
        )}

        {/* Show delete button only for admin1 on teachers */}
        {user?.role === "admin1" && member.role === "teacher" && (
          <div className="absolute top-2 right-12 z-10">
            <button
              title="Delete"
              className="p-1 rounded-full bg-white border border-gray-300 hover:bg-[#fcdcdc] transition-all shadow-sm cursor-pointer"
              onClick={() => deleteTeacher(member._id)}
            >
              <Trash className="w-4 h-4 text-red-600" />
            </button>
          </div>
        )}

        <div className="relative w-full h-48">
          {isLoadingImg && <div className="absolute inset-0 bg-gray-200 animate-pulse" />}
          <img
            loading="lazy"
            src={imageUrl}
            alt={member.fullName}
            className={`w-full h-48 object-cover transition-opacity duration-500 ${isLoadingImg ? "opacity-0" : "opacity-100"
              }`}
            onLoad={() => handleImageLoad(key)}
            onError={(e) => {
              e.target.onerror = null;
              e.target.src = defaultImage;
            }}
          />
        </div>

        <div className="p-6">
          <h3 className="text-xl font-semibold mb-1">{member?.fullName}</h3>

          {/* ✅ Display College text cleanly only if not empty */}
          {member?.college?.trim() && (
            <p className="text-sm text-gray-500 mb-1">{member.college}</p>
          )}

          {/* Specialization / Role */}
          {(member.role === "admin" || member.role === "teacher") && (
            <p className="text-[#900] font-medium mb-1">{member?.specialization || "—"}</p>
          )}
          {member.role === "admin1" && (
            <p className="text-[#900] font-medium mb-1">Head of Sports Department</p>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 py-12">
        <h1 className="text-4xl font-bold text-center text-[#900] mb-12">Our Faculty</h1>

        {/* Loader during faculty fetch */}
        {isLoading ? (
          <div className="flex justify-center py-20">
            <span className="animate-spin rounded-full h-12 w-12 border-t-4 border-[#900] border-solid"></span>
          </div>
        ) : (
          <>
            {/* Sports Board Secretary */}
            {admins.length > 0 && (
              <div className="mb-12">
                <h2 className="text-2xl font-bold text-[#900] mb-4 border-b pb-2">🏆 Sports Board Secretary (Head Admin)</h2>
                <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8 mb-8">
                  {admins.map((member, i) => renderMemberCard(member, i, "admin"))}
                </div>
                <hr className="border-t-2 border-[#ddd] my-8" />
              </div>
            )}

            {/* Campus HODs */}
            {admin1s.length > 0 && (
              <div className="mb-12">
                <h2 className="text-2xl font-bold text-[#001f3f] mb-4 border-b pb-2">🏛️ Campus Heads of Department (HODs)</h2>
                <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8 mb-8">
                  {admin1s.map((member, i) => renderMemberCard(member, i, "admin1"))}
                </div>
                <hr className="border-t-2 border-[#ddd] my-8" />
              </div>
            )}

            {/* Physical Education Teachers & Faculty */}
            <div className="mb-12 relative">
              <div className="flex items-center justify-between mb-4 border-b pb-2">
                <h2 className="text-2xl font-bold text-gray-800">🏃 Physical Education Directors & Faculty</h2>
                {isAdmin && (
                  <button
                    className="flex items-center gap-1 text-white bg-[#900] hover:bg-[#b30000] px-3 py-1.5 rounded-md text-sm shadow transition font-medium"
                    onClick={() => setShowDialog(true)}
                    title="Add Faculty Member"
                  >
                    <Plus className="w-4 h-4" />
                    Add Faculty
                  </button>
                )}
              </div>
              {teachers.length > 0 ? (
                <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8 mb-8">
                  {teachers.map((member, i) => renderMemberCard(member, i, "teacher"))}
                </div>
              ) : (
                <p className="text-gray-500 italic py-4">No campus faculty added yet. HODs can click 'Add Faculty' above.</p>
              )}
              <hr className="border-t border-[#ccc] my-8" />
            </div>
          </>
        )}

        {/* Achievements */}
        <div className="mt-16 bg-white rounded-lg shadow-md p-8">
          <h2 className="text-2xl font-bold text-[#900] mb-6">Faculty Achievements</h2>
          <ul className="space-y-4">
            <li className="flex items-start space-x-4">
              <span className="w-2 h-2 bg-[#900] rounded-full mt-2"></span>
              <p className="flex-1">
                Multiple national and international certifications in sports coaching and training
              </p>
            </li>
            <li className="flex items-start space-x-4">
              <span className="w-2 h-2 bg-[#900] rounded-full mt-2"></span>
              <p className="flex-1">Published research papers in renowned sports journals</p>
            </li>
            <li className="flex items-start space-x-4">
              <span className="w-2 h-2 bg-[#900] rounded-full mt-2"></span>
              <p className="flex-1">Experience in training national-level athletes</p>
            </li>
          </ul>
        </div>

        {/* Add Faculty Dialog */}
        {showDialog && (
          <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center">
            <div className="bg-white rounded-lg shadow-lg w-full max-w-lg p-6 relative">
              <h3 className="text-2xl font-bold text-[#900] mb-4">Adding Extra Faculty</h3>
              <form onSubmit={handleAddFacultySubmit} className="space-y-4">
                <div>
                  <label className="block font-semibold mb-1">Full Name</label>
                  <input
                    type="text"
                    required
                    value={formData.fullName}
                    onChange={e => setFormData({ ...formData, fullName: e.target.value })}
                    className="w-full border border-gray-300 rounded-md p-2"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">Specialization</label>
                  <input
                    type="text"
                    required
                    value={formData.specialization}
                    onChange={e => setFormData({ ...formData, specialization: e.target.value })}
                    className="w-full border border-gray-300 rounded-md p-2"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">Campus</label>
                  <select
                    value={formData.college}
                    onChange={e => setFormData({ ...formData, college: e.target.value })}
                    className="w-full border border-gray-300 rounded-md p-2"
                  >
                    <option value="">Select Campus (Default: Current Admin Campus)</option>
                    <option value="RGUKT Nuzvid">RGUKT Nuzvid</option>
                    <option value="RGUKT RK Valley">RGUKT RK Valley</option>
                    <option value="RGUKT Srikakulam">RGUKT Srikakulam</option>
                    <option value="RGUKT Ongole">RGUKT Ongole</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold mb-1">Profile Picture</label>
                  <div className="flex items-center gap-4">
                    <input
                      type="file"
                      accept="image/*"
                      required
                      onChange={e => {
                        setFormData({ ...formData, profilePhoto: e.target.files[0] });
                        if (e.target.files[0]) {
                          const imgUrl = URL.createObjectURL(e.target.files[0]);
                          setPreviewImage(imgUrl);
                        } else {
                          setPreviewImage(null);
                        }
                      }}
                      className="w-full border border-gray-300 rounded-md p-2"
                    />
                    {previewImage && (
                      <img
                        src={previewImage}
                        alt="Selected file preview"
                        className="w-16 h-16 object-cover rounded-md border border-gray-300"
                      />
                    )}
                  </div>
                </div>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full bg-[#900] hover:bg-[#b30000] text-white py-2 rounded-md shadow transition flex items-center justify-center"
                >
                  {isSubmitting ? (
                    <span className="animate-spin rounded-full h-5 w-5 border-t-2 border-white border-solid"></span>
                  ) : (
                    "Submit"
                  )}
                </button>
                <p className="text-xs text-gray-600 text-center mt-2 italic">
                  *Note: This is only for showing the information but not creating a user/admin.
                </p>
              </form>
              <button
                className="absolute top-2 right-2 text-gray-500 hover:text-[#900] text-xl font-bold"
                onClick={handleDialogClose}
              >
                ×
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
