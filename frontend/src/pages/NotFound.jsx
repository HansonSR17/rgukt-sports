// src/pages/NotFound.jsx
import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center text-center p-6">
      <h1 className="text-4xl font-bold text-[#900]">404 - Page Not Found</h1>
      <p className="text-gray-700 mt-2">Sorry, the page you're looking for doesn't exist.</p>
      <Link to="/" className="mt-4 px-4 py-2 bg-[#900] text-white rounded hover:bg-[#b30000] transition">
        Go to Home
      </Link>
    </div>
  );
}
