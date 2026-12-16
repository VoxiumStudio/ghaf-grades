import { Link } from "react-router-dom";
import { ArrowRight, ArrowUpRight, Users, Trophy, CalendarDays, Swords } from "lucide-react";
import PageHeader from "../components/PageHeader";
import GradeStandingsTable from "../components/GradeStandingsTable";
import MatchList from "../components/MatchList";
import { useGradesData } from "../context/DataContext";
import { buildGradeStandings } from "../lib/standings";

export default function Home() {
  const { players, matches, loading, connectionError } = useGradesData();
  const gradeStandings = buildGradeStandings(players, matches);
  const gradeCount = new Set(players.map((p) => p.grade).filter(Boolean)).size;
  return (
    <>
      <PageHeader eyebrow="GHA · GRADE CHAMPIONSHIP" title="GHA Grade Rivalry." description="Grade standings, match results, and the competition between grades 9–12." />
      {connectionError && <div className="notice notice-warning">{connectionError}</div>}
      <section className="intro-panel">
        <div className="intro-copy">
          <div className="eyebrow light-eyebrow"></div>
          <h2>GHA Grade competition standings</h2>
          <p>Every recorded result contributes points to the player’s grade. Follow the race between grades 9–12.</p>
          <Link className="button button-light" to="/standings">View the standings <ArrowRight size={16} /></Link>
        </div>
        <div className="intro-mark"><span>GHAF</span><small>GRADES</small><div className="intro-mark-line" /></div>
      </section>
      <section className="stats-grid">
        <div className="stat-card"><div className="stat-icon"><Users size={18} /></div><span>REGISTERED PLAYERS</span><strong>{loading ? "—" : players.length}</strong><small>Across all grades</small></div>
        <div className="stat-card"><div className="stat-icon"><Trophy size={18} /></div><span>MATCHES RECORDED</span><strong>{loading ? "—" : matches.length}</strong><small>Official results</small></div>
        <div className="stat-card"><div className="stat-icon"><CalendarDays size={18} /></div><span>GRADES ACTIVE</span><strong>{loading ? "—" : gradeCount}</strong><small>Grades 9 through 12</small></div>
      </section>
      <div className="content-grid">
        <section className="content-section">
          <div className="section-heading"><div><div className="eyebrow">THE LEADERBOARD</div><h2>Grade standings</h2></div><Link to="/standings" className="text-link">Full standings <ArrowUpRight size={15} /></Link></div>
          {loading ? <div className="loading-state">Loading grade standings…</div> : <GradeStandingsTable rows={gradeStandings} />}
        </section>
        <section className="content-section recent-section">
          <div className="section-heading"><div><div className="eyebrow">LATEST RESULTS</div><h2>Recent matches</h2></div><Link to="/matches" className="text-link">All matches <ArrowUpRight size={15} /></Link></div>
          {loading ? <div className="loading-state">Loading matches…</div> : <MatchList matches={matches} limit={5} />}
        </section>
      </div>
      <section className="grade-shortcuts">
        <div className="section-heading"><div><div className="eyebrow">GRADE RECORDS</div><h2>Explore each grade</h2></div></div>
        <div className="grade-card-grid">{[9, 10, 11, 12].map((grade) => (
          <Link to={`/grades/${grade}`} className="grade-card" key={grade}><span>GRADE</span><strong>{grade}</strong><div>View standings <ArrowUpRight size={15} /></div></Link>
        ))}</div>
      </section>
    </>
  );
}