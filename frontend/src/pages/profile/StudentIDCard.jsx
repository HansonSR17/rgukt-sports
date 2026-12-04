
import React from "react"; 

export default function StudentId() {
  const fullName = localStorage.getItem("fullName") || "N/A";
  const email = localStorage.getItem("email") || "N/A";
  const idNumber = localStorage.getItem("idNumber") || "FAIMFAP1920";
  const sport = localStorage.getItem("sport") || "Fencer";
  const dob = localStorage.getItem("dob") || "10-04-2005";
  const gender = localStorage.getItem("gender") || "Male";
  const stateHA = localStorage.getItem("stateHA") || "Andhra Pradesh";
  const stateRA = localStorage.getItem("stateRA") || "Andhra Pradesh";
  const image = localStorage.getItem("image") || "https://via.placeholder.com/150";
 

  return (
    
    <div className="flex items-center justify-center min-h-screen bg-gray-200">
      <div className="w-72 bg-white rounded-xl shadow-xl p-4 relative">
        {/* Top Section - Logo */}
        <div className="flex flex-col items-center">
          <img src="/logo.png" alt="Fencing India" className="h-12 mb-2" />
          <div className="h-1 w-full bg-gray-300 rounded-full"></div>
        </div>

        {/* Profile Picture */}
        <div className="flex justify-center mt-2">
          <img
            src={image}
            alt="Student"
            className="w-24 h-24 rounded-full border-4 border-white shadow-md"
          />
        </div>

        {/* Student Details */}
        <div className="text-center mt-2">
          <h2 className="text-lg font-bold text-gray-900">{fullName}</h2>
          <p className="text-sm font-semibold text-gray-700 uppercase">{sport}</p>
        </div>

        {/* ID Section */}
        <div className="bg-blue-900 text-white text-center py-2 mt-2 rounded-md">
          <p className="text-xs">FAI ID:</p>
          <p className="font-bold text-lg">{idNumber}</p>
        </div>

        {/* Extra Details */}
        <div className="mt-2 text-sm text-gray-800 px-2">
          <p><strong>D.O.B:</strong> {dob}</p>
          <p><strong>Gender:</strong> {gender}</p>
        </div>

        {/* State Information */}
        <div className="mt-2 text-sm px-2">
          <p><span className="text-orange-600 font-bold">HA</span> - {stateHA}</p>
          <p><span className="text-blue-600 font-bold">RA</span> - {stateRA}</p>
        </div>

        {/* Bottom Curve */}
        <div className="mt-4 bg-blue-900 h-4 rounded-b-xl"></div>
      </div>
    </div>
  );
}



