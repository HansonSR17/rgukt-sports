import React, { forwardRef } from 'react';

const BronzeCertificate = forwardRef(({ certificateData }, ref) => {
  const {
    fullName,
    fatherName,
    collegeName,
    presentStudying: studyYear,
    branch,
  } = certificateData?.details || {};
  const sport = certificateData?.eventId?.sport ?? "Sports Event";
  const eventDate = certificateData?.createdAt
    ? new Date(certificateData.createdAt).toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      })
    : 'Date not available';

  const sampleSignature = '/signature.png';

  return (
    <div
      ref={ref}
      className="w-[11.7in] h-[8.3in] bg-gradient-to-br from-amber-100 via-orange-50 to-amber-200 border-8 border-amber-800 font-serif p-10 mx-auto shadow-2xl relative"
    >
      {/* Header */}
      <div className="flex justify-between items-start mb-5">
        <div className="w-20 h-20 flex items-center justify-center">
          <div className="w-16 h-16 border-2 border-amber-900 rounded-full flex items-center justify-center bg-white overflow-hidden">
            <img
              src="https://www.rgukt.in/images/Logonew.png"
              alt="RGUKT Logo"
              className="w-14 h-14 object-contain"
            />
          </div>
        </div>

        <div className="flex-1 text-center px-5">
          <h1
            className="text-2xl font-bold text-amber-950 uppercase mb-1 tracking-wide"
            style={{ fontFamily: 'Times New Roman, serif' }}
          >
            Rajiv Gandhi University of Knowledge Technologies
          </h1>
          <p className="text-base text-gray-800 leading-tight font-serif">
            Central Zone {sport} (Men & Women) Inter Collegiate Tournament - cum - University Team Selection Trials
          </p>
        </div>

        <div className="w-20 h-20 flex items-center justify-center">
          <div className="w-16 h-16 border-2 border-amber-800 rounded-full flex items-center justify-center bg-amber-50 text-xs text-center font-bold text-amber-900">
            🥉 BRONZE
          </div>
        </div>
      </div>

      {/* Title */}
      <div className="text-center my-6">
        <h2 className="text-2xl font-bold text-amber-900 tracking-wider flex items-center justify-center gap-2">
          🥉 CERTIFICATE OF MERIT - BRONZE MEDAL 🥉
        </h2>
      </div>

      {/* Body */}
      <div className="my-10 leading-8 text-justify px-10 space-y-2 font-serif">
        <p className="text-base text-gray-900">
          This is to certify that Mr./Ms. <span className="font-bold underline decoration-dotted">{fullName}</span>,
          Son/Daughter of <span className="font-bold underline decoration-dotted">{fatherName}</span>,
          a Student of <span className="font-bold underline decoration-dotted">{collegeName}</span> studying in
          Class <span className="font-bold underline decoration-dotted">{studyYear}</span> Branch
          <span className="font-bold underline decoration-dotted"> {branch} </span>,
          has secured <strong className="text-amber-900 text-lg">BRONZE MEDAL (3rd Position)</strong> in {sport} during the Inter Collegiate Tournament cum Selection Trials held on <span className="font-bold underline decoration-dotted">{eventDate}</span>.
        </p>
      </div>

      {/* Signature Section */}
      <div className="flex justify-between mt-8 px-10">
        <div className="text-center w-44">
          <img
            src={sampleSignature}
            alt="Organizing Secretary Signature"
            className="h-16 object-contain mx-auto mb-1"
          />
          <div className="h-0.5 bg-gray-800 mb-1"></div>
          <p className="text-xs font-bold text-black font-serif mt-2">Sports Board</p>
          <p className="text-xs text-gray-600 font-serif">Organizing Secretary</p>
        </div>

        <div className="text-center w-44">
          <img
            src={sampleSignature}
            alt="Principal Signature"
            className="h-16 object-contain mx-auto mb-1"
          />
          <div className="h-0.5 bg-gray-800 mb-1"></div>
          <p className="text-xs font-bold text-black font-serif mt-2">Campus Director / HOD</p>
          <p className="text-xs text-gray-600 font-serif">RGUKT</p>
        </div>

        <div className="text-center w-44">
          <img
            src={sampleSignature}
            alt="Secretary Signature"
            className="h-16 object-contain mx-auto mb-1"
          />
          <div className="h-0.5 bg-gray-800 mb-1"></div>
          <p className="text-xs font-bold text-black font-serif mt-2">Secretary</p>
          <p className="text-xs text-gray-600 font-serif">Inter-Collegiate Sports Board</p>
        </div>
      </div>
    </div>
  );
});

BronzeCertificate.displayName = 'BronzeCertificate';
export default BronzeCertificate;
