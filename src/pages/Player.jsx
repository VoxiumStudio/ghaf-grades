import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Trophy } from "lucide-react";
import PageHeader from "../components/PageHeader";
import MatchList from "../components/MatchList";
import { useGradesData } from "../context/DataContext";
import { getPlayerStats } from "../lib/standings";

export default function Player() {
  const { id } = useParams();
  const { players, matches, loading } = useGradesData();
  const player = players.find((item) => item.id === id);
  if (loading) return <div className="loading-state">Loading player…</div>;
  if (!player) return <div className="empty-state">Player not found. <Link to="/standings">Back to standings</Link>.</div>;
  const stats = getPlayerStats(player, matches);
  const name = String(player.name || "").trim().toLowerCase();
  const playerMatches = matches.filter((m) => m.whiteId === id || m.blackId === id || String(m.white || "").toLowerCase() === name || String(m.black || "").toLowerCase() === name);
  return <>
    <Link className="back-link" to="/standings"><ArrowLeft size={15} /> Back to standings</Link>
    <PageHeader eyebrow={`GRADE ${player.grade || "—"} · PLAYER PROFILE`} title={player.name || "Player"} description={player.school || "GHAF grade championship competitor"} />
    <div className="profile-stats">
      <div><span>POINTS</span><strong>{stats.points}</strong></div><div><span>PLAYED</span><strong>{stats.played}</strong></div><div><span>WINS</span><strong>{stats.wins}</strong></div><div><span>DRAWS</span><strong>{stats.draws}</strong></div><div><span>LOSSES</span><strong>{stats.losses}</strong></div>
    </div>
    <section className="content-section profile-matches"><div className="section-heading"><div><div className="eyebrow">PLAYER RECORD</div><h2>Match history</h2></div></div><MatchList matches={playerMatches} /></section>
  </>;
}