import React, { useState } from 'react';
import { Medal, Trophy, Award, X } from 'lucide-react';
import { Header } from '../components/Header';
import { Navigation } from '../components/Navigation';
import { Footer } from '../components/Footer';

export function Achievements() {
  const [selectedAchievement, setSelectedAchievement] = useState(null);

  const achievements = [
    {
      year: "2023",
      title: "National Sports Championship",
      description: "Gold medal in Basketball (Men's)",
      icon: <Trophy className="w-6 h-6 text-[#900]" />,
      players: [
        {
          name: "John Smith",
          role: "Team Captain",
          achievement: "Tournament MVP",
          image: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=200"
        },
        {
          name: "Michael Chen",
          role: "Point Guard",
          achievement: "Best Defensive Player",
          image: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&q=80&w=200"
        }
      ]
    },
    {
      year: "2023",
      title: "Inter-University Tournament",
      description: "Winners in Cricket and Volleyball",
      icon: <Medal className="w-6 h-6 text-[#900]" />,
      players: [
        {
          name: "David Kumar",
          role: "Cricket Captain",
          achievement: "Best Batsman",
          image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200"
        },
        {
          name: "Sarah Johnson",
          role: "Volleyball Captain",
          achievement: "Best Spiker",
          image: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=200"
        }
      ]
    },
    {
      year: "2022",
      title: "State Level Competition",
      description: "First place in Athletics",
      icon: <Award className="w-6 h-6 text-[#900]" />,
      players: [
        {
          name: "Emily Williams",
          role: "Sprinter",
          achievement: "100m Gold Medalist",
          image: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&q=80&w=200"
        },
        {
          name: "James Wilson",
          role: "Long Jump",
          achievement: "State Record Holder",
          image: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=200"
        }
      ]
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      sdafjl
    </div>
  );
}
