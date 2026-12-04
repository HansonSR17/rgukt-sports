import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Download, Home, Contact, FileText, Trophy, File, BarChart } from "lucide-react";

export default function Dashboard() {
  const [certificates, setCertificates] = useState([]);
  const [studentDetails, setStudentDetails] = useState({
    fullName: '',
    image: '',
  });

  // useEffect(() => {
  //   // Fetch certificates
  //   fetch(`/api/students/certificates`, {
  //     headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
  //   })
  //     .then((res) => res.json())
  //     .then((data) => setCertificates(data))
  //     .catch((err) => console.error("Error fetching certificates:", err));

  //   // Retrieve student details from localStorage
  //   const fullName = localStorage.getItem('fullName');
  //   const image = localStorage.getItem('image');
  //   setStudentDetails({ fullName, image });
  // }, []);

  return (
    <div className="flex min-h-screen bg-gray-100">
      {/* Sidebar */}
      <aside className="w-64 bg-white p-4 border-r shadow-md">
        <div className="flex items-center mb-6">
          <img src={studentDetails.image || "https://www.rgukt.in/images/Logonew.png"} alt="Logo" className="w-10 h-10 mr-2 rounded-full" />
          <h2 className="text-lg font-bold">{studentDetails.fullName}</h2>
        </div>
        <ul>
          <li className="p-2 hover:bg-gray-200 rounded-md flex items-center">
            <Home className="w-5 h-5 mr-2" /> <Link to="/dashboard">Dashboard</Link>
          </li>
          <li className="p-2 hover:bg-gray-200 rounded-md flex items-center">
            <Contact className="w-5 h-5 mr-2" /> <Link to="/studentId">ID Card</Link>
          </li>
          <li className="p-2 hover:bg-gray-200 rounded-md flex items-center">
            <FileText className="w-5 h-5 mr-2" /> <Link to="/certificates">Certificates</Link>
          </li>
          <li className="p-2 hover:bg-gray-200 rounded-md flex items-center">
            <Trophy className="w-5 h-5 mr-2" /> <Link to="/tournaments">Tournaments</Link>
          </li>
          <li className="p-2 hover:bg-gray-200 rounded-md flex items-center">
            <File className="w-5 h-5 mr-2" /> <Link to="/documents">Documents</Link>
          </li>
          <li className="p-2 hover:bg-gray-200 rounded-md flex items-center">
            <BarChart className="w-5 h-5 mr-2" /> <Link to="/ranking">Ranking</Link>
          </li>
        </ul>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-6">
        <h1 className="text-2xl font-bold mb-4">Participation Certificates</h1>
        <div className="bg-white shadow-md rounded-lg p-4">
          <table className="w-full border-collapse border border-gray-300">
            <thead>
              <tr className="bg-gray-200 text-left">
                <th className="p-2 border">S.NO</th>
                <th className="p-2 border">Tournament Name</th>
                <th className="p-2 border">Location</th>
                <th className="p-2 border">Certificate</th>
              </tr>
            </thead>
            <tbody>
              {certificates.map((cert, index) => (
                <tr key={cert.id} className="border">
                  <td className="p-2 border">{index + 1}</td>
                  <td className="p-2 border">{cert.tournamentName}</td>
                  <td className="p-2 border">{cert.location}</td>
                  <td className="p-2 border text-center">
                    <a
                      href={cert.certificateUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:text-blue-800"
                    >
                      <Download className="w-5 h-5 inline" />
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  );
}