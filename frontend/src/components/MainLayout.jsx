// src/components/MainLayout.jsx
import { Outlet } from "react-router-dom";
import { Header } from "./Header";
import { Navigation } from "./Navigation";
import { Footer } from "./Footer";

export function MainLayout() {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Header />
      <Navigation />
      <main className="flex-1">
        <Outlet /> {/* This renders child routes */}
      </main>
      <Footer />
    </div>
  );
}
