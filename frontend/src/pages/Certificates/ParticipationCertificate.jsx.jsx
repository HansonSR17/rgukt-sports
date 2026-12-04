import React, { forwardRef } from 'react';

const ParticipationCertificate = forwardRef(({ certificateData }, ref) => {
  const {
    fullName,
    fatherName,
    collegeName,
    presentStudying: studyYear,
    branch,
    // eventDate = '13th December 2023',
  } = certificateData.details || {};
  const sport = certificateData?.eventId?.sport ?? "Unknown Sport";
  

  const eventDate = certificateData?.createdAt
    ? new Date(certificateData.createdAt).toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      })
    : 'Date not available';

  // Sample signature image path (placed in /public)
  const sampleSignature = '/signature.png';

  return (
    <div
      ref={ref}
      className="w-[11.7in] h-[8.3in] bg-gradient-to-br from-red-100 via-white to-blue-100 border-8 border-red-900 font-serif p-10 mx-auto shadow-2xl relative"
    >
      {/* Header */}
      <div className="flex justify-between items-start mb-5">
        {/* Left Logo */}
        <div className="w-20 h-20 flex items-center justify-center">
          <div className="w-16 h-16 border-2 border-black rounded-full flex items-center justify-center bg-white overflow-hidden">
            <img
              src="https://www.rgukt.in/images/Logonew.png"
              alt="RGUKT Logo"
              className="w-14 h-14 object-contain"
            />
          </div>
        </div>

        {/* Center Heading */}
        <div className="flex-1 text-center px-5">
          <h1
            className="text-2xl font-bold text-red-900 uppercase mb-1 tracking-wide"
            style={{ fontFamily: 'Times New Roman, serif' }}
          >
            Rajiv Gandhi University of Knowledge Technologies 
          </h1>
          <p className="text-base text-gray-700 leading-tight font-serif">
            Central Zone {sport} (Men & Women) Inter Collegiate Tournament - cum - University Team Selection Trials 2023-24
          </p>
        </div>

        {/* Right Logo Placeholder */}
        <div className="w-20 h-20 flex items-center justify-center">
          <div className="w-16 h-16 border-2 border-black rounded-full flex items-center justify-center bg-white text-xs text-center">
            COLLEGE LOGO
          </div>
        </div>
      </div>

      {/* Organized by */}
      <div className="text-center mb-6">
        <p className="text-sm mb-1 text-gray-700 font-serif">Organized by</p>
        <h2 className="text-lg font-bold text-black mb-1 tracking-wide font-serif">
          VELAGAPUDI RAMAKRISHNA SIDDHARTHA ENGINEERING COLLEGE
        </h2>
        <p className="text-sm mb-1 text-gray-700 font-serif">(AUTONOMOUS)</p>
        <p className="text-xs text-gray-600 font-serif">
          Kanuru, Vijayawada, AP-520007
        </p>
      </div>

      {/* Title Section */}
      <div className="flex justify-center items-center my-8 gap-5">
        <div className="w-15 h-15 bg-black rounded-full flex items-center justify-center">
          <span className="text-3xl text-white">⚔️</span>
        </div>
        <div className="bg-black text-yellow-400 px-10 py-4 relative rounded font-serif">
          <h2 className="text-lg font-bold tracking-wider text-center">
            CERTIFICATE OF PARTICIPATION
          </h2>
        </div>
        <div className="w-15 h-15 bg-black rounded-full flex items-center justify-center">
          <span className="text-3xl text-white">🤺</span>
        </div>
      </div>

      {/* Certificate Paragraph */}
      <div className="my-20 leading-8 px-10 font-serif text-justify">
        <p className="text-base text-gray-800">
          This is to certify that Mr./Ms. <span className="font-bold underline decoration-dotted">{fullName}</span>,
          Son/Daughter of <span className="font-bold underline decoration-dotted">{fatherName}</span>,
          a student of <span className="font-bold underline decoration-dotted">{collegeName}</span> studying in Class
          <span className="font-bold underline decoration-dotted"> {studyYear} </span>
          Branch <span className="font-bold underline decoration-dotted">{branch}</span>,
          has represented the College {sport} (Men & Women) in the JNTUK Central Zone Inter Collegiate Tournament cum
          University Team selection trials held at Velagapudi Ramakrishna Siddhartha Engineering College (Autonomous),
          Vijayawada on <span className="font-bold underline decoration-dotted">{eventDate}</span>.
        </p>
      </div>

      {/* Signature Section */}
      <div className="flex justify-between mt-6 px-10">
        {/* Organizing Secretary */}
        <div className="text-center w-44">
          <img
            src={sampleSignature}
            alt="Organizing Secretary Signature"
            className="h-16 object-contain mx-auto mb-1"
          />
          <div className="h-0.5 bg-gray-800 mb-1"></div>
          <p className="text-xs font-bold text-black font-serif mt-2">Der Jer</p>
          <p className="text-xs text-gray-600 font-serif">Organizing Secretary</p>
        </div>

        {/* Principal */}
        <div className="text-center w-44">
          <img
            src={sampleSignature}
            alt="Principal Signature"
            className="h-16 object-contain mx-auto mb-1"
          />
          <div className="h-0.5 bg-gray-800 mb-1"></div>
          <p className="text-xs font-bold text-black font-serif mt-2">Dr. A.V. Ratna Prasad</p>
          <p className="text-xs text-gray-600 font-serif">Principal, VRSEC</p>
        </div>

        {/* Secretary */}
        <div className="text-center w-44">
          <img
            src={sampleSignature}
            alt="Secretary Signature"
            className="h-16 object-contain mx-auto mb-1"
          />
          <div className="h-0.5 bg-gray-800 mb-1"></div>
          <p className="text-xs font-bold text-black font-serif mt-2">Secretary</p>
          <p className="text-xs text-gray-600 font-serif">Inter - Collegiate Tournaments</p>
        </div>
      </div>
    </div>
  );
});

ParticipationCertificate.displayName = 'ParticipationCertificate';
export default ParticipationCertificate;
