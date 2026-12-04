import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Calendar, Bell, Clock, ExternalLink } from "lucide-react";
import { BannerManager } from "./BannerManager";
import { useSelector } from "react-redux";
import axios from "axios";

const newsUpdates = [
  {
    id: 1,
    title: "National Sports Meet 2024 Registration Open",
    date: "2024-03-10",
    description:
      "Register now for the upcoming National Sports Meet. Multiple sports categories available.",
  },
  {
    id: 2,
    title: "New Sports Complex Inauguration",
    date: "2024-03-15",
    description:
      "State-of-the-art sports complex to be inaugurated by the Sports Minister.",
  },
  {
    id: 3,
    title: "Sports Achievement Awards Ceremony",
    date: "2024-03-20",
    description: "Annual ceremony to recognize outstanding sports achievements.",
  },
];

function Home() {
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const [upcomingEvents, setUpcomingEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const res = await axios.get(`/api/events/`, {

        });
        if (res.data.success) {
          setUpcomingEvents(res.data.events);
        } else {
          throw new Error(res.data.message || "Failed to fetch events");
        }
      } catch (err) {
        setError(err.response?.data?.message || err.message || "Failed to load events");
      } finally {
        setLoading(false);
      }
    };
    fetchEvents();
  }, []);

  const handleEventClick = () => {
    navigate("/events");
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Banner */}
      <div className="h-[180px] sm:h-[280px] md:h-[400px] lg:h-[500px]">
        <BannerManager />
      </div>

      {/* Mission and Vision */}
      <section className="py-8 md:py-16 bg-white">
        <div className="max-w-4xl mx-auto px-4">
          <h2 className="text-xl md:text-3xl font-bold text-center mb-4 md:mb-8 text-[#900]">
            Our Mission
          </h2>
          <div className="text-center text-gray-700 space-y-4 text-sm md:text-base">
            <p>
              The Department of Physical Education at RGUKT-AP is dedicated to promoting excellence in sports and physical fitness.
              We aim to develop well-rounded individuals through comprehensive sports education and training programs.
            </p>
            <p>
              Our focus extends beyond athletic achievement to character building, leadership development, and the promotion of
              a healthy lifestyle among our students.
            </p>
          </div>
        </div>
      </section>

      {/* News & Updates */}
      <section className="py-8 md:py-16 bg-gray-50">
        <div className="max-w-6xl mx-auto px-4">
          <h2 className="text-xl md:text-3xl font-bold text-center mb-6 md:mb-12 text-[#900]">
            News & Updates
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-8">
            {newsUpdates.map((news) => (
              <div key={news.id} className="bg-white rounded-lg shadow-md hover:shadow-xl transition-shadow p-4 md:p-6">
                <div className="flex items-start gap-3">
                  <Bell className="w-5 h-5 md:w-6 md:h-6 text-[#900] flex-shrink-0 mt-1" />
                  <div>
                    <h3 className="font-semibold text-base md:text-lg text-[#900] mb-2">
                      {news.title}
                    </h3>
                    <p className="text-xs md:text-sm text-gray-600 mb-2 flex items-center">
                      <Calendar className="w-3 h-3 md:w-4 md:h-4 mr-1 md:mr-2" />
                      {new Date(news.date).toLocaleDateString("en-US", {
                        year: "numeric",
                        month: "short",
                        day: "numeric",
                      })}
                    </p>
                    <p className="text-gray-700 text-sm">{news.description}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Upcoming Events - Only for Students */}
      {user?.role === "student" && (
        <section className="py-8 md:py-16 bg-white">
          <div className="max-w-4xl mx-auto px-4">
            <h2 className="text-xl md:text-3xl font-bold text-center mb-6 md:mb-12 text-[#900]">
              Upcoming Events
            </h2>
            {loading ? (
              <div className="text-center py-8">Loading events...</div>
            ) : error ? (
              <div className="text-center text-red-500 py-8">{error}</div>
            ) : upcomingEvents.length === 0 ? (
              <div className="text-center text-gray-500 py-8">No upcoming events scheduled</div>
            ) : (
              <div className="space-y-4 md:space-y-6">
                {upcomingEvents.map((event) => (
                  <div
                    key={event._id}
                    className="bg-gray-50 rounded-lg p-4 md:p-6 hover:shadow-md transition-shadow cursor-pointer"
                    onClick={handleEventClick}
                  >
                    <div className="flex items-center gap-3">
                      <Clock className="w-6 h-6 md:w-8 md:h-8 text-[#900]" />
                      <div>
                        <h3 className="font-semibold text-base md:text-lg text-[#900]">
                          {event.eventName}
                        </h3>
                        <p className="text-gray-600 mt-1 text-sm">
                          <span className="font-medium">Date:</span>{" "}
                          {new Date(event.expiryDate).toLocaleDateString("en-US", {
                            year: "numeric",
                            month: "short",
                            day: "numeric",
                          })}
                        </p>
                        <p className="text-gray-600 text-sm">
                          <span className="font-medium">Venue:</span> {event.venue}
                        </p>
                        <p className="text-gray-600 text-sm">
                          <span className="font-medium">Sport:</span> {event.sport}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* Quick Links */}
      <section className="py-8 md:py-16 bg-gray-50">
        <div className="max-w-4xl mx-auto px-4">
          <h2 className="text-xl md:text-3xl font-bold text-center mb-6 md:mb-8 text-[#900]">
            Quick Links
          </h2>
          <div className="flex flex-col md:grid md:grid-cols-3 gap-6">
            <div className="space-y-2 md:space-y-3">
              <h3 className="font-semibold text-base md:text-lg text-[#900] mb-2 md:mb-4">
                Sports
              </h3>
              <Link to="/Fencing" className="flex items-center text-gray-700 hover:text-[#900]">
                <ExternalLink className="w-4 h-4 mr-2" /> Fencing
              </Link>
              <Link to="/volleyball" className="flex items-center text-gray-700 hover:text-[#900]">
                <ExternalLink className="w-4 h-4 mr-2" /> Volleyball
              </Link>
              <Link to="/basketball" className="flex items-center text-gray-700 hover:text-[#900]">
                <ExternalLink className="w-4 h-4 mr-2" /> Basketball
              </Link>
            </div>
            <div className="space-y-2 md:space-y-3">
              <h3 className="font-semibold text-base md:text-lg text-[#900] mb-2 md:mb-4">
                Resources
              </h3>
              <Link to="/facilities" className="flex items-center text-gray-700 hover:text-[#900]">
                <ExternalLink className="w-4 h-4 mr-2" /> Facilities
              </Link>
              <Link to="/faculty" className="flex items-center text-gray-700 hover:text-[#900]">
                <ExternalLink className="w-4 h-4 mr-2" /> Faculty
              </Link>
              <Link to="/achievements" className="flex items-center text-gray-700 hover:text-[#900]">
                <ExternalLink className="w-4 h-4 mr-2" /> Achievements
              </Link>
            </div>
            <div className="space-y-2 md:space-y-3">
              <h3 className="font-semibold text-base md:text-lg text-[#900] mb-2 md:mb-4">
                Student Zone
              </h3>
              <Link to="/register" className="flex items-center text-gray-700 hover:text-[#900]">
                <ExternalLink className="w-4 h-4 mr-2" /> Student Login
              </Link>
              <Link to="/gallery" className="flex items-center text-gray-700 hover:text-[#900]">
                <ExternalLink className="w-4 h-4 mr-2" /> Gallery
              </Link>
              <Link to="/contact" className="flex items-center text-gray-700 hover:text-[#900]">
                <ExternalLink className="w-4 h-4 mr-2" /> Contact Us
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export default Home;