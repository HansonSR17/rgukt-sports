import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Trophy, Calendar, Medal, School, ChevronRight as ChevronRightIcon } from 'lucide-react';
import { Header } from '../../components/Header';
import { Navigation } from '../../components/Navigation';
import { Footer } from '../../components/Footer';

const tournaments = [
  {
    id: "t1",
    name: "National University Games 2024",
    date: "2024-03-15",
    participants: [
      {
        name: "Team A",
        weapon: "Foil Team",
        description: "Elite fencing team specializing in foil and sabre techniques with a strong defensive approach.",
        keyPlayers: ["John Doe (Captain)", "Michael Smith", "Edward Williams"],
        achievements: ["Champion - National League 2023", "Runner-up - State Championship 2022"]
      },
      {
        name: "Team B",
        weapon: "Épée Team",
        description: "Dynamic fencing team known for épée mastery and tactical excellence.",
        keyPlayers: ["Emily Brown (Captain)", "Sophia Davis", "Jessica Miller"],
        achievements: ["Winner - Regional Tournament 2023", "Semifinalist - Nationals 2022"]
      },
      {
        name: "Team C",
        weapon: "Foil Team",
        description: "Specialized foil team known for aggressive attacking style and precise technique.",
        keyPlayers: ["Alex Chen (Captain)", "Marcus Wong", "David Park"],
        achievements: ["Gold Medal - Regional Championships 2023", "Best Team Performance - University Games 2022"]
      }
    ],
    faculty: ["Coach Robert Wilson", "Coach Sarah Parker"],
    performanceHistory: [
      { year: "2023", result: "Champion" },
      { year: "2022", result: "Runner-up" }
    ]
  },
  {
    id: "t2",
    name: "State Championships 2024",
    date: "2024-04-20",
    participants: [
      {
        name: "Team A",
        weapon: "Sabre Team",
        description: "Elite fencing team specializing in foil and sabre techniques with a strong defensive approach.",
        keyPlayers: ["John Doe (Captain)", "Michael Smith", "Edward Williams"],
        achievements: ["Champion - National League 2023", "Runner-up - State Championship 2022"]
      },
      {
        name: "Team B",
        weapon: "Mixed Team",
        description: "Dynamic fencing team known for épée mastery and tactical excellence.",
        keyPlayers: ["Emily Brown (Captain)", "Sophia Davis", "Jessica Miller"],
        achievements: ["Winner - Regional Tournament 2023", "Semifinalist - Nationals 2022"]
      }
    ],
    faculty: ["Coach James Anderson"],
    performanceHistory: [
      { year: "2023", result: "Semifinalist" },
      { year: "2022", result: "Quarterfinalist" }
    ]
  }
];

const galleryImages = [
  "https://th.bing.com/th/id/OIP.22gMeQO7QGK1Rn8wlzAnowHaE8?rs=1&pid=ImgDetMain",
  "https://images.unsplash.com/photo-1566796199828-1963d81f0f87?auto=format&fit=crop&q=80&w=1200",
  "https://images.unsplash.com/photo-1566796199843-33cdf1d3e022?auto=format&fit=crop&q=80&w=1200",
];

const achievements = [
  {
    year: "2023",
    title: "Gold Medal - National University Games",
    description: "Team secured first place in the national championship",
    image: "https://images.unsplash.com/photo-1566796201787-b088b10c194c?auto=format&fit=crop&q=80&w=800"
  },
  {
    year: "2022",
    title: "Silver Medal - State Championships",
    description: "Outstanding performance in individual category",
    image: "https://images.unsplash.com/photo-1566796199828-1963d81f0f87?auto=format&fit=crop&q=80&w=800"
  },
  {
    year: "2021",
    title: "Bronze Medal - Inter-University Tournament",
    description: "Exceptional performance in team events",
    image: "https://images.unsplash.com/photo-1566796199843-33cdf1d3e022?auto=format&fit=crop&q=80&w=800"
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
      

      {/* Breadcrumb Navigation */}
      <div className="max-w-7xl mx-auto px-6 py-3 flex items-center text-base border-b border-gray-200">
        <a href="/" className="text-[#900] hover:text-[#700] transition-colors font-medium">Physical Education</a>
        <ChevronRightIcon className="w-5 h-5 mx-2 text-gray-500" />
        <span className="text-gray-800 font-semibold text-lg">Fencing</span>
      </div>

      {/* Gallery Section */}
      <section className="py-8 px-4">
        <h2 className="text-4xl font-bold text-center mb-6 text-[#900]">
          Fencing Gallery
        </h2>
        <div className="relative max-w-4xl mx-auto">
          <div className="aspect-w-16 aspect-h-9 overflow-hidden rounded-lg shadow-xl">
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
      <section className="py-8 px-4 bg-white border-t border-b border-gray-200">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-4xl font-bold text-center mb-8 text-[#900] flex items-center justify-center gap-2">
            <Calendar className="w-8 h-8" />
            Tournament Calendar
          </h2>
          <div className="grid gap-4">
            {tournaments.map((tournament) => (
              <div
                key={tournament.id}
                className="bg-gradient-to-r from-gray-50 to-white p-6 rounded-lg shadow-md hover:shadow-xl transition-all transform hover:-translate-y-1 cursor-pointer border-l-4 border-[#900]"
                onClick={() => setSelectedTournament(tournament)}
              >
                <div className="flex justify-between items-center">
                  <div>
                    <h3 className="text-xl font-semibold text-[#900]">{tournament.name}</h3>
                    <p className="text-gray-600 mt-2">
                      <Calendar className="w-4 h-4 inline mr-2" />
                      {new Date(tournament.date).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric'
                      })}
                    </p>
                  </div>
                  <School className="w-8 h-8 text-[#900] opacity-50" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Tournament Details Modal */}
      {selectedTournament && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg p-8 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <h3 className="text-2xl font-bold mb-6 text-[#900] border-b-2 border-[#900] pb-2">
              {selectedTournament.name}
            </h3>
            <div className="grid gap-6">
              <div>
                <h4 className="text-lg font-semibold mb-3 text-[#900] flex items-center gap-2">
                  <Medal className="w-5 h-5" />
                  Teams
                </h4>
                <div className="grid grid-cols-1 gap-2">
                  {selectedTournament.participants.map((participant, idx) => (
                    <div
                      key={idx}
                      className="flex flex-col bg-gray-50 p-4 rounded-lg cursor-pointer hover:bg-gray-100"
                      onClick={() => setSelectedTeam(participant)}
                    >
                      <div className="flex justify-between items-center mb-2">
                        <span className="font-medium text-lg">{participant.name}</span>
                        <span className="text-gray-600 text-sm bg-white px-2 py-1 rounded">
                          {participant.weapon}
                        </span>
                      </div>
                      <p className="text-gray-700 text-sm">{participant.description}</p>
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <h4 className="text-lg font-semibold mb-3 text-[#900] flex items-center gap-2">
                  <School className="w-5 h-5" />
                  Coaches
                </h4>
                <div className="grid grid-cols-1 gap-2">
                  {selectedTournament.faculty.map((faculty, idx) => (
                    <div key={idx} className="bg-gray-50 p-3 rounded-lg">
                      {faculty}
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <h4 className="text-lg font-semibold mb-3 text-[#900] flex items-center gap-2">
                  <Trophy className="w-5 h-5" />
                  Performance History
                </h4>
                <div className="grid grid-cols-1 gap-2">
                  {selectedTournament.performanceHistory.map((history, idx) => (
                    <div key={idx} className="bg-gray-50 p-3 rounded-lg flex justify-between">
                      <span>{history.year}</span>
                      <span className="font-medium">{history.result}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <button
              onClick={() => setSelectedTournament(null)}
              className="mt-6 bg-[#900] text-white px-6 py-2 rounded-lg hover:bg-[#700] transition-colors w-full"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* Team Details Modal */}
      {selectedTeam && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg p-8 max-w-2xl w-full">
            <h3 className="text-2xl font-bold mb-6 text-[#900] border-b-2 border-[#900] pb-2">
              {selectedTeam.name} - {selectedTeam.weapon}
            </h3>
            <p className="text-gray-700 mb-4">{selectedTeam.description}</p>
            <div className="mb-4">
              <h4 className="text-lg font-semibold text-[#900]">Key Players:</h4>
              <ul className="list-disc list-inside text-gray-700">
                {selectedTeam.keyPlayers.map((player, idx) => (
                  <li key={idx}>{player}</li>
                ))}
              </ul>
            </div>
            <div>
              <h4 className="text-lg font-semibold text-[#900]">Achievements:</h4>
              <ul className="list-disc list-inside text-gray-700">
                {selectedTeam.achievements.map((achievement, idx) => (
                  <li key={idx}>{achievement}</li>
                ))}
              </ul>
            </div>
            <button
              onClick={() => setSelectedTeam(null)}
              className="mt-6 bg-[#900] text-white px-6 py-2 rounded-lg hover:bg-[#700] transition-colors w-full"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* Achievements Section */}
      <section className="py-8 px-4 bg-white border-t border-b border-gray-200">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-4xl font-bold text-center mb-8 text-[#900] flex items-center justify-center gap-2">
            <Trophy className="w-8 h-8" />
            Team Achievements
          </h2>
          <div className="grid gap-6 md:grid-cols-3">
            {achievements.map((achievement, idx) => (
              <div
                key={idx}
                className="bg-white border border-gray-200 rounded-lg p-6 shadow-md hover:shadow-xl transition-all"
              >
                <img src={achievement.image} alt={`Achievement ${idx + 1}`} className="rounded-lg mb-4 w-full h-48 object-cover" />
                <h3 className="text-lg font-semibold text-[#900]">{achievement.title}</h3>
                <p className="text-sm text-gray-600">{achievement.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

     
    </div>
  );
}

export default Fencing;
