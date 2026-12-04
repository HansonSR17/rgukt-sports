import React, { useEffect, useState, useRef } from 'react';
import ParticipationCertificate from './ParticipationCertificate.jsx.jsx';
import WinningCertificate from './WinningCertificate.jsx';
import RunnerCertificate from './RunnerCertificate.jsx';
import GoldCertificate from './GoldCertificate.jsx';
import SilverCertificate from './SilverCertificate.jsx';
import BronzeCertificate from './BronzeCertificate.jsx';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import { useReactToPrint } from 'react-to-print';
import { useSelector } from 'react-redux';
import axios from 'axios';

// Responsive hook
function useIsMobile(breakpoint = 768) {
  const [isMobile, setIsMobile] = useState(window.innerWidth <= breakpoint);
  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth <= breakpoint);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [breakpoint]);
  return isMobile;
}

const getCertificateComponent = (type) => {
  switch (type) {
    case 'Gold':
      return GoldCertificate;
    case 'Silver':
      return SilverCertificate;
    case 'Bronze':
      return BronzeCertificate;
    case 'Winner':
      return WinningCertificate;
    case 'Runner':
      return RunnerCertificate;
    case 'Participation':
    default:
      return ParticipationCertificate;
  }
};

const getCertificateBadgeInfo = (type) => {
  switch (type) {
    case 'Gold':
      return { label: 'Gold Medal', badge: 'bg-amber-500 text-white', border: 'border-amber-400 bg-amber-50/50', icon: '🥇' };
    case 'Silver':
      return { label: 'Silver Medal', badge: 'bg-slate-500 text-white', border: 'border-slate-400 bg-slate-50/50', icon: '🥈' };
    case 'Bronze':
      return { label: 'Bronze Medal', badge: 'bg-amber-700 text-white', border: 'border-amber-700 bg-amber-50/30', icon: '🥉' };
    case 'Winner':
      return { label: 'Winner', badge: 'bg-yellow-600 text-white', border: 'border-yellow-400 bg-yellow-50/50', icon: '🏆' };
    case 'Runner':
      return { label: 'Runner-Up', badge: 'bg-rose-600 text-white', border: 'border-rose-400 bg-rose-50/50', icon: '🥈' };
    case 'Participation':
    default:
      return { label: 'Participation', badge: 'bg-[#900] text-white', border: 'border-red-300 bg-red-50/30', icon: '📜' };
  }
};

const Certificates = () => {
  const { user } = useSelector((store) => store.auth);
  const [certificates, setCertificates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selected, setSelected] = useState(null);
  const certificateRef = useRef();
  const isMobile = useIsMobile(768);

  useEffect(() => {
    const fetchCertificates = async () => {
      if (!user?._id) return;
      setLoading(true);
      setError(null);
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 8000);
        const res = await axios.get(
          `/api/certificates/${user._id}`,
          { withCredentials: true, signal: controller.signal }
        );
        clearTimeout(timeoutId);
        if (res.data.success) {
          setCertificates(res.data.certificates || []);
        } else {
          throw new Error(res.data.message || 'Failed to fetch certificates');
        }
      } catch (err) {
        setError(
          err.name === 'AbortError'
            ? 'Request timed out. Please check your network connection.'
            : err.response?.data?.message || err.message || 'Server error occurred'
        );
      } finally {
        setLoading(false);
      }
    };
    fetchCertificates();
  }, [user]);

  // Group certificates event-name-wise
  const eventGroupedCertificates = certificates.reduce((acc, cert) => {
    const eventName = cert.eventId?.eventName || cert.details?.eventName || 'General Sports Events';
    if (!acc[eventName]) {
      acc[eventName] = {
        eventDetails: cert.eventId || {},
        certs: [],
      };
    }
    acc[eventName].certs.push(cert);
    return acc;
  }, {});

  // Print and PDF logic for desktop modal
  const handlePrint = useReactToPrint({
    content: () => certificateRef.current,
    documentTitle: `Certificate_${selected?.details?.fullName?.replace(/\s+/g, '_') || 'Unknown'}`,
    pageStyle: `
      @page { size: A4 landscape; margin: 0; }
      @media print {
        body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
      }
    `
  });

  // PDF download
  const downloadCertificatePDF = async (cert) => {
    if (isMobile) {
      const container = document.createElement('div');
      container.style.position = 'fixed';
      container.style.left = '-9999px';
      document.body.appendChild(container);
      const ComponentToRender = getCertificateComponent(cert.certificateType);
      const reactElement = <ComponentToRender certificateData={cert} highQuality={true} />;
      import('react-dom').then(ReactDOM => {
        ReactDOM.render(reactElement, container, async () => {
          await downloadPDF(container, cert);
          ReactDOM.unmountComponentAtNode(container);
          document.body.removeChild(container);
        });
      });
      return;
    } else {
      const elementToRender = certificateRef.current;
      await downloadPDF(elementToRender, cert);
    }
  };

  const downloadPDF = async (element, cert) => {
    try {
      const canvas = await html2canvas(element, { scale: 3, useCORS: true, backgroundColor: null });
      const imgData = canvas.toDataURL('image/jpeg', 0.95);
      const pdf = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      const imgWidth = pageWidth;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      const yOffset = (pageHeight - imgHeight) / 2;
      pdf.addImage(imgData, 'JPEG', 0, yOffset, imgWidth, imgHeight);
      pdf.save(`Certificate_${cert?.certificateType}_${cert?.details?.fullName?.replace(/\s+/g, '_') || 'Student'}.pdf`);
    } catch (err) {
      alert('PDF generation failed. Please try again.');
    }
  };

  const handleCardClick = (cert) => {
    if (isMobile) {
      downloadCertificatePDF(cert);
    } else {
      setSelected(cert);
    }
  };

  // Certificate Modal for Desktop
  const CertificateModal = ({ selected, onClose }) => {
    if (!selected) return null;
    const SelectedComponent = getCertificateComponent(selected.certificateType);

    return (
      <div
        className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
        onClick={(e) => e.target === e.currentTarget && onClose()}
      >
        <div className="bg-white rounded-2xl shadow-2xl w-full max-w-6xl max-h-[90vh] overflow-hidden flex flex-col border border-gray-200">
          <div className="flex justify-between items-center p-4 border-b bg-[#900] text-white">
            <div>
              <h3 className="text-xl font-bold">
                {selected.details.fullName}'s Certificate
              </h3>
              <p className="text-xs text-red-100">
                {selected.certificateType} Certificate • {selected.eventId?.eventName || 'Event'}
              </p>
            </div>
            <button
              className="text-white hover:text-red-200 text-3xl font-bold transition px-2"
              onClick={onClose}
            >
              &times;
            </button>
          </div>
          <div className="overflow-auto p-4 bg-gray-100 flex justify-center">
            <div ref={certificateRef} className="scale-95 md:scale-100 transition-transform">
              <SelectedComponent certificateData={selected} highQuality={true} />
            </div>
          </div>
          <div className="border-t p-4 bg-gray-50 flex justify-center gap-4">
            <button
              onClick={handlePrint}
              className="hidden sm:flex items-center gap-2 bg-[#900] hover:bg-[#700] text-white px-6 py-2.5 rounded-lg font-medium transition shadow"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
              </svg>
              Print Certificate
            </button>
            <button
              onClick={() => downloadCertificatePDF(selected)}
              className="flex items-center gap-2 bg-gray-800 hover:bg-black text-white px-6 py-2.5 rounded-lg font-medium transition shadow"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
              </svg>
              Download PDF
            </button>
          </div>
        </div>
      </div>
    );
  };

  // Main UI
  if (loading) return (
    <div className="flex items-center justify-center min-h-screen bg-white">
      <div className="text-center p-8 max-w-md mx-auto">
        <div className="animate-spin rounded-full h-12 w-12 border-t-4 border-b-4 border-[#900] mx-auto mb-4"></div>
        <h3 className="text-lg font-bold text-gray-800">Loading your certificates...</h3>
        <p className="text-gray-500 mt-1 text-sm">Fetching your achievements and certificates</p>
      </div>
    </div>
  );

  if (error) return (
    <div className="flex items-center justify-center min-h-screen bg-white">
      <div className="text-center p-8 max-w-md mx-auto">
        <div className="bg-red-100 rounded-full p-4 inline-flex mb-4">
          <svg className="w-8 h-8 text-[#900]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
        <h3 className="text-lg font-bold text-gray-800 mb-2">Error loading certificates</h3>
        <p className="text-red-600 mb-4 text-sm">{error}</p>
        <button
          onClick={() => window.location.reload()}
          className="px-5 py-2.5 bg-[#900] text-white rounded-lg hover:bg-[#700] transition font-medium"
        >
          Try Again
        </button>
      </div>
    </div>
  );

  if (!certificates.length) return (
    <div className="flex items-center justify-center min-h-screen bg-gray-50">
      <div className="text-center p-8 max-w-md mx-auto">
        <div className="bg-red-50 rounded-full p-4 inline-flex mb-4 border border-red-200">
          <span className="text-4xl">📜</span>
        </div>
        <h3 className="text-xl font-bold text-gray-800">No Certificates Earned Yet</h3>
        <p className="text-gray-500 mt-2 text-sm">
          Participate in university events to earn participation and medal certificates.
        </p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 py-10 px-4 sm:px-6">
      <div className="max-w-7xl mx-auto">
        {/* Banner / Header */}
        <div className="bg-[#900] text-white rounded-2xl p-6 sm:p-8 mb-10 shadow-lg border border-[#700]">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div>
              <h1 className="text-3xl font-extrabold tracking-wide mb-2">
                My Event Certificates & Medals
              </h1>
              <p className="text-red-100 max-w-2xl text-sm sm:text-base">
                View and download all your certificates earned across different sports events.
              </p>
            </div>
            <div className="bg-white/10 backdrop-blur-md border border-white/20 px-6 py-3 rounded-xl text-center">
              <span className="text-2xl font-bold block">{certificates.length}</span>
              <span className="text-xs uppercase tracking-wider text-red-200 font-semibold">Total Certificates</span>
            </div>
          </div>
        </div>

        {/* Event-wise Grouped Certificates */}
        <div className="space-y-8">
          {Object.entries(eventGroupedCertificates).map(([eventName, group], idx) => {
            const { eventDetails, certs } = group;

            return (
              <div
                key={idx}
                className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden"
              >
                {/* Event Group Header */}
                <div className="bg-gradient-to-r from-red-50 via-red-50/50 to-white p-5 border-b border-gray-200 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="bg-[#900] text-white text-xs font-bold px-2.5 py-0.5 rounded-full uppercase">
                        Event #{idx + 1}
                      </span>
                      {eventDetails.eventType && (
                        <span className="bg-gray-100 text-gray-700 text-xs font-semibold px-2.5 py-0.5 rounded-full border border-gray-300">
                          {eventDetails.eventType}
                        </span>
                      )}
                    </div>
                    <h2 className="text-xl font-bold text-gray-900">{eventName}</h2>
                    <div className="flex flex-wrap gap-4 text-xs text-gray-600 mt-2 font-medium">
                      <span><strong>Sport:</strong> {eventDetails.sport || eventDetails.sports?.join(', ') || 'General'}</span>
                      {eventDetails.venue && <span><strong>Venue:</strong> {eventDetails.venue}</span>}
                    </div>
                  </div>
                  <div className="bg-white px-4 py-2 rounded-xl border border-gray-200 shadow-sm text-xs font-bold text-[#900]">
                    {certs.length} Certificate{certs.length > 1 ? 's' : ''} Issued
                  </div>
                </div>

                {/* Certificates List in this Event */}
                <div className="p-6 grid gap-6 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
                  {certs.map((cert) => {
                    const badgeInfo = getCertificateBadgeInfo(cert.certificateType);

                    return (
                      <div
                        key={cert._id}
                        className={`rounded-xl border p-5 transition-all duration-200 shadow-sm hover:shadow-md ${badgeInfo.border} flex flex-col justify-between`}
                      >
                        <div>
                          <div className="flex justify-between items-start mb-3">
                            <span className={`px-3 py-1 text-xs font-bold rounded-full shadow-sm ${badgeInfo.badge} flex items-center gap-1.5`}>
                              <span>{badgeInfo.icon}</span>
                              <span>{badgeInfo.label}</span>
                            </span>
                            <span className="text-[11px] text-gray-500 font-medium">
                              {new Date(cert.createdAt).toLocaleDateString()}
                            </span>
                          </div>

                          <h3 className="text-base font-bold text-gray-800 mb-1">
                            {cert.details?.fullName}
                          </h3>
                          <p className="text-xs text-gray-600 mb-3">
                            {cert.details?.collegeName} • {cert.details?.branch} ({cert.details?.presentStudying})
                          </p>
                        </div>

                        <div className="pt-4 border-t border-gray-200/60 flex items-center justify-between gap-2">
                          <button
                            onClick={() => handleCardClick(cert)}
                            className="flex-1 bg-white hover:bg-gray-50 text-gray-800 border border-gray-300 font-semibold px-3 py-2 rounded-lg text-xs transition shadow-sm text-center"
                          >
                            👁️ View Certificate
                          </button>
                          <button
                            onClick={() => downloadCertificatePDF(cert)}
                            className="bg-[#900] hover:bg-[#700] text-white font-semibold px-3 py-2 rounded-lg text-xs transition shadow-sm"
                            title="Download PDF"
                          >
                            📥 PDF
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Modal for desktop */}
      {!isMobile && selected && (
        <CertificateModal
          selected={selected}
          onClose={() => setSelected(null)}
        />
      )}
    </div>
  );
};

export default Certificates;