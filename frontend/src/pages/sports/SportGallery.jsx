import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";
import { toast } from "react-toastify";

export function SportGallery() {
  const { sport } = useParams(); // grabs 'basketball' or 'kabaddi' from the route
  const [media, setMedia] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchSportImages = async () => {
    try {
      const res = await axios.get(`/api/images/sport/${sport}`);
      if (res.data.success) {
        setMedia(res.data.images);
      } else {
        setMedia([]);
        toast.info("No images found for this sport.", { position: "bottom-right" });
      }
    } catch (error) {
      toast.error("Failed to fetch images.", { position: "bottom-right" });
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSportImages();
  }, [sport]);

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-10 max-w-6xl mx-auto">
      <h1 className="text-4xl font-bold text-center text-[#900] capitalize mb-10">
        {sport} Gallery
      </h1>

      {loading ? (
        <p className="text-center text-gray-600">Loading...</p>
      ) : media.length > 0 ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {media.map((item) => (
            <div key={item._id} className="bg-white rounded-xl shadow-md overflow-hidden">
              <img
                src={item.image}
                alt={item.description}
                className="w-full h-60 object-cover"
              />
              <div className="p-4">
                <p className="text-gray-800 font-semibold">{item.description}</p>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-center text-gray-500 italic">No photos added yet for this sport.</p>
      )}
    </div>
  );
}
