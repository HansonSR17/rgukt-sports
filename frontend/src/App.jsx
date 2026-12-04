// src/App.jsx
import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { Toaster } from "react-hot-toast";

/* ── layout ─────────────────────────────── */
import { MainLayout } from "./components/MainLayout";

/* ── public / shared pages ──────────────── */
import Home from "./pages/sports/Home";
import SportPage from "./pages/sports/SportPage";
import { Facilities } from "./pages/Facilities";
import { Faculty } from "./pages/Faculty";
import { Achievements } from "./pages/Achievements";
import { Gallery } from "./pages/Gallery";
import { Contact } from "./pages/Contact";
import NotFound from "./pages/NotFound";

/* ── auth pages ─────────────────────────── */
import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";
import VerifyOtp from "./pages/auth/VerifyOtp";
import ForgotPassword from "./pages/auth/ForgotPassword";
import ResetPassword from "./pages/auth/ResetPassword";

/* ── student pages ──────────────────────── */
import StudentProfile from "./pages/profile/StudentProfile";
import StudentIDCard from "./pages/profile/StudentIDCard";
import Dashboard from "./components/Dashboard";
import Events from "./pages/Events";
import ApplyEvent from "./pages/ApplyEvent";
import Certificates from "./pages/Certificates/Certificates";

/* ── admin pages ────────────────────────── */
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminLogin from "./pages/auth/AdminLogin";
import AdminApplications from "./pages/admin/AdminApplications";
import AdminEvents from "./pages/admin/AdminEvents";
import AdminPostEvent from "./pages/admin/AdminPostEvent";
import EventApplications from "./pages/EventApplications";
import ApplicationDetails from "./pages/ApplicationDetails";

/* ── admin-1 pages ──────────────────────── */
import Admin_Events from "./pages/admin1/Admin_Events";
import EventAdmin_Applications from "./pages/admin1/EventAdmin_Applications";
import Admin_ApplicaionDetails from "./pages/admin1/Admin_ApplicaionDetails";
import AdminStudentCertify from "./pages/Certificates/AdminStudentCertify";

/* ── route guards ───────────────────────── */
import ProtectingAdminRoutes from "./protectingRoutes/ProtectingAdminRoutes";
import ProtectingAdmin_Routes from "./protectingRoutes/ProtectingAdmin_Routes";
import ProtectingStudentRoutes from "./protectingRoutes/ProtectingStudentRoutes";
import FacultyUpdatingPage from "./pages/FacultyUpdatingPage";
import VerifyAdminOTP from "./pages/auth/VerifyAdminOTP";

function App() {
  return (
    <>
      <ToastContainer position="top-center" />
      <Toaster position="top-center" reverseOrder={false} />

      <Router>
        <Routes>
          {/* ────────────────────────────────────────────────
              PAGES WITH HEADER / NAVIGATION / FOOTER
          ──────────────────────────────────────────────── */}
          <Route path="/" element={<MainLayout />}>
            {/* home */}
            <Route index element={<Home />} />

            {/* dynamic sport page  ->  /kabaddi, /basketball, ... */}
            <Route path="/sport/:sport" element={<SportPage />} />

            {/* static content pages */}
            <Route path="facilities"     element={<Facilities />} />
            <Route path="faculty"        element={<Faculty />} />
            <Route path="achievements"   element={<Achievements />} />
            <Route path="gallery"        element={<Gallery />} />
            <Route path="contact"        element={<Contact />} />

            {/* auth pages that still use header/footer */}
            <Route path="login"          element={<Login />} />
            <Route path="register"       element={<Register />} />
            <Route path="verify-otp"     element={<VerifyOtp />} />
            <Route path="forgot-password" element={<ForgotPassword />} />
            <Route path="reset-password/:token" element={<ResetPassword />} />

            {/* student pages */}
            <Route path="profile"   element={<StudentProfile />} />
            <Route path="studentId" element={<StudentIDCard />} />
            <Route path="dashboard" element={<Dashboard />} />
            <Route
              path="events"
              element={
                <ProtectingStudentRoutes>
                  <Events />
                </ProtectingStudentRoutes>
              }
            />
            <Route
              path="certificates"
              element={
                <ProtectingStudentRoutes>
                  <Certificates />
                </ProtectingStudentRoutes>
              }
            />

            {/* admin pages */}
            <Route path="admin"            element={<AdminDashboard />} />
            <Route path="admin/login"      element={<AdminLogin />} />
            <Route path="admin/applications" element={<AdminApplications />} />
            <Route
              path="admin/events"
              element={
                <ProtectingAdminRoutes>
                  <AdminEvents />
                </ProtectingAdminRoutes>
              }
            />
            <Route
              path="admin/postEvent"
              element={
                <ProtectingAdminRoutes>
                  <AdminPostEvent />
                </ProtectingAdminRoutes>
              }
            />
            <Route
              path="admin/certify"
              element={
                <ProtectingAdminRoutes>
                  <AdminStudentCertify />
                </ProtectingAdminRoutes>
              }
            />

            {/* admin-1 pages */}
            <Route
              path="admin1/certify"
              element={
                <ProtectingAdmin_Routes>
                  <AdminStudentCertify />
                </ProtectingAdmin_Routes>
              }
            />
            <Route
              path="admin1/events"
              element={
                <ProtectingAdmin_Routes>
                  <Admin_Events />
                </ProtectingAdmin_Routes>
              }
            />

            {/* 404 inside layout */}
            <Route path="*" element={<NotFound />} />
          </Route>

          {/* ────────────────────────────────────────────────
              PAGES WITHOUT HEADER / FOOTER
          ──────────────────────────────────────────────── */}

          {/* student apply event */}
          <Route
            path="/apply/:id"
            element={
              <ProtectingStudentRoutes>
                <ApplyEvent />
              </ProtectingStudentRoutes>
            }
          />

          <Route path="/admin/:id/verify" element={<VerifyAdminOTP />} />


          <Route
            path="/faculty/update/:id"
            element={
                <FacultyUpdatingPage />
            }
          />

          {/* admin event applications */}
          <Route
            path="/:id/applications"
            element={
              <ProtectingAdminRoutes>
                <EventApplications />
              </ProtectingAdminRoutes>
            }
          />
          <Route
            path="/event/application/details"
            element={
              <ProtectingAdminRoutes>
                <ApplicationDetails />
              </ProtectingAdminRoutes>
            }
          />

          {/* admin-1 event applications */}
          <Route
            path="/admin1/:id/applications"
            element={
              <ProtectingAdmin_Routes>
                <EventAdmin_Applications />
              </ProtectingAdmin_Routes>
            }
          />
          <Route
            path="/event/admin1/application/details"
            element={
              <ProtectingAdmin_Routes>
                <Admin_ApplicaionDetails />
              </ProtectingAdmin_Routes>
            }
          />
        </Routes>
      </Router>
    </>
  );
}

export default App;
