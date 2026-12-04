import React from "react";
import { useLocation, useNavigate } from "react-router-dom";

const ApplicationDetails = () => {
  const { state } = useLocation();
  const navigate = useNavigate();
  const { details, eventId, aadharFile, pucCertificateFile, photo } = state || {};

  const goBack = () => {
    navigate(`/${eventId}/applications`);
  };

  return (
    <div className="max-w-5xl mx-auto p-4 md:p-8 font-[Georgia,serif] bg-gray-100 min-h-screen">
      {/* Back Button */}
      <button
        onClick={goBack}
        className="mb-6 bg-gray-800 text-white px-4 py-2 rounded hover:bg-black transition"
      >
        ← Back to Applications
      </button>

      <div className="bg-white border border-gray-300 rounded-lg shadow-md p-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center gap-6 border-b pb-6 mb-6">
          <img
            src={photo?.url}
            alt="Applicant"
            className="w-32 h-32 rounded border border-gray-400 object-cover"
          />
          <div>
            <h1 className="text-2xl font-serif font-semibold text-gray-800">{details?.fullName}</h1>
            <p className="text-gray-700">Email: {details?.email}</p>
            <p className="text-gray-700">Mobile: {details?.mobileNumber}</p>
          </div>
        </div>

        {/* Section: Personal Information */}
        <section className="mb-6">
          <h2 className="text-xl font-serif font-semibold text-gray-800 mb-4 border-b pb-2">
            Personal Information
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-gray-800">
            <p><strong>Father's Name:</strong> {details?.fatherName}</p>
            <p><strong>Mother's Name:</strong> {details?.motherName}</p>
            <p><strong>Date of Birth:</strong> {new Date(details?.dateOfBirth).toLocaleDateString()}</p>
            {/* Note: Admin view had Prev Participations, ApplicationDetails form didn't seem to have it in state? 
                 Let's check ApplicationDetails original state: it had fullName, email, mobile, father, mother, dob, college info.
                 Admin had 'numOfPrevParticipations'.
                 If it's not in 'details', it won't show. That's fine.
              */}
            <p><strong>Previous Participations:</strong> {details?.numOfPrevParticipations || "N/A"}</p>
          </div>
        </section>

        {/* Section: Academic Information */}
        <section className="mb-6">
          <h2 className="text-xl font-serif font-semibold text-gray-800 mb-4 border-b pb-2">
            Academic Information
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-gray-800">
            <p><strong>College Name:</strong> {details?.collegeName}</p>
            <p><strong>College ID:</strong> {details?.collegeId}</p>
            <p><strong>Branch:</strong> {details?.branch}</p>
            <p><strong>Currently Studying:</strong> {details?.presentStudying}</p>
            <p><strong>Year of Passing PUC:</strong> {details?.yearOfPassingPuc}</p>
            <p><strong>Duration of Course:</strong> {details?.durationOfCourse}</p>
            <p><strong>Date of Joining University:</strong> {details?.dateOfJoiningUniversity ? new Date(details?.dateOfJoiningUniversity).toLocaleDateString() : ""}</p>
            <p><strong>Date of Joining B.Tech:</strong> {details?.dateOfJoiningBtech ? new Date(details?.dateOfJoiningBtech).toLocaleDateString() : ""}</p>
          </div>
        </section>

        {/* Section: Documents */}
        <section>
          <h2 className="text-xl font-serif font-semibold text-gray-800 mb-4 border-b pb-2">
            Uploaded Documents
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-gray-800">
            <div className="border p-4 rounded-md bg-gray-50">
              <h3 className="font-medium mb-2">Aadhar Card</h3>
              {aadharFile?.url ? (
                <a
                  href={aadharFile.url}
                  target="_blank"
                  className="text-[#900] font-semibold underline hover:text-[#700]"
                  rel="noreferrer"
                >
                  View Aadhar Card
                </a>
              ) : (
                <p className="text-red-600">Not Uploaded</p>
              )}
            </div>
            <div className="border p-4 rounded-md bg-gray-50">
              <h3 className="font-medium mb-2">PUC Certificate</h3>
              {pucCertificateFile?.url ? (
                <a
                  href={pucCertificateFile.url}
                  target="_blank"
                  className="text-[#900] font-semibold underline hover:text-[#700]"
                  rel="noreferrer"
                >
                  View PUC Certificate
                </a>
              ) : (
                <p className="text-red-600">Not Uploaded</p>
              )}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default ApplicationDetails;