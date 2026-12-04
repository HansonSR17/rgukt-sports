import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Trophy, Calendar, Medal, School, ChevronRight as ChevronRightIcon } from 'lucide-react';
import { Navigation } from './src/components/Navigation';
import { Footer } from './src/components/Footer';

const tournaments = [
  {
    id: "t1",
    name: "National University Games 2024",
    date: "2024-03-15",
    participants: [
      { name: "John Doe", weapon: "Foil" },
      { name: "Jane Smith", weapon: "Épée" }
    ],
    faculty: ["Dr. Robert Wilson", "Prof. Sarah Parker"]
  },
  {
    id: "t2",
    name: "State Championships 2024",
    date: "2024-04-20",
    participants: [
      { name: "Mike Johnson", weapon: "Sabre" },
      { name: "Emily Brown", weapon: "Foil" }
    ],
    faculty: ["Prof. James Anderson"]
  }
];

const teamDetails = [
  {
    teamName: "Team A",
    description: "The men's volleyball team with exceptional skills in power and defense strategies.",
    keyPlayers: ["John Doe (Captain)", "Michael Smith", "Edward Williams"],
    achievements: ["Champion - National League 2023", "Runner-up - State Championship 2022"]
  }
];

const galleryImages = [
  "https://images.unsplash.com/photo-1566796201787-b088b10c194c?auto=format&fit=crop&q=80&w=1200"
];

const achievements = [
  {
    year: "2023",
    title: "Gold Medal - National University Games",
    description: "Team secured first place in the national championship",
    image: "https://images.unsplash.com/photo-1566796201787-b088b10c194c?auto=format&fit=crop&q=80&w=800"
  }
];

function Fencing() {
  const [currentImage, setCurrentImage] = useState(0);
  const [selectedTournament, setSelectedTournament] = useState(null);
  const [selectedTeam, setSelectedTeam] = useState(null);

  const nextImage = () => {
    setCurrentImage((prev) => (prev + 1) % galleryImages.length);
  };

  const prevImage = () => {
    setCurrentImage((prev) => (prev - 1 + galleryImages.length) % galleryImages.length);
  };

  return (
    <div className="min-h-screen bg-gray-50">
   
      <Navigation />

      {/* Breadcrumb Navigation */}
      <div className="max-w-7xl mx-auto px-4 py-4 flex items-center text-sm">
        <a href="/" className="text-[#900] hover:text-[#700] transition-colors">Physical Education</a>
        <ChevronRightIcon className="w-4 h-4 mx-2 text-gray-500" />
        <span className="text-gray-600 font-medium">Fencing</span>
      </div>

      {/* Gallery Section */}
      <section className="py-12 px-4">
        <h2 className="text-3xl font-bold text-center mb-8 text-[#900]">
          Fencing Gallery
        </h2>
        <div className="relative max-w-4xl mx-auto">
          <div className="overflow-hidden rounded-lg shadow-xl">
            <img
              src={galleryImages[currentImage]}
              alt={`Fencing ${currentImage + 1}`}
              className="w-full h-full object-cover transform transition-transform duration-500"
            />
          </div>
          <button
            onClick={prevImage}
            className="absolute left-2 top-1/2 -translate-y-1/2 bg-white/80 p-2 rounded-full shadow-lg hover:bg-white transition-colors"
          >
            <ChevronLeft className="w-6 h-6 text-[#900]" />
          </button>
          <button
            onClick={nextImage}
            className="absolute right-2 top-1/2 -translate-y-1/2 bg-white/80 p-2 rounded-full shadow-lg hover:bg-white transition-colors"
          >
            <ChevronRight className="w-6 h-6 text-[#900]" />
          </button>
        </div>
      </section>

      {/* Tournament Calendar Section */}
      <section className="py-12 px-4 bg-white">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-8 text-[#900] flex items-center justify-center gap-2">
            <Calendar className="w-8 h-8" />
            Tournament Calendar
          </h2>
          <div className="grid gap-6">
            {tournaments.map((tournament) => (
              <div
                key={tournament.id}
                className="bg-gradient-to-r from-gray-50 to-white p-6 rounded-lg shadow-md hover:shadow-xl transition-all transform hover:-translate-y-1 cursor-pointer border-l-4 border-[#900]"
                onClick={() => setSelectedTournament(tournament)}
              >
                <h3 className="text-xl font-semibold text-[#900]">{tournament.name}</h3>
                <p className="text-gray-600 mt-2">
                  <Calendar className="w-4 h-4 inline mr-2" />
                  {new Date(tournament.date).toLocaleDateString('en-US')}
                </p>
              </div>
            ))}
          </div>

          {/* Tournament Details Modal */}
          {selectedTournament && (
            <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
              <div className="bg-white rounded-lg p-8 max-w-2xl w-full">
                <h3 className="text-2xl font-bold mb-6 text-[#900] border-b-2 border-[#900] pb-2">
                  {selectedTournament.name}
                </h3>
                <button
                  onClick={() => setSelectedTournament(null)}
                  className="mt-6 bg-[#900] text-white px-6 py-2 rounded-lg hover:bg-[#700] transition-colors w-full"
                >
                  Close
                </button>
              </div>
            </div>
          )}
        </div>
      </section>

      <Footer />
    </div>
  );
}

export default Fencing;
