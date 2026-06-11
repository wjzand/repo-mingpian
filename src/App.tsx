import { HashRouter as Router, Routes, Route } from "react-router-dom";
import { useEffect } from "react";
import { useAppStore } from "@/store";
import Layout from "@/components/Layout";
import Home from "@/pages/Home";
import Collection from "@/pages/Collection";
import CardDetail from "@/pages/CardDetail";
import Scan from "@/pages/Scan";
import ShowQR from "@/pages/ShowQR";
import Radar from "@/pages/Radar";
import ExchangeSuccess from "@/pages/ExchangeSuccess";
import FollowUp from "@/pages/FollowUp";
import Discover from "@/pages/Discover";
import Profile from "@/pages/Profile";
import Team from "@/pages/Team";
import EditCard from "@/pages/EditCard";
import TerritoryMap from "@/pages/TerritoryMap";
import Leaderboard from "@/pages/Leaderboard";
import BlindBox from "@/pages/BlindBox";

export default function App() {
  const init = useAppStore(s => s.init);
  const initialized = useAppStore(s => s.initialized);

  useEffect(() => {
    init();
  }, [init]);

  if (!initialized) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-navy-500">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-champagne-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-champagne-300 text-sm">加载中...</p>
        </div>
      </div>
    );
  }

  return (
    <Router>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Home />} />
          <Route path="/collection" element={<Collection />} />
          <Route path="/follow-up" element={<FollowUp />} />
          <Route path="/discover" element={<Discover />} />
          <Route path="/profile" element={<Profile />} />
        </Route>
        <Route path="/card/:id" element={<CardDetail />} />
        <Route path="/scan" element={<Scan />} />
        <Route path="/qrcode" element={<ShowQR />} />
        <Route path="/radar" element={<Radar />} />
        <Route path="/exchange-success" element={<ExchangeSuccess />} />
        <Route path="/team" element={<Team />} />
        <Route path="/edit-card" element={<EditCard />} />
        <Route path="/territory" element={<TerritoryMap />} />
        <Route path="/leaderboard" element={<Leaderboard />} />
        <Route path="/blindbox" element={<BlindBox />} />
      </Routes>
    </Router>
  );
}
