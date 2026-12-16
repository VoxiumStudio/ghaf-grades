import { NavLink } from "react-router-dom";
import { Home, Trophy, Search, Swords, Settings, ChevronRight } from "lucide-react";
import Brand from "./Brand";

const gradeLinks = [9, 10, 11, 12];

export default function Sidebar() {
  return (
    <aside className="sidebar">
      <Brand />
      <div className="sidebar-rule" />
      <div className="nav-label">CHAMPIONSHIP</div>
      <nav className="side-nav">
        <NavLink to="/" end><Home size={17} /><span>Overview</span></NavLink>
        <NavLink to="/standings"><Trophy size={17} /><span>Overall standings</span></NavLink>
        <NavLink to="/matches"><Swords size={17} /><span>Match history</span></NavLink>
        <NavLink to="/search"><Search size={17} /><span>Search</span></NavLink>
      </nav>
      <div className="nav-label grade-label">BY GRADE</div>
      <nav className="side-nav grade-nav">
        {gradeLinks.map((grade) => (
          <NavLink key={grade} to={`/grades/${grade}`}>
            <span className="grade-number">{grade}</span><span>Grade {grade}</span><ChevronRight className="nav-chevron" size={15} />
          </NavLink>
        ))}
      </nav>
      <div className="sidebar-bottom">
        <NavLink to="/admin"><Settings size={17} /><span>Administration</span></NavLink>
        <div className="sidebar-footnote">
          <span className="status-dot" />
          <span>GHAF competition system</span>
        </div>
      </div>
    </aside>
  );
}