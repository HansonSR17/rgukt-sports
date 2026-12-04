import React, { useEffect, useState, useRef } from "react";
import { useSelector } from "react-redux";
import axios from "axios";
import { toast } from "react-toastify";
import { Trash2, ChevronLeft, ChevronRight } from "lucide-react";

export function Gallery() {
  const { user } = useSelector((state) => state.auth);
  const [media, setMedia] = useState([]);
  const [selectedSport, setSelectedSport] = useState(null);
  const [newImage, setNewImage] = useState(null);
  const [description, setDescription] = useState("");
  const [uploading, setUploading] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const carouselRefs = useRef({});
  const autoScrollIntervals = useRef({});

  const allSports = [
    "Fencing",
    "Volleyball",
    "Basketball",
    "Softball",
    "Yoga",
    "Archery",
    "Badminton",
    "Football",
    "Cricket",
    "Kabaddi",
  ];

  const fetchMedia = async () => {
    try {
      const res = await axios.get(`/api/images/sports-images`);
      if (res.data.success) {
        setMedia(res.data.images.filter((item) => item.sport));
      }
    } catch (err) {
      console.error("Failed to fetch media", err);
    }
  };

  useEffect(() => {
    fetchMedia();
    return () => {
      // Clean up intervals on component unmount
      Object.values(autoScrollIntervals.current).forEach(interval => {
        clearInterval(interval);
      });
    };
  }, []);

  const handleUpload = async (sport) => {
    if (!newImage || !description) {
      toast.warning("Image and description are required.", { position: "bottom-left" });
      return;
    }
    const formData = new FormData();
    formData.append("description", description);
    formData.append("sport", sport);
    formData.append("file", newImage);

    try {
      setUploading(true);
      const res = await axios.post(`/api/images/upload`, formData, {
        withCredentials: true,
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });
      if (res.data.success) {
        toast.success("Image uploaded successfully!", { position: "bottom-left" });
        fetchMedia();
        setNewImage(null);
        setDescription("");
        setSelectedSport(null);
      }
    } catch (err) {
      toast.error("Upload failed.", { position: "bottom-left" });
    } finally {
      setUploading(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      setIsDeleting(true);
      await axios.delete(`/api/images/delete/${deleteTarget._id}`, { withCredentials: true, });
      toast.success("Image deleted", { position: "bottom-right" });
      fetchMedia();
      setDeleteTarget(null);
    } catch (err) {
      toast.error("Failed to delete image", { position: "bottom-right" });
    } finally {
      setIsDeleting(false);
    }
  };

  // Setup auto-scroll for a sport section
  const setupAutoScroll = (sport, itemsCount) => {
    if (itemsCount <= 3) return; // Only enable for sections with more than 3 images

    // Clear any existing interval for this sport
    if (autoScrollIntervals.current[sport]) {
      clearInterval(autoScrollIntervals.current[sport]);
    }

    autoScrollIntervals.current[sport] = setInterval(() => {
      if (carouselRefs.current[sport]) {
        const container = carouselRefs.current[sport];
        const scrollAmount = 320; // Width of one image card + gap

        if (container.scrollLeft + container.offsetWidth >= container.scrollWidth - 10) {
          // If at the end, scroll back to beginning
          container.scrollTo({ left: 0, behavior: 'smooth' });
        } else {
          // Otherwise scroll right by one card
          container.scrollBy({ left: scrollAmount, behavior: 'smooth' });
        }
      }
    }, 3000); // Scroll every 3 seconds
  };

  // Navigate carousel manually
  const navigateCarousel = (sport, direction) => {
    if (!carouselRefs.current[sport]) return;

    const container = carouselRefs.current[sport];
    const scrollAmount = 320; // Width of one image card + gap

    if (direction === 'left') {
      container.scrollBy({ left: -scrollAmount, behavior: 'smooth' });
    } else {
      container.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    }

    // Reset auto-scroll timer on manual navigation
    if (autoScrollIntervals.current[sport]) {
      clearInterval(autoScrollIntervals.current[sport]);
      setupAutoScroll(sport, media.filter((item) => item.sport === sport).length);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <main className="max-w-7xl mx-auto px-4 py-8">
        <h1 className="text-5xl font-bold text-center text-[#900] mb-8">
          Sports Gallery
        </h1>

        <div className="space-y-16">
          {allSports.map((sport) => {
            const sportItems = media.filter((item) => item.sport === sport);
            const itemsCount = sportItems.length;

            // Setup auto-scroll when component renders with items
            if (itemsCount > 3 && !autoScrollIntervals.current[sport]) {
              setTimeout(() => setupAutoScroll(sport, itemsCount), 100);
            }

            return (
              <section key={sport} id={sport.toLowerCase()} className="scroll-mt-16">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-3xl font-bold text-[#900] border-b-2 border-[#900] pb-2">
                    {sport}
                  </h2>
                  {user?.role === "admin" || user?.role === "admin1" ? (
                    <button
                      onClick={() => setSelectedSport(selectedSport === sport ? null : sport)}
                      className="bg-[#900] text-white px-4 py-2 rounded-md hover:bg-[#b30000]"
                    >
                      + Add Item
                    </button>
                  ) : null}
                </div>

                {selectedSport === sport && (
                  <div className="mb-6 p-4 bg-white shadow-md rounded-lg">
                    <div className="flex flex-col sm:flex-row items-center gap-4">
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => setNewImage(e.target.files[0])}
                      />
                      <input
                        type="text"
                        placeholder="Description"
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        className="border px-4 py-2 rounded w-full sm:w-1/2"
                      />
                      <button
                        onClick={() => handleUpload(sport)}
                        disabled={uploading}
                        className="bg-[#900] text-white px-4 py-2 rounded hover:bg-[#b30000]"
                      >
                        {uploading ? "Uploading..." : "Upload"}
                      </button>
                    </div>
                  </div>
                )}

                {sportItems.length > 0 ? (
                  <div className="relative">
                    {/* Left navigation arrow - only show if more than 3 items */}
                    {itemsCount > 3 && (
                      <button
                        onClick={() => navigateCarousel(sport, 'left')}
                        className="absolute left-0 top-1/2 transform -translate-y-1/2 z-10 bg-white/80 hover:bg-white p-2 rounded-full shadow-md transition-all duration-300 -translate-x-1/2"
                        aria-label="Previous images"
                      >
                        <ChevronLeft size={24} className="text-[#900]" />
                      </button>
                    )}

                    {/* Carousel container */}
                    <div
                      ref={el => carouselRefs.current[sport] = el}
                      className="flex overflow-x-auto scrollbar-hide scroll-smooth space-x-6 py-2"
                      style={{
                        scrollbarWidth: 'none',
                        msOverflowStyle: 'none',
                        WebkitOverflowScrolling: 'touch'
                      }}
                    >
                      {sportItems.map((item, idx) => (
                        <div
                          key={idx}
                          className="flex-shrink-0 w-72 bg-white rounded-xl shadow-lg overflow-hidden group cursor-pointer transform hover:-translate-y-1 transition-all duration-300 relative"
                          onClick={() => setSelectedSport(null)}
                        >
                          <div className="relative aspect-video">
                            <img
                              src={item.image || item.url}
                              alt={item.description || item.caption}
                              className="w-full h-full object-cover"
                            />
                            {(user?.role === "admin" || user?.role === "admin1") && (
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setDeleteTarget(item);
                                }}
                                className="absolute top-2 right-2 bg-white p-1 rounded-full shadow hover:bg-red-100 transition z-20"
                                title="Delete Image"
                              >
                                <Trash2 size={18} className="text-[#900]" />
                              </button>
                            )}
                            <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-40 transition-opacity duration-300 flex items-center justify-center">
                              <p className="text-white opacity-0 group-hover:opacity-100 transition-opacity duration-300 text-lg font-semibold text-center px-2">
                                {item.description || item.caption}
                              </p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Right navigation arrow - only show if more than 3 items */}
                    {itemsCount > 3 && (
                      <button
                        onClick={() => navigateCarousel(sport, 'right')}
                        className="absolute right-0 top-1/2 transform -translate-y-1/2 z-10 bg-white/80 hover:bg-white p-2 rounded-full shadow-md transition-all duration-300 translate-x-1/2"
                        aria-label="Next images"
                      >
                        <ChevronRight size={24} className="text-[#900]" />
                      </button>
                    )}
                  </div>
                ) : (
                  <p className="text-gray-500 italic">No photos added yet for this sport.</p>
                )}
              </section>
            );
          })}
        </div>
      </main>

      {/* Delete Confirmation Dialog */}
      {deleteTarget && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 px-4">
          <div className="bg-white p-6 rounded-xl max-w-sm w-full shadow-lg">
            <h3 className="text-lg font-semibold mb-4 text-[#900]">Delete Image</h3>
            <p className="mb-4">
              Are you sure you want to delete&nbsp;
              <span className="font-medium">
                "{deleteTarget.description || deleteTarget.caption}"?
              </span>
            </p>
            <div className="flex justify-end space-x-3">
              <button
                className="px-4 py-1 rounded border border-gray-300 hover:bg-gray-100"
                onClick={() => setDeleteTarget(null)}
                disabled={isDeleting}
              >
                Cancel
              </button>
              <button
                className="px-4 py-1 rounded bg-[#900] text-white hover:bg-[#700]"
                onClick={confirmDelete}
                disabled={isDeleting}
              >
                {isDeleting ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}