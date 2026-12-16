import { Menu, ArrowUpRight } from "lucide-react";
import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import Sidebar from "./Sidebar";

function pageName(path) {
  if (path === "/") return "Overview";
  if (path === "/standings") return "Overall standings";
  if (path === "/matches") return "Match history";
  if (path === "/search") return "Search";
  if (path === "/admin") return "Administration";
  if (path.startsWith("/grades/")) return `Grade ${path.split("/")[2]}`;
  if (path.startsWith("/players/")) return "Player profile";
  return "GHAF Grades";
}

export default function Shell({ children }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  return (
    <div className="app-shell">
      <Sidebar />
      {menuOpen && <button className="mobile-scrim" onClick={() => setMenuOpen(false)} aria-label="Close navigation" />}
      <div className={`mobile-sidebar ${menuOpen ? "is-open" : ""}`}><Sidebar /></div>
      <main className="main-area">
        <header className="topbar">
          <button className="mobile-menu" onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle navigation"><Menu size={21} /></button>
          <div className="breadcrumb"><span>GHAF</span><span className="crumb-slash">/</span><strong>{pageName(location.pathname)}</strong></div>
          <a className="main-site-link" href="https://ghachess.com" target="_blank" rel="noreferrer">Main federation site <ArrowUpRight size={14} /></a>
        </header>
        <div className="page-content" onClick={() => menuOpen && setMenuOpen(false)}>{children}</div>
        <footer className="site-footer"><span>GHAF Grades</span><span>Part of the GHAF federation</span></footer>
      </main>
    </div>
  );
}