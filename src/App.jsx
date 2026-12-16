import { Navigate, Route, Routes } from "react-router-dom";
import Shell from "./components/Shell";
import Home from "./pages/Home";
import Standings from "./pages/Standings";
import Grade from "./pages/Grade";
import Matches from "./pages/Matches";
import Search from "./pages/Search";
import Player from "./pages/Player";
import Admin from "./pages/Admin";

function NotFound() {
  return <div className="not-found"><div className="eyebrow">404 · NOT FOUND</div><h1>This page isn't here.</h1><p>The address may have changed, or the page may not exist.</p><a className="button button-dark" href="/">Back to overview</a></div>;
}

export default function App() {
  return <Shell><Routes>
    <Route path="/" element={<Home />} />
    <Route path="/standings" element={<Standings />} />
    <Route path="/grades/:grade" element={<Grade />} />
    <Route path="/matches" element={<Matches />} />
    <Route path="/search" element={<Search />} />
    <Route path="/players/:id" element={<Player />} />
    <Route path="/admin" element={<Admin />} />
    <Route path="/home" element={<Navigate to="/" replace />} />
    <Route path="*" element={<NotFound />} />
  </Routes></Shell>;
}