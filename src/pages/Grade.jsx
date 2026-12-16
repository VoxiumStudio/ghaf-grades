import { useParams, Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import PageHeader from "../components/PageHeader";
import MatchList from "../components/MatchList";
import StandingsTable from "../components/StandingsTable";
import { useGradesData } from "../context/DataContext";
import { buildStandings, getGradeStats } from "../lib/standings";

export default function Grade() {
  const { grade } = useParams();
  const valid = ["9", "10", "11", "12"].includes(grade);
  const { players, matches, loading } = useGradesData();
  if (!valid) return <div className="empty-state">That grade doesn't exist. <Link to="/standings">Return to standings</Link>.</div>;
  const roster = players.filter((player) => Number(player.grade) === Number(grade));
  const gradeStats = getGradeStats(grade, players, matches);
  const playerLeaderboard = buildStandings(roster, matches, grade);
  const ids = new Set(roster.map((player) => player.id));
  const names = new Set(roster.map((player) => String(player.name || "").trim().toLowerCase()));
  const gradeMatches = matches.filter((match) => Number(match.whiteGrade) === Number(grade) || Number(match.blackGrade) === Number(grade) || ids.has(match.whiteId) || ids.has(match.blackId) || names.has(String(match.white || "").trim().toLowerCase()) || names.has(String(match.black || "").trim().toLowerCase()));
  return <><PageHeader eyebrow={`GRADE ${grade} · TEAM RECORD`} title={`Grade ${grade}`} description={`The collective competition record for Grade ${grade}. Every result by a Grade ${grade} player contributes to this grade’s total.`} />
    <div className="grade-summary-grid"><div><span>GRADE POINTS</span><strong>{gradeStats.points}</strong></div><div><span>WINS</span><strong>{gradeStats.wins}</strong></div><div><span>DRAWS</span><strong>{gradeStats.draws}</strong></div><div><span>PLAYERS</span><strong>{gradeStats.players}</strong></div></div>
    <div className="table-meta"><span>Grade {grade} roster · {roster.length} registered</span><Link className="text-link" to="/standings"><ArrowLeft size={14} /> Grade standings</Link></div>
    {loading ? <div className="loading-state">Loading grade records…</div> : <>
      <section className="content-section grade-roster-section"><div className="section-heading"><div><div className="eyebrow">REPRESENTING GRADE {grade}</div><h2>Registered players</h2></div></div>
        {roster.length ? <div className="grade-roster">{roster.map((player) => <div key={player.id}><strong>{player.name || "Unnamed player"}</strong>{player.school && <span>{player.school}</span>}</div>)}</div> : <div className="empty-state">No players have been added to this grade yet.</div>}
      </section>
      <section className="content-section grade-player-leaderboard"><div className="section-heading"><div><div className="eyebrow">INDIVIDUAL PERFORMANCE</div><h2>Player leaderboard</h2></div><span className="section-side-note">Grade {grade} only</span></div>
        <p className="section-description">This ranks the strongest individual players within Grade {grade}. These player points are separate from the collective grade standings.</p>
        <StandingsTable rows={playerLeaderboard} compact />
      </section>
      <section className="content-section grade-history-section"><div className="section-heading"><div><div className="eyebrow">GRADE CONTRIBUTIONS</div><h2>Match history</h2></div></div><MatchList matches={gradeMatches} /></section>
    </>}
  </>;
}
