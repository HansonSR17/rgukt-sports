import React, { useState, useEffect, useRef } from "react";
import axios from "axios";
import { useSelector } from "react-redux";
import { Plus, X, ChevronLeft, ChevronRight, Trash2, ImagePlus } from "lucide-react";
import { ClipLoader } from "react-spinners";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

const fallbackBanners = [
    { image: "/banner-1.jpg", _id: "fallback-1", description: "" },
    { image: "/banner-2.jpg", _id: "fallback-2", description: "" }
];

export function BannerManager() {
    const { user } = useSelector((state) => state.auth);
    const [banners, setBanners] = useState([]);
    const [current, setCurrent] = useState(0);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [uploadFile, setUploadFile] = useState(null);
    const [uploadDesc, setUploadDesc] = useState("");
    const [uploading, setUploading] = useState(false);
    const [showDesc, setShowDesc] = useState(false);
    const [deleting, setDeleting] = useState(false);
    const [deleteTarget, setDeleteTarget] = useState(null);
    const intervalRef = useRef(null);
    const touchStartX = useRef(null);

    const fetchImages = async () => {
        setLoading(true);
        try {
            const res = await axios.get(`${API_BASE_URL}/api/images`, { withCredentials: true });
            setBanners(res.data.images.length ? res.data.images : fallbackBanners);
        } catch {
            setBanners(fallbackBanners);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchImages();
    }, []);

    useEffect(() => {
        if (banners.length === 0) return;
        intervalRef.current = setInterval(() => {
            setCurrent((prev) => (prev + 1) % banners.length);
        }, 5000);
        return () => clearInterval(intervalRef.current);
    }, [banners.length]);

    const goTo = (idx) => setCurrent(idx);
    const prevBanner = () => setCurrent((prev) => (prev - 1 + banners.length) % banners.length);
    const nextBanner = () => setCurrent((prev) => (prev + 1) % banners.length);

    const handleTouchStart = (e) => {
        touchStartX.current = e.touches[0].clientX;
    };
    const handleTouchEnd = (e) => {
        if (!touchStartX.current) return;
        const delta = e.changedTouches[0].clientX - touchStartX.current;
        if (delta > 40) prevBanner();
        else if (delta < -40) nextBanner();
        touchStartX.current = null;
    };

    const confirmDelete = (banner) => {
        setDeleteTarget(banner);
    };

    const handleDelete = async () => {
        if (!deleteTarget) return;
        setDeleting(true);
        try {
            await axios.delete(`${API_BASE_URL}/api/images/delete/${deleteTarget._id}`, {
                withCredentials: true,
            });
            setDeleteTarget(null);
            fetchImages();
        } catch {
            alert("Failed to delete image.");
        } finally {
            setDeleting(false);
        }
    };

    const handleUpload = (e) => {
        setUploadFile(e.target.files[0]);
        setShowModal(true);
    };

    const submitUpload = async () => {
        if (!uploadFile || !uploadDesc) return;
        setUploading(true);
        const formData = new FormData();
        formData.append("file", uploadFile);
        formData.append("description", uploadDesc);
        try {
            await axios.post(`${API_BASE_URL}/api/images/upload`, formData, {
                headers: { "Content-Type": "multipart/form-data" },
                withCredentials: true,
            });
            setShowModal(false);
            setUploadFile(null);
            setUploadDesc("");
            fetchImages();
        } catch {
            alert("Upload failed.");
        } finally {
            setUploading(false);
        }
    };

    const handleDescToggle = () => {
        if (window.innerWidth < 640) setShowDesc((v) => !v);
    };

    return (
        <div
            className="relative w-full h-full overflow-hidden bg-gray-100 group z-0"
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
        >
            {loading && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/10 z-20">
                    <ClipLoader color="#900" size={40} />
                </div>
            )}

            {banners.map((banner, idx) => (
                <div
                    key={banner._id}
                    className={`absolute inset-0 transition-opacity duration-700 ease-in-out ${idx === current ? "opacity-100 z-10" : "opacity-0 z-0"
                        }`}
                >
                    <img
                        src={banner.image}
                        alt={`Banner ${idx + 1}`}
                        className="w-full h-full object-cover object-center brightness-90 select-none"
                        draggable={false}
                        onClick={handleDescToggle}
                    />
                    <div className="absolute inset-0 bg-gradient-to-tr from-black/60 via-black/30 to-transparent flex flex-col items-center justify-center px-2 pointer-events-none">
                        <div className="text-center">
                            <h2 className="text-lg sm:text-2xl md:text-3xl font-extrabold text-white mb-1 drop-shadow-lg tracking-tight">
                                Excellence in Sports
                            </h2>
                            <p className="text-xs sm:text-base md:text-lg text-white/80 font-medium mb-1">
                                Nurturing Champions, Building Character
                            </p>
                        </div>
                    </div>
                    {user?.role === "admin1" && !banner._id.startsWith("fallback") && (
                        <button
                            onClick={() => confirmDelete(banner)}
                            className="absolute top-3 right-3 bg-red-600/90 hover:bg-red-700 text-white p-2 rounded-full shadow-lg transition"
                            title="Delete this banner"
                        >
                            <Trash2 className="w-4 h-4" />
                        </button>
                    )}
                </div>
            ))}

            {banners.length > 1 && (
                <>
                    <button
                        onClick={prevBanner}
                        className="hidden sm:flex absolute left-2 top-1/2 -translate-y-1/2 bg-black/40 hover:bg-black/70 text-white rounded-full p-2 z-20"
                        aria-label="Previous"
                    >
                        <ChevronLeft className="w-5 h-5" />
                    </button>
                    <button
                        onClick={nextBanner}
                        className="hidden sm:flex absolute right-2 top-1/2 -translate-y-1/2 bg-black/40 hover:bg-black/70 text-white rounded-full p-2 z-20"
                        aria-label="Next"
                    >
                        <ChevronRight className="w-5 h-5" />
                    </button>
                </>
            )}

            <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex gap-1 z-20">
                {banners.map((_, idx) => (
                    <button
                        key={idx}
                        onClick={() => goTo(idx)}
                        className={`w-2.5 h-2.5 rounded-full border border-white ${idx === current ? "bg-[#900] scale-110" : "bg-white/60"
                            } transition-all duration-300 shadow`}
                        aria-label={`Go to slide ${idx + 1}`}
                    />
                ))}
            </div>

            {user?.role === "admin1" && (

                <label
                    className="absolute bottom-4 right-4 z-30 flex items-center gap-2 rounded-full px-5 py-2 sm:px-6 sm:py-2.5 text-white text-sm font-semibold cursor-pointer
             bg-[rgba(16,185,129,0.25)] backdrop-blur-md border border-emerald-400/50
             shadow-[0_4px_30px_rgba(0,0,0,0.1)] ring-1 ring-inset ring-white/10
             hover:shadow-[0_0_20px_2px_rgba(52,211,153,0.6)]
             hover:bg-emerald-600 hover:border-emerald-500
             transition-all duration-300"
                >
                    <ImagePlus className="w-5 h-5 text-white drop-shadow-sm" />
                    <span className="hidden sm:inline-block tracking-wide">Add Image</span>
                    <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={handleUpload}
                    />
                </label>
            )}

            {banners[current]?.description && (
                <div
                    className={`absolute bottom-4 left-1/2 -translate-x-1/2 z-20 ${window.innerWidth < 640
                        ? showDesc
                            ? "opacity-100"
                            : "opacity-0 pointer-events-none"
                        : "opacity-0 group-hover:opacity-100"
                        } transition-opacity duration-300`}
                    style={{ pointerEvents: window.innerWidth < 640 ? "auto" : "none" }}
                >
                    <div className="bg-black/80 text-white px-4 py-2 rounded-full text-xs shadow-lg">
                        {banners[current].description}
                    </div>
                </div>
            )}

            {/* Upload Modal */}
            {showModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-xl p-6 w-[90vw] max-w-md">
                        <h3 className="font-bold text-xl text-[#900] mb-4">Upload Banner</h3>
                        <div className="mb-4">
                            <label className="block text-sm font-medium mb-1">Description</label>
                            <input
                                type="text"
                                className="w-full border rounded-lg px-3 py-2"
                                value={uploadDesc}
                                onChange={(e) => setUploadDesc(e.target.value)}
                                autoFocus
                            />
                        </div>
                        <div className="flex justify-between">
                            <button
                                onClick={() => setShowModal(false)}
                                className="px-4 py-2 rounded-lg bg-gray-200 hover:bg-gray-300"
                                disabled={uploading}
                            >
                                Cancel
                            </button>
                            <button
                                onClick={submitUpload}
                                className="px-4 py-2 rounded-lg bg-[#900] text-white hover:bg-[#b00] flex items-center gap-2"
                                disabled={uploading || !uploadDesc}
                            >
                                {uploading ? (
                                    <>
                                        <ClipLoader color="#fff" size={16} />
                                        Uploading...
                                    </>
                                ) : (
                                    "Upload"
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Custom Delete Confirmation Dialog */}
            {deleteTarget && (
                <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
                    <div className="bg-white rounded-lg p-6 shadow-lg w-[90vw] max-w-sm">
                        <h2 className="text-lg font-semibold text-[#900] mb-4">Delete Image?</h2>
                        <p className="text-sm text-gray-700 mb-4">
                            Do you want to delete this image:
                            <span className="font-semibold"> "{deleteTarget.description}"</span>?
                        </p>
                        <div className="flex justify-end gap-3">
                            <button
                                onClick={() => setDeleteTarget(null)}
                                className="px-4 py-1.5 rounded-md bg-gray-200 hover:bg-gray-300"
                                disabled={deleting}
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleDelete}
                                className="px-4 py-1.5 rounded-md bg-red-600 text-white hover:bg-red-700 flex items-center gap-2"
                                disabled={deleting}
                            >
                                {deleting ? <ClipLoader size={16} color="#fff" /> : <Trash2 className="w-4 h-4" />}
                                Delete
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
