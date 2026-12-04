import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Menu, X, ChevronDown, ChevronUp, User } from "lucide-react";
import { useSelector, useDispatch } from "react-redux";
import { ProfileDialog } from "./ProfileDialog";
import { setUser } from "../redux/authSlice";
import axios from "axios";
import { toast } from "react-toastify";

export function Navigation() {
  const { user } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const [showDropdown, setShowDropdown] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileSportsOpen, setMobileSportsOpen] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [logoutLoading, setLogoutLoading] = useState(false);
  const navigate = useNavigate();

  const sports = [
    { path: "sport/archery", name: "Archery" },
    { path: "sport/badminton", name: "Badminton" },
    { path: "sport/basketball", name: "Basketball" },
    { path: "sport/cricket", name: "Cricket" },
    { path: "sport/fencing", name: "Fencing" },
    { path: "sport/football", name: "Football" },
    { path: "sport/kabaddi", name: "Kabaddi" },
    { path: "sport/softball", name: "Softball" },
    { path: "sport/volleyball", name: "Volleyball" },
    { path: "sport/yoga", name: "Yoga" },
  ];

  const isAdmin = user?.role === "admin" || user?.role === "admin1";
  const adminLink = isAdmin
    ? user.role === "admin"
      ? "/admin/events"
      : "/admin1/events"
    : "/";

  // Validate token on mount (unchanged)
  useEffect(() => {
    const validateToken = async () => {
      if (!user) return;
      const endpoint =
        user.role === "admin" || user.role === "admin1"
          ? `/api/admins/validate-token`
          : `/api/students/validate-token`;
      try {
        const res = await axios.get(endpoint, { withCredentials: true });
        if (res.data.success) {
          dispatch(setUser(res.data.admin || res.data.student));
        } else {
          dispatch(setUser(null));
          toast.warn("Session expired. Please login again.");
        }
      } catch (error) {
        dispatch(setUser(null));
      }
    };
    validateToken();
    // eslint-disable-next-line
  }, []);

  // Logout handler (unchanged)
  const handleLogout = async () => {
    try {
      setLogoutLoading(true);
      const logoutEndpoint = isAdmin
        ? `/api/admins/logout`
        : `/api/students/logout`;

      await axios.get(logoutEndpoint, { withCredentials: true });
      dispatch(setUser(null));
      navigate("/");
    } catch (error) {
      console.error("Logout failed:", error);
      dispatch(setUser(null));
      navigate("/");
    } finally {
      setLogoutLoading(false);
      setShowProfile(false);
    }
  };

  return (
    <>
      {/* Profile Dialog */}
      {showProfile && (
        <ProfileDialog
          user={user}
          onClose={() => setShowProfile(false)}
          onLogout={handleLogout}
          loading={logoutLoading}
        />
      )}

      {/* Navbar */}
      <nav className="bg-[#900] text-white shadow-md relative">
        <div className="container mx-auto px-2 md:px-6 lg:px-8 flex flex-col md:flex-row md:items-center md:justify-between">
          {/* Top Row - Mobile */}
          <div className="w-full flex items-center justify-between md:hidden py-2">
            <Link to="/" className="text-xl font-bold tracking-wide">
              SPORTS BOARD
            </Link>
            <div className="flex items-center space-x-2">
              {user ? (
                <button
                  onClick={() => setShowProfile(true)}
                  className="w-8 h-8 rounded-full overflow-hidden border-2 border-white hover:ring-2 hover:ring-[#ffcccb] transition"
                  aria-label="Open Profile Dialog"
                >
                  {user.profilePhoto ? (
                    <img
                      src={user.profilePhoto}
                      alt="Profile"
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.src = "";
                        e.target.parentElement.classList.add("bg-white");
                      }}
                    />
                  ) : (
                    <div className="w-full h-full bg-white flex items-center justify-center">
                      <User className="w-4 h-4 text-[#900]" />
                    </div>
                  )}
                </button>
              ) : (
                <Link
                  to="/login"
                  className="bg-white text-[#900] px-3 py-1 rounded-md font-semibold hover:bg-[#ffcccb] hover:text-white transition text-sm"
                >
                  Login
                </Link>
              )}
              <button
                className="text-white"
                onClick={() => setMobileOpen(!mobileOpen)}
                aria-label="Toggle mobile menu"
              >
                {mobileOpen ? <X size={22} /> : <Menu size={22} />}
              </button>
            </div>
          </div>

          {/* Full Row - Desktop/Laptop */}
          <div className="hidden md:flex items-center justify-between w-full py-2">
            {/* Logo */}
            <Link
              to="/"
              className="text-2xl font-bold text-white whitespace-nowrap mr-8 tracking-wide"
              style={{ letterSpacing: "0.04em" }}
            >
              SPORTS BOARD
            </Link>

            {/* Nav Links */}
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-[17px] font-medium max-w-full">
              <Link to="/" className="hover:text-[#ffcccb] whitespace-nowrap px-2 py-1 rounded transition-colors duration-150 ">Home</Link>
              <Link to="/facilities" className="hover:text-[#ffcccb] whitespace-nowrap px-2 py-1 rounded transition-colors duration-150">Facilities</Link>
              {/* Sports Dropdown */}
              <div className="relative whitespace-nowrap">
                <button
                  onClick={() => setShowDropdown(!showDropdown)}
                  className="flex items-center hover:text-[#ffcccb] px-2 py-1 rounded transition-colors duration-150"
                >
                  Sports {showDropdown ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                </button>
                {showDropdown && (
                  <div
                    id="sports-dropdown"
                    className="absolute top-full left-0 mt-1 w-44 bg-white text-[#900] shadow-lg rounded z-50 border border-[#fcdcdc] animate-fadeIn"
                  >
                    {sports.map((sport) => (
                      <Link
                        key={sport.path}
                        to={sport.path}
                        className="block px-4 py-2 hover:bg-[#fcdcdc] rounded transition"
                        onClick={() => setShowDropdown(false)}
                      >
                        {sport.name}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
              <Link to="/faculty" className="hover:text-[#ffcccb] whitespace-nowrap px-2 py-1 rounded transition-colors duration-150">Faculty</Link>
              {/* <Link to="/achievements" className="hover:text-[#ffcccb] whitespace-nowrap px-2 py-1 rounded transition-colors duration-150">Achievements</Link> */}
              <Link to="/gallery" className="hover:text-[#ffcccb] whitespace-nowrap px-2 py-1 rounded transition-colors duration-150">Gallery</Link>
              <Link to="/contact" className="hover:text-[#ffcccb] whitespace-nowrap px-2 py-1 rounded transition-colors duration-150">Contact Us</Link>
              {isAdmin && (
                <>
                  <Link to={adminLink} className="hover:text-[#ffcccb] whitespace-nowrap px-2 py-1 rounded transition-colors duration-150">Manage Events</Link>
                  <Link to={user?.role === "admin" ? "/admin/certify" : "/admin1/certify"} className="hover:text-[#ffcccb] whitespace-nowrap px-2 py-1 rounded transition-colors duration-150">Certificates</Link>
                </>
              )}
              {user?.role === "student" && (
                <>
                  <Link to="/events" className="hover:text-[#ffcccb] whitespace-nowrap px-2 py-1 rounded transition-colors duration-150">Events</Link>
                  <Link to="/certificates" className="hover:text-[#ffcccb] whitespace-nowrap px-2 py-1 rounded transition-colors duration-150">Certificates</Link>
                </>
              )}
            </div>

            {/* Desktop Profile/Login */}
            <div className="flex items-center space-x-3 ml-6">
              {user ? (
                <button
                  onClick={() => setShowProfile(true)}
                  className="w-10 h-10 rounded-full overflow-hidden border-2 border-white hover:ring-2 hover:ring-[#ffcccb] transition"
                  aria-label="Open Profile Dialog"
                >
                  {user.profilePhoto ? (
                    <img
                      src={user.profilePhoto}
                      alt="Profile"
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.src = "";
                        e.target.parentElement.classList.add("bg-white");
                      }}
                    />
                  ) : (
                    <div className="w-full h-full bg-white flex items-center justify-center">
                      <User className="w-5 h-5 text-[#900]" />
                    </div>
                  )}
                </button>
              ) : (
                <Link
                  to="/login"
                  className="bg-white text-[#900] px-5 py-2 rounded-md font-semibold hover:bg-[#ffcccb] hover:text-white transition whitespace-nowrap"
                >
                  Login
                </Link>
              )}
            </div>
          </div>
        </div>

        {/* Mobile Sidebar Overlay */}
        {mobileOpen && (
          <div>
            {/* Blurred Background Overlay */}
            <div
              className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm transition-opacity duration-300"
              onClick={() => setMobileOpen(false)}
              aria-label="Close mobile menu"
            />
            {/* Sidebar */}
            <aside
              className="fixed top-0 left-0 h-full w-72 max-w-[80vw] bg-white text-[#900] z-50 shadow-lg transition-transform duration-300 transform translate-x-0 border-r border-[#fcdcdc]"
              style={{ boxShadow: "0 8px 32px 0 rgba(31, 38, 135, 0.17)" }}
            >
              <div className="flex items-center justify-between px-4 py-3 border-b border-[#fcdcdc]">
                <Link to="/" className="text-xl font-bold tracking-wide" onClick={() => setMobileOpen(false)}>
                  SPORTS BOARD
                </Link>
                <button
                  className="text-[#900] hover:bg-[#fcdcdc] rounded-full p-1 transition"
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close menu"
                >
                  <X size={24} />
                </button>
              </div>
              <nav className="px-4 py-4 space-y-3 text-[16px] font-medium">
                <Link to="/" className="block rounded px-2 py-1 hover:bg-[#fcdcdc]" onClick={() => setMobileOpen(false)}>Home</Link>
                <Link to="/facilities" className="block rounded px-2 py-1 hover:bg-[#fcdcdc]" onClick={() => setMobileOpen(false)}>Facilities</Link>
                <div className="relative">
                  <button
                    onClick={() => setMobileSportsOpen(!mobileSportsOpen)}
                    className="w-full text-left font-medium flex items-center justify-between rounded px-2 py-1 hover:bg-[#fcdcdc] transition"
                  >
                    Sports {mobileSportsOpen ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                  </button>

                  {mobileSportsOpen && (
                    <div className="absolute top-10 right-0 w-52 bg-white border border-[#fcdcdc] rounded-md shadow-md z-50 text-[#900]">
                      {sports.map((sport) => (
                        <Link
                          key={sport.path}
                          to={sport.path}
                          className="block px-3 py-2 hover:bg-[#ffeaea] rounded transition"
                          onClick={() => {
                            setMobileSportsOpen(false);
                            setMobileOpen(false);
                          }}
                        >
                          {sport.name}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>

                <Link to="/faculty" className="block rounded px-2 py-1 hover:bg-[#fcdcdc]" onClick={() => setMobileOpen(false)}>Faculty</Link>
                {/* <Link to="/achievements" className="block rounded px-2 py-1 hover:bg-[#fcdcdc]" onClick={() => setMobileOpen(false)}>Achievements</Link> */}
                <Link to="/gallery" className="block rounded px-2 py-1 hover:bg-[#fcdcdc]" onClick={() => setMobileOpen(false)}>Gallery</Link>
                <Link to="/contact" className="block rounded px-2 py-1 hover:bg-[#fcdcdc]" onClick={() => setMobileOpen(false)}>Contact Us</Link>
                {isAdmin && (
                  <>
                    <Link to={adminLink} className="block rounded px-2 py-1 hover:bg-[#fcdcdc]" onClick={() => setMobileOpen(false)}>
                      Manage Events
                    </Link>
                    <Link to={user?.role === "admin" ? "/admin/certify" : "/admin1/certify"} className="block rounded px-2 py-1 hover:bg-[#fcdcdc]" onClick={() => setMobileOpen(false)}>
                      Certificates
                    </Link>
                  </>
                )}
                {user?.role === "student" && (
                  <>
                    <Link to="/events" className="block rounded px-2 py-1 hover:bg-[#fcdcdc]" onClick={() => setMobileOpen(false)}>Events</Link>
                    <Link to="/certificates" className="block rounded px-2 py-1 hover:bg-[#fcdcdc]" onClick={() => setMobileOpen(false)}>Certificates</Link>
                  </>
                )}
                {!user && (
                  <Link to="/login" className="block rounded px-2 py-1 hover:bg-[#fcdcdc]" onClick={() => setMobileOpen(false)}>Login</Link>
                )}
                {user && (
                  <button
                    className="block text-left w-full rounded px-2 py-1 hover:bg-[#fcdcdc]"
                    onClick={() => {
                      setShowProfile(true);
                      setMobileOpen(false);
                    }}
                  >
                    My Profile
                  </button>
                )}
              </nav>
            </aside>
          </div>
        )}
      </nav>

      {/* Optional: Custom fadeIn animation for dropdowns */}
      <style>
        {`
          @media (min-width: 768px) {
            nav .flex.flex-wrap {
              flex-wrap: wrap;
              gap: 0.75rem 1rem;
            }
          }
          .animate-fadeIn {
            animation: fadeIn 0.18s ease;
          }
          @keyframes fadeIn {
            from { opacity: 0; transform: translateY(8px);}
            to { opacity: 1; transform: translateY(0);}
          }
        `}
      </style>
    </>
  );
}
