import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import Home from "./pages/Home";
import Register from "./pages/Register";
import Feed from "./pages/Feed";
import Profil from "./pages/Profil";
import Trending from "./pages/Trending";
import { GuestRoute, ProtectedRoute } from "./components/RouteGuards";

function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/feed" replace />} />

      {/* Pages accessibles uniquement sans être connecté */}
      <Route element={<GuestRoute />}>
        <Route path="/login" element={<Home />} />
        <Route path="/register" element={<Register />} />
      </Route>

      {/* Pages réservées aux utilisateurs connectés */}
      <Route element={<ProtectedRoute />}>
        <Route path="/feed" element={<Feed />} />
        <Route path="/profil" element={<Profil />} />
        <Route path="/trending" element={<Trending />} />
      </Route>

      <Route path="*" element={<Navigate to="/feed" replace />} />
    </Routes>
  );
}

export default App;
