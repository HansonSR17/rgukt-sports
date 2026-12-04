// src/pages/sports/SportPage.jsx
import { useParams, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import React, { useState, useEffect } from "react";
import axios from "axios";
import {
  ChevronLeft,
  ChevronRight,
  Trophy,
  Calendar,
  ChevronRight as ChevronRightIcon,
  MapPin,
  Home,
  Frown,
  ImageOff,
} from "lucide-react";
import NotFound from "../NotFound";// ✅ Make sure this path is correct

// Allowed sport list
const allowedSports = [
  "archery",
  "badminton",
  "basketball",
  "cricket",
  "yoga",
  "kabaddi",
  "softball",
  "volleyball",
  "fencing",
  "football"
];

// Dummy achievements (can stay as-is)
const achievements = [
  {
    year: "2023",
    title: "National Kabaddi Championship Winners",
    description: "Team secured first place in the national championship",
    image:
      "https://tse2.mm.bing.net/th/id/OIP.F6oBz-Qp0LsNFuu4rIXQQAHaEK?pid=Api&P=0&h=180",
  },
  {
    year: "2022",
    title: "Pro Kabaddi League Champions",
    description: "Outstanding performance throughout the season",
    image:
      "https://images.unsplash.com/photo-1582630699451-bdb31e2d235b?auto=format&fit=crop&q=80&w=800",
  },
  {
    year: "2021",
    title: "Inter-University Kabaddi Tournament",
    description: "Champions of the prestigious tournament",
    image:
      "https://images.unsplash.com/photo-1582630699466-ab6c0f927b8b?auto=format&fit=crop&q=80&w=800",
  },
];

// fallback image
const fallbackImage = {
  image:
    "https://img.freepik.com/premium-vector/default-image-icon-vector-missing-picture-page-for-website-design-or-mobile-app-no-photo-available_87543-11093.jpg",
  isFallback: true,
};

function SportPage() {
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);

  const { sport: sportParam } = useParams();
  const sport = sportParam?.charAt(0).toUpperCase() + sportParam?.slice(1).toLowerCase();
  const sportKey = sportParam?.toLowerCase();

  // ✅ If sport is not valid, render NotFound
  if (!allowedSports.includes(sportKey)) {
    return <NotFound />;
  }

  const [galleryImages, setGalleryImages] = useState([fallbackImage]);
  const [currentImage, setCurrentImage] = useState(0);
  const [events, setEvents] = useState([]);
  const [loadingEvents, setLoadingEvents] = useState(true);
  const [eventsError, setEventsError] = useState(null);
  const [imageError, setImageError] = useState(null);

  useEffect(() => {
    const fetchGallery = async () => {
      try {
        const res = await axios.get(`/api/images/${sportKey}`);
        if (res.data.success && res.data.images.length > 0) {
          setGalleryImages(res.data.images);
          setImageError(null);
        } else {
          setGalleryImages([fallbackImage]);
          setImageError("No images found for this sport");
        }
      } catch {
        setGalleryImages([fallbackImage]);
        setImageError("No gallery images");
      }
      setCurrentImage(0);
    };
    fetchGallery();
  }, [sportKey]);

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const res = await axios.get(`/api/events/${sportKey}`, {
          withCredentials: true,
        });
        if (res.data.success) {
          setEvents(res.data.events);
          setEventsError(null);
        } else {
          setEvents([]);
          setEventsError("No events found for this sport");
        }
      } catch (err) {
        setEvents([]);
        if (err.response?.status === 404) {
          setEventsError("No events scheduled yet");
        } else {
          setEventsError("Failed to load events");
        }
      } finally {
        setLoadingEvents(false);
      }
    };
    fetchEvents();
  }, [sportKey]);

  const nextImage = () => setCurrentImage((p) => (p + 1) % galleryImages.length);
  const prevImage = () =>
    setCurrentImage((p) => (p - 1 + galleryImages.length) % galleryImages.length);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Breadcrumb */}
      <div className="max-w-7xl mx-auto px-6 py-3 flex items-center text-base border-b border-gray-200">
        <a
          href="/"
          className="text-[#900] hover:text-[#700] font-medium transition-colors"
        >
          Physical Education
        </a>
        <ChevronRightIcon className="w-5 h-5 mx-2 text-gray-500" />
        <span className="font-semibold text-lg text-gray-800">{sport}</span>
      </div>

      {/* Gallery */}
      <section className="py-8 px-4">
        <h2 className="text-4xl font-bold text-center text-[#900] mb-6">
          {sport} Gallery
        </h2>

        <div className="relative max-w-6xl mx-auto">
          <div
            className={`h-[500px] overflow-hidden rounded-lg shadow-xl ${galleryImages[currentImage]?.isFallback ? 'bg-gray-200' : ''
              } cursor-pointer`}
            onClick={() => navigate("/gallery")}
          >
            <img
              src={galleryImages[currentImage].image}
              alt={`Slide ${currentImage + 1}`}
              className={`w-full h-full object-cover object-center transition-transform duration-500 ${galleryImages[currentImage]?.isFallback ? 'grayscale' : ''
                }`}
            />
          </div>

          {imageError && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/30">
              <div className="bg-white/90 p-4 rounded-lg flex items-center gap-2">
                <ImageOff className="w-5 h-5 text-gray-700" />
                <span className="text-gray-700">{imageError}</span>
              </div>
            </div>
          )}

          {galleryImages.length > 1 && (
            <>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  prevImage();
                }}
                className="absolute left-4 top-1/2 -translate-y-1/2 bg-white/80 p-3 rounded-full shadow-lg hover:bg-white transition-colors"
                aria-label="Previous image"
              >
                <ChevronLeft className="w-7 h-7 text-[#900]" />
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  nextImage();
                }}
                className="absolute right-4 top-1/2 -translate-y-1/2 bg-white/80 p-3 rounded-full shadow-lg hover:bg-white transition-colors"
                aria-label="Next image"
              >
                <ChevronRight className="w-7 h-7 text-[#900]" />
              </button>
            </>
          )}

          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
            {galleryImages.map((_, idx) => (
              <button
                key={idx}
                onClick={(e) => {
                  e.stopPropagation();
                  setCurrentImage(idx);
                }}
                className={`w-3 h-3 rounded-full ${currentImage === idx
                  ? "bg-[#900]"
                  : "bg-white/80 hover:bg-white"
                  }`}
                aria-label={`Go to image ${idx + 1}`}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Tournament Events for Students */}
      {user?.role === "student" && (
        <section className="py-8 px-4 bg-white border-t border-b border-gray-200">
          <div className="max-w-4xl mx-auto">
            <h2 className="text-4xl font-bold text-center mb-8 text-[#900] flex items-center justify-center gap-2">
              <Calendar className="w-8 h-8" />
              Tournament Calendar
            </h2>

            {loadingEvents ? (
              <div className="text-center py-8">
                <p>Loading events...</p>
              </div>
            ) : eventsError ? (
              <div className="text-center py-8 flex flex-col items-center text-gray-600">
                <Frown className="w-10 h-10 mb-3 text-gray-400" />
                <p className="text-lg">{eventsError}</p>
                <p className="text-sm mt-2">Check back later for updates!</p>
              </div>
            ) : events.length === 0 ? (
              <div className="text-center py-8 flex flex-col items-center text-gray-600">
                <Frown className="w-10 h-10 mb-3 text-gray-400" />
                <p className="text-lg">No upcoming events scheduled</p>
                <p className="text-sm mt-2">We'll update soon!</p>
              </div>
            ) : (
              <div className="grid gap-4">
                {events.map((event) => (
                  <div
                    key={event._id}
                    className="bg-gradient-to-r from-gray-50 to-white p-6 rounded-lg shadow-md hover:shadow-xl transition-all transform hover:-translate-y-1 cursor-pointer border-l-4 border-[#900]"
                    onClick={() => navigate("/events")}
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="text-xl font-semibold text-[#900]">
                          {event.eventName}
                        </h3>
                        <div className="flex items-center text-gray-600 mt-2">
                          <Calendar className="w-4 h-4 inline mr-2" />
                          {new Date(event.expiryDate).toLocaleDateString("en-US", {
                            year: "numeric",
                            month: "long",
                            day: "numeric",
                          })}
                          <span className="mx-2">•</span>
                          <MapPin className="w-4 h-4 inline mr-2" />
                          {event.venue}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {event.eventType === "Home" && (
                          <span className="flex items-center gap-1 text-xs font-medium px-3 py-1 bg-green-100 text-green-800 rounded-full">
                            <Home className="w-3 h-3" />
                            Home
                          </span>
                        )}
                        <span
                          className={`text-xs font-medium px-3 py-1 rounded-full ${event.eventType === "All-India"
                            ? "bg-blue-100 text-blue-800"
                            : event.eventType === "International"
                              ? "bg-purple-100 text-purple-800"
                              : "bg-amber-100 text-amber-800"
                            }`}
                        >
                          {event.eventType}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* Achievements Section */}
      <section className="py-8 px-4 bg-white">
        <h2 className="text-4xl font-bold text-center text-[#900] mb-6">
          Our Achievements
        </h2>
        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-6">
          {achievements.map((ach, idx) => (
            <div
              key={idx}
              className="bg-gradient-to-r from-gray-50 to-white p-6 rounded-lg shadow-md hover:shadow-xl transition-all transform hover:-translate-y-1"
            >
              <img
                src={ach.image}
                alt={ach.title}
                className="w-full h-40 object-cover rounded-lg mb-4"
              />
              <h3 className="text-lg font-semibold text-[#900]">
                {ach.title}
              </h3>
              <p className="text-gray-600 mt-2">{ach.description}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

export default SportPage;
