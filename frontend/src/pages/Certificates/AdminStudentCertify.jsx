import React, { useState, useEffect, useRef } from "react";
import axios from "axios";
import { Dialog, Transition } from "@headlessui/react";
import { Loader2, CheckCircle2, Award, Medal, Trophy, FileCheck, Search, Filter } from "lucide-react";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

import ParticipationCertificate from "./ParticipationCertificate.jsx.jsx";
import WinningCertificate from "./WinningCertificate.jsx";
import RunnerCertificate from "./RunnerCertificate.jsx";
import GoldCertificate from "./GoldCertificate.jsx";
import SilverCertificate from "./SilverCertificate.jsx";
import BronzeCertificate from "./BronzeCertificate.jsx";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import { useReactToPrint } from "react-to-print";

const CAMPUSES = ["IIIT Nuzvid", "IIIT RK Valley", "IIIT Srikakulam", "IIIT Ongole"];

const getCertificateComponent = (type) => {
  switch (type) {
    case "Gold":
      return GoldCertificate;
    case "Silver":
      return SilverCertificate;
    case "Bronze":
      return BronzeCertificate;
    case "Winner":
      return WinningCertificate;
    case "Runner":
      return RunnerCertificate;
    case "Participation":
    default:
      return ParticipationCertificate;
  }
};

export default function AdminStudentCertify() {
  const [activeTab, setActiveTab] = useState("analytics"); // "analytics" | "certify"

  // Search Application State
  const [collegeId, setCollegeId] = useState("");
  const [applications, setApplications] = useState([]);
  const [loadingApps, setLoadingApps] = useState(false);

  // Certify Dialog State
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedApp, setSelectedApp] = useState(null);
  const [certificateType, setCertificateType] = useState("");
  const [certifying, setCertifying] = useState(false);
  const [successAnimation, setSuccessAnimation] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);

  // Master Issued Certificates Analytics State
  const [issuedCertificates, setIssuedCertificates] = useState([]);
  const [loadingCerts, setLoadingCerts] = useState(true);

  // Filters for Master Certificates
  const [certSearch, setCertSearch] = useState("");
  const [eventFilter, setEventFilter] = useState("ALL");
  const [sportFilter, setSportFilter] = useState("ALL");
  const [typeFilter, setTypeFilter] = useState("ALL");
  const [campusFilter, setCampusFilter] = useState("ALL");

  // Certificate Preview Modal State
  const [previewCert, setPreviewCert] = useState(null);
  const certificateRef = useRef();

  // Fetch all issued certificates for analytics
  const fetchAllIssuedCertificates = async () => {
    setLoadingCerts(true);
    try {
      const res = await axios.get("/api/certificates/get", { withCredentials: true });
      if (res.data.success) {
        setIssuedCertificates(res.data.certificates || []);
      }
    } catch (err) {
      console.error("Error fetching issued certificates:", err);
    } finally {
      setLoadingCerts(false);
    }
  };

  useEffect(() => {
    fetchAllIssuedCertificates();
  }, []);

  // Fetch applications by collegeId
  const fetchApplications = async () => {
    if (!collegeId.trim()) return toast.warn("Please enter a Student College ID");
    setLoadingApps(true);
    try {
      const res = await axios.post(
        `/api/applications/accepted-events`,
        { collegeId: collegeId.trim() },
        { withCredentials: true }
      );
      setApplications(res.data.applications || []);
      if (!res.data.applications?.length) {
        toast.info("No approved applications found for this Student College ID");
      }
    } catch (err) {
      console.error(err);
      toast.error("Failed to fetch student applications");
    } finally {
      setLoadingApps(false);
    }
  };

  const openCertifyDialog = (application) => {
    setSelectedApp(application);
    setCertificateType(application.issueGrade || "Gold");
    setDialogOpen(true);
  };

  const handleCertify = async () => {
    if (!certificateType) return toast.warn("Please select a certificate type");
    setConfirmOpen(true);
  };

  const confirmCertify = async () => {
    setConfirmOpen(false);
    setCertifying(true);
    try {
      const res = await axios.post(
        `/api/certificates/create-certificate`,
        {
          applicationId: selectedApp._id,
          certificateType,
        },
        { withCredentials: true }
      );
      toast.success(`Certificate (${certificateType}) Issued Successfully`);

      setApplications((prev) =>
        prev.map((app) =>
          app._id === selectedApp._id
            ? { ...app, issueGrade: certificateType }
            : app
        )
      );

      setSuccessAnimation(true);
      setTimeout(() => {
        setSuccessAnimation(false);
        setDialogOpen(false);
        fetchAllIssuedCertificates(); // Refresh master analytics log
      }, 1200);
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || "Error creating certificate");
    } finally {
      setCertifying(false);
    }
  };

  // Printing & PDF for Preview Modal
  const handlePrint = useReactToPrint({
    content: () => certificateRef.current,
    documentTitle: `Certificate_${previewCert?.details?.fullName?.replace(/\s+/g, "_") || "Student"}`,
  });

  const downloadPDF = async (cert) => {
    try {
      const canvas = await html2canvas(certificateRef.current, { scale: 3, useCORS: true });
      const imgData = canvas.toDataURL("image/jpeg", 0.95);
      const pdf = new jsPDF({ orientation: "landscape", unit: "mm", format: "a4" });
      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      const imgWidth = pageWidth;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      const yOffset = (pageHeight - imgHeight) / 2;
      pdf.addImage(imgData, "JPEG", 0, yOffset, imgWidth, imgHeight);
      pdf.save(`Certificate_${cert?.certificateType}_${cert?.details?.fullName || "Student"}.pdf`);
    } catch (err) {
      toast.error("Failed to generate PDF");
    }
  };

  // Compute Master Analytics
  const totalIssued = issuedCertificates.length;
  const goldCount = issuedCertificates.filter((c) => c.certificateType === "Gold").length;
  const silverCount = issuedCertificates.filter((c) => c.certificateType === "Silver").length;
  const bronzeCount = issuedCertificates.filter((c) => c.certificateType === "Bronze").length;
  const winnerCount = issuedCertificates.filter((c) => c.certificateType === "Winner").length;
  const runnerCount = issuedCertificates.filter((c) => c.certificateType === "Runner").length;
  const participationCount = issuedCertificates.filter((c) => c.certificateType === "Participation").length;

  // Compute Campus Matrix
  const campusMatrix = CAMPUSES.map((campus) => {
    const campusCerts = issuedCertificates.filter((c) =>
      c.details?.collegeName?.toLowerCase().includes(campus.toLowerCase())
    );
    return {
      campus,
      gold: campusCerts.filter((c) => c.certificateType === "Gold").length,
      silver: campusCerts.filter((c) => c.certificateType === "Silver").length,
      bronze: campusCerts.filter((c) => c.certificateType === "Bronze").length,
      winner: campusCerts.filter((c) => c.certificateType === "Winner").length,
      runner: campusCerts.filter((c) => c.certificateType === "Runner").length,
      participation: campusCerts.filter((c) => c.certificateType === "Participation").length,
      total: campusCerts.length,
    };
  });

  // Extract unique events and sports for filters
  const uniqueEvents = Array.from(
    new Set(issuedCertificates.map((c) => c.eventId?.eventName).filter(Boolean))
  );
  const uniqueSports = Array.from(
    new Set(issuedCertificates.map((c) => c.eventId?.sport).filter(Boolean))
  );

  // Filter master certificates list
  const filteredCertificates = issuedCertificates.filter((cert) => {
    const matchesSearch =
      !certSearch ||
      cert.details?.fullName?.toLowerCase().includes(certSearch.toLowerCase()) ||
      cert.details?.collegeId?.toLowerCase().includes(certSearch.toLowerCase()) ||
      cert.eventId?.eventName?.toLowerCase().includes(certSearch.toLowerCase());

    const matchesEvent = eventFilter === "ALL" || cert.eventId?.eventName === eventFilter;
    const matchesSport = sportFilter === "ALL" || cert.eventId?.sport === sportFilter;
    const matchesType = typeFilter === "ALL" || cert.certificateType === typeFilter;
    const matchesCampus =
      campusFilter === "ALL" || cert.details?.collegeName?.toLowerCase().includes(campusFilter.toLowerCase());

    return matchesSearch && matchesEvent && matchesSport && matchesType && matchesCampus;
  });

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 max-w-7xl mx-auto">
      {/* Page Header */}
      <div className="bg-[#900] text-white rounded-2xl p-6 sm:p-8 mb-8 shadow-lg border border-[#700]">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-3xl font-extrabold tracking-wide mb-2 flex items-center gap-2">
              <Award className="w-8 h-8 text-yellow-300" />
              Certificates Analytics & Management Portal
            </h1>
            <p className="text-red-100 text-sm sm:text-base">
              Issue Gold, Silver, Bronze, Winner, Runner & Participation certificates and monitor campus performance metrics.
            </p>
          </div>
          <div className="flex gap-2 bg-black/20 p-1.5 rounded-xl border border-white/10">
            <button
              onClick={() => setActiveTab("analytics")}
              className={`px-4 py-2 rounded-lg text-xs font-bold transition ${
                activeTab === "analytics"
                  ? "bg-white text-[#900] shadow"
                  : "text-red-100 hover:text-white"
              }`}
            >
              📊 Analytics & Logs
            </button>
            <button
              onClick={() => setActiveTab("certify")}
              className={`px-4 py-2 rounded-lg text-xs font-bold transition ${
                activeTab === "certify"
                  ? "bg-white text-[#900] shadow"
                  : "text-red-100 hover:text-white"
              }`}
            >
              🎓 Issue Certificate
            </button>
          </div>
        </div>
      </div>

      {/* Analytics Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
        <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-sm text-center">
          <FileCheck className="w-6 h-6 text-gray-700 mx-auto mb-2" />
          <span className="text-2xl font-extrabold text-gray-900 block">{totalIssued}</span>
          <span className="text-xs text-gray-500 font-semibold uppercase">Total Issued</span>
        </div>
        <div className="bg-amber-50 p-5 rounded-2xl border border-amber-200 shadow-sm text-center">
          <span className="text-2xl block mb-1">🥇</span>
          <span className="text-2xl font-extrabold text-amber-800 block">{goldCount}</span>
          <span className="text-xs text-amber-700 font-bold uppercase">Gold Medals</span>
        </div>
        <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200 shadow-sm text-center">
          <span className="text-2xl block mb-1">🥈</span>
          <span className="text-2xl font-extrabold text-slate-800 block">{silverCount}</span>
          <span className="text-xs text-slate-700 font-bold uppercase">Silver Medals</span>
        </div>
        <div className="bg-orange-50 p-5 rounded-2xl border border-orange-200 shadow-sm text-center">
          <span className="text-2xl block mb-1">🥉</span>
          <span className="text-2xl font-extrabold text-orange-900 block">{bronzeCount}</span>
          <span className="text-xs text-orange-800 font-bold uppercase">Bronze Medals</span>
        </div>
        <div className="bg-yellow-50 p-5 rounded-2xl border border-yellow-200 shadow-sm text-center">
          <Trophy className="w-6 h-6 text-yellow-600 mx-auto mb-2" />
          <span className="text-2xl font-extrabold text-yellow-800 block">{winnerCount + runnerCount}</span>
          <span className="text-xs text-yellow-700 font-bold uppercase">Winners & Runners</span>
        </div>
        <div className="bg-red-50 p-5 rounded-2xl border border-red-200 shadow-sm text-center">
          <span className="text-2xl block mb-1">📜</span>
          <span className="text-2xl font-extrabold text-[#900] block">{participationCount}</span>
          <span className="text-xs text-red-700 font-bold uppercase">Participations</span>
        </div>
      </div>

      {activeTab === "analytics" && (
        <div className="space-y-8">
          {/* Campus Breakdown Matrix */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
            <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
              <Medal className="w-5 h-5 text-[#900]" />
              Campus-wise Certificate & Medal Matrix
            </h2>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200 text-sm">
                <thead>
                  <tr className="bg-gray-50 text-gray-700 font-bold text-xs uppercase">
                    <th className="px-4 py-3 text-left">Campus</th>
                    <th className="px-4 py-3 text-center">🥇 Gold</th>
                    <th className="px-4 py-3 text-center">🥈 Silver</th>
                    <th className="px-4 py-3 text-center">🥉 Bronze</th>
                    <th className="px-4 py-3 text-center">🏆 Winners</th>
                    <th className="px-4 py-3 text-center">🥈 Runners</th>
                    <th className="px-4 py-3 text-center">📜 Participation</th>
                    <th className="px-4 py-3 text-right">Total Certificates</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {campusMatrix.map((row) => (
                    <tr key={row.campus} className="hover:bg-gray-50 transition">
                      <td className="px-4 py-3 font-bold text-gray-800">{row.campus}</td>
                      <td className="px-4 py-3 text-center font-semibold text-amber-700">{row.gold}</td>
                      <td className="px-4 py-3 text-center font-semibold text-slate-700">{row.silver}</td>
                      <td className="px-4 py-3 text-center font-semibold text-orange-800">{row.bronze}</td>
                      <td className="px-4 py-3 text-center font-semibold text-yellow-700">{row.winner}</td>
                      <td className="px-4 py-3 text-center font-semibold text-rose-700">{row.runner}</td>
                      <td className="px-4 py-3 text-center font-semibold text-red-900">{row.participation}</td>
                      <td className="px-4 py-3 text-right font-extrabold text-[#900]">{row.total}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Master Issued Certificates Table */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
              <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                <FileCheck className="w-5 h-5 text-[#900]" />
                Issued Certificates Master Log
              </h2>

              {/* Filters Bar */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 w-full md:w-auto">
                <input
                  type="text"
                  placeholder="Search Student / Event..."
                  value={certSearch}
                  onChange={(e) => setCertSearch(e.target.value)}
                  className="border border-gray-300 rounded-lg px-3 py-2 text-xs focus:ring-2 focus:ring-[#900] outline-none"
                />
                <select
                  value={eventFilter}
                  onChange={(e) => setEventFilter(e.target.value)}
                  className="border border-gray-300 rounded-lg px-3 py-2 text-xs focus:ring-2 focus:ring-[#900] outline-none"
                >
                  <option value="ALL">All Events</option>
                  {uniqueEvents.map((ev) => (
                    <option key={ev} value={ev}>{ev}</option>
                  ))}
                </select>
                <select
                  value={sportFilter}
                  onChange={(e) => setSportFilter(e.target.value)}
                  className="border border-gray-300 rounded-lg px-3 py-2 text-xs focus:ring-2 focus:ring-[#900] outline-none"
                >
                  <option value="ALL">All Sports</option>
                  {uniqueSports.map((sp) => (
                    <option key={sp} value={sp}>{sp}</option>
                  ))}
                </select>
                <select
                  value={typeFilter}
                  onChange={(e) => setTypeFilter(e.target.value)}
                  className="border border-gray-300 rounded-lg px-3 py-2 text-xs focus:ring-2 focus:ring-[#900] outline-none"
                >
                  <option value="ALL">All Types</option>
                  <option value="Gold">Gold 🥇</option>
                  <option value="Silver">Silver 🥈</option>
                  <option value="Bronze">Bronze 🥉</option>
                  <option value="Winner">Winner 🏆</option>
                  <option value="Runner">Runner 🥈</option>
                  <option value="Participation">Participation 📜</option>
                </select>
              </div>
            </div>

            {loadingCerts ? (
              <div className="py-12 text-center text-gray-500">
                <Loader2 className="w-8 h-8 animate-spin mx-auto mb-2 text-[#900]" />
                Loading certificates...
              </div>
            ) : filteredCertificates.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200 text-xs">
                  <thead className="bg-gray-50 text-gray-700 font-bold uppercase">
                    <tr>
                      <th className="px-4 py-3 text-left">Student Name</th>
                      <th className="px-4 py-3 text-left">College ID & Campus</th>
                      <th className="px-4 py-3 text-left">Event Name</th>
                      <th className="px-4 py-3 text-left">Sport</th>
                      <th className="px-4 py-3 text-center">Certificate Type</th>
                      <th className="px-4 py-3 text-center">Issued Date</th>
                      <th className="px-4 py-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {filteredCertificates.map((cert) => (
                      <tr key={cert._id} className="hover:bg-gray-50 transition">
                        <td className="px-4 py-3 font-bold text-gray-900">
                          {cert.details?.fullName}
                        </td>
                        <td className="px-4 py-3 text-gray-600">
                          <span className="font-semibold text-gray-800">{cert.details?.collegeId}</span>
                          <span className="block text-[11px] text-gray-500">{cert.details?.collegeName}</span>
                        </td>
                        <td className="px-4 py-3 font-semibold text-[#900]">
                          {cert.eventId?.eventName || "Event"}
                        </td>
                        <td className="px-4 py-3 text-gray-700">
                          {cert.eventId?.sport || "Sport"}
                        </td>
                        <td className="px-4 py-3 text-center">
                          <span
                            className={`inline-block px-3 py-1 rounded-full text-[11px] font-bold ${
                              cert.certificateType === "Gold"
                                ? "bg-amber-100 text-amber-800 border border-amber-300"
                                : cert.certificateType === "Silver"
                                ? "bg-slate-100 text-slate-800 border border-slate-300"
                                : cert.certificateType === "Bronze"
                                ? "bg-orange-100 text-orange-900 border border-orange-300"
                                : cert.certificateType === "Winner"
                                ? "bg-yellow-100 text-yellow-800 border border-yellow-300"
                                : cert.certificateType === "Runner"
                                ? "bg-rose-100 text-rose-800 border border-rose-300"
                                : "bg-red-100 text-[#900] border border-red-200"
                            }`}
                          >
                            {cert.certificateType === "Gold" && "🥇 "}
                            {cert.certificateType === "Silver" && "🥈 "}
                            {cert.certificateType === "Bronze" && "🥉 "}
                            {cert.certificateType === "Winner" && "🏆 "}
                            {cert.certificateType === "Runner" && "🥈 "}
                            {cert.certificateType === "Participation" && "📜 "}
                            {cert.certificateType}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-center text-gray-500">
                          {new Date(cert.createdAt).toLocaleDateString()}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <button
                            onClick={() => setPreviewCert(cert)}
                            className="bg-gray-900 hover:bg-black text-white px-3 py-1.5 rounded-lg text-xs font-semibold transition"
                          >
                            👁️ View
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="text-center text-gray-500 py-10">No certificates match the selected filters.</p>
            )}
          </div>
        </div>
      )}

      {activeTab === "certify" && (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
          <h2 className="text-lg font-bold text-gray-900 mb-6 flex items-center gap-2">
            <Search className="w-5 h-5 text-[#900]" />
            Search Student Applications by College ID
          </h2>

          {/* Search Box */}
          <div className="flex flex-col sm:flex-row gap-4 mb-8">
            <input
              type="text"
              placeholder="Enter Student College ID (e.g. N180001)"
              value={collegeId}
              onChange={(e) => setCollegeId(e.target.value)}
              className="flex-grow border border-gray-300 rounded-xl px-4 py-3 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#900] transition"
            />
            <button
              onClick={fetchApplications}
              disabled={loadingApps}
              className="bg-[#900] text-white font-bold rounded-xl px-8 py-3 hover:bg-[#700] transition disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {loadingApps ? <Loader2 className="animate-spin w-5 h-5" /> : "Search Applications"}
            </button>
          </div>

          {/* Applications Table */}
          {applications.length > 0 && (
            <div className="overflow-x-auto rounded-xl border border-gray-200">
              <table className="min-w-full divide-y divide-gray-200 text-sm">
                <thead className="bg-gray-50 font-bold text-xs uppercase text-gray-700">
                  <tr>
                    <th className="px-4 py-3 text-left">Event Name</th>
                    <th className="px-4 py-3 text-left">Sport</th>
                    <th className="px-4 py-3 text-left">Venue</th>
                    <th className="px-4 py-3 text-center">Status / Issued Grade</th>
                    <th className="px-4 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {applications.map((app) => (
                    <tr key={app._id} className="hover:bg-gray-50 transition">
                      <td className="px-4 py-3 font-bold text-[#900]">
                        {app.eventId?.eventName}
                      </td>
                      <td className="px-4 py-3 font-medium text-gray-700">
                        {app.eventId?.sport}
                      </td>
                      <td className="px-4 py-3 text-gray-600">
                        {app.eventId?.venue}
                      </td>
                      <td className="px-4 py-3 text-center">
                        {app.issueGrade ? (
                          <span className="inline-block px-3 py-1 bg-amber-100 text-amber-800 font-bold rounded-full text-xs border border-amber-300">
                            Issued: {app.issueGrade}
                          </span>
                        ) : (
                          <span className="inline-block px-3 py-1 bg-green-100 text-green-800 font-semibold rounded-full text-xs">
                            Approved Application
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          onClick={() => openCertifyDialog(app)}
                          className="bg-[#900] hover:bg-[#700] text-white font-bold px-4 py-2 rounded-xl text-xs transition shadow"
                        >
                          🎓 Issue Certificate
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Certify Dialog */}
      <Transition appear show={dialogOpen} as={React.Fragment}>
        <Dialog as="div" className="fixed inset-0 z-50 overflow-y-auto" onClose={() => setDialogOpen(false)}>
          <div className="min-h-screen px-4 text-center bg-black/60 backdrop-blur-sm flex items-center justify-center">
            <Transition.Child
              as={React.Fragment}
              enter="ease-out duration-300"
              enterFrom="opacity-0 scale-95"
              enterTo="opacity-100 scale-100"
              leave="ease-in duration-200"
              leaveFrom="opacity-100 scale-100"
              leaveTo="opacity-0 scale-95"
            >
              <Dialog.Panel className="inline-block w-full max-w-lg p-6 overflow-hidden text-left align-middle transition-all bg-white shadow-2xl rounded-2xl border border-gray-200">
                <Dialog.Title as="h3" className="text-xl font-bold leading-6 text-gray-900 mb-4">
                  Issue Certificate to Student
                </Dialog.Title>

                {selectedApp && (
                  <div className="space-y-3 text-xs text-gray-700 max-h-[300px] overflow-y-auto p-3 bg-gray-50 rounded-xl mb-4">
                    <p><strong>Student Name:</strong> {selectedApp.details?.fullName}</p>
                    <p><strong>College ID:</strong> {selectedApp.details?.collegeId}</p>
                    <p><strong>Campus:</strong> {selectedApp.details?.collegeName}</p>
                    <p><strong>Branch & Year:</strong> {selectedApp.details?.branch} ({selectedApp.details?.presentStudying})</p>
                    <p><strong>Event:</strong> {selectedApp.eventId?.eventName}</p>
                    <p><strong>Sport:</strong> {selectedApp.eventId?.sport}</p>
                  </div>
                )}

                {successAnimation ? (
                  <div className="flex justify-center items-center py-8">
                    <CheckCircle2 className="text-green-500 w-16 h-16 animate-bounce" />
                  </div>
                ) : (
                  <>
                    <div className="mb-6">
                      <label className="block text-xs font-bold text-gray-700 mb-2 uppercase">
                        Select Certificate Grade / Type
                      </label>
                      <select
                        value={certificateType}
                        onChange={(e) => setCertificateType(e.target.value)}
                        className="w-full border border-gray-300 rounded-xl px-4 py-3 text-sm font-semibold focus:ring-2 focus:ring-[#900] outline-none"
                      >
                        <option value="Gold">🥇 Gold Medal Certificate</option>
                        <option value="Silver">🥈 Silver Medal Certificate</option>
                        <option value="Bronze">🥉 Bronze Medal Certificate</option>
                        <option value="Winner">🏆 Winner Certificate</option>
                        <option value="Runner">🥈 Runner-Up Certificate</option>
                        <option value="Participation">📜 Participation Certificate</option>
                      </select>
                    </div>

                    <div className="flex justify-end gap-3">
                      <button
                        onClick={() => setDialogOpen(false)}
                        className="px-5 py-2.5 border border-gray-300 rounded-xl text-xs font-semibold text-gray-700 hover:bg-gray-100 transition"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={handleCertify}
                        disabled={certifying}
                        className="px-6 py-2.5 bg-[#900] text-white font-bold rounded-xl text-xs hover:bg-[#700] transition disabled:opacity-50 flex items-center gap-2"
                      >
                        {certifying && <Loader2 className="animate-spin w-4 h-4" />}
                        Proceed & Issue Certificate
                      </button>
                    </div>
                  </>
                )}
              </Dialog.Panel>
            </Transition.Child>
          </div>
        </Dialog>
      </Transition>

      {/* Confirmation Dialog */}
      <Transition appear show={confirmOpen} as={React.Fragment}>
        <Dialog as="div" className="fixed inset-0 z-50 overflow-y-auto" onClose={() => setConfirmOpen(false)}>
          <div className="min-h-screen px-4 text-center bg-black/60 flex items-center justify-center">
            <Transition.Child
              as={React.Fragment}
              enter="ease-out duration-300"
              enterFrom="opacity-0 scale-95"
              enterTo="opacity-100 scale-100"
              leave="ease-in duration-200"
              leaveFrom="opacity-100 scale-100"
              leaveTo="opacity-0 scale-95"
            >
              <Dialog.Panel className="inline-block w-full max-w-md p-6 overflow-hidden text-left bg-white shadow-2xl rounded-2xl">
                <Dialog.Title as="h3" className="text-lg font-bold text-gray-900 mb-3">
                  Confirm Certificate Issuance
                </Dialog.Title>
                <p className="text-sm text-gray-600 mb-6">
                  Are you sure you want to issue a <strong className="text-[#900]">{certificateType}</strong> certificate for {selectedApp?.details?.fullName}?
                </p>
                <div className="flex justify-end gap-3">
                  <button
                    onClick={() => setConfirmOpen(false)}
                    className="px-4 py-2 border border-gray-300 rounded-lg text-xs font-semibold text-gray-700 hover:bg-gray-100"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={confirmCertify}
                    disabled={certifying}
                    className="px-5 py-2 bg-[#900] text-white font-bold rounded-lg text-xs hover:bg-[#700]"
                  >
                    Confirm & Issue
                  </button>
                </div>
              </Dialog.Panel>
            </Transition.Child>
          </div>
        </Dialog>
      </Transition>

      {/* Certificate Preview Modal */}
      {previewCert && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={(e) => e.target === e.currentTarget && setPreviewCert(null)}
        >
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-5xl max-h-[90vh] overflow-hidden flex flex-col">
            <div className="flex justify-between items-center p-4 bg-[#900] text-white">
              <h3 className="font-bold text-lg">
                Certificate Preview ({previewCert.certificateType}) - {previewCert.details?.fullName}
              </h3>
              <button
                onClick={() => setPreviewCert(null)}
                className="text-white hover:text-red-200 text-2xl font-bold px-2"
              >
                &times;
              </button>
            </div>
            <div className="overflow-auto p-4 bg-gray-100 flex justify-center">
              <div ref={certificateRef}>
                {React.createElement(getCertificateComponent(previewCert.certificateType), {
                  certificateData: previewCert,
                })}
              </div>
            </div>
            <div className="p-4 bg-gray-50 border-t flex justify-end gap-3">
              <button
                onClick={handlePrint}
                className="bg-[#900] text-white font-bold px-5 py-2 rounded-lg text-xs hover:bg-[#700]"
              >
                Print
              </button>
              <button
                onClick={() => downloadPDF(previewCert)}
                className="bg-gray-800 text-white font-bold px-5 py-2 rounded-lg text-xs hover:bg-black"
              >
                Download PDF
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast Container */}
      <ToastContainer position="bottom-right" autoClose={3000} theme="colored" />
    </div>
  );
}
