import { useParams, Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import PageHeader from "../components/PageHeader";
import StandingsTable from "../components/StandingsTable";
import { useGradesData } from "../context/DataContext";
import { buildStandings } from "../lib/standings";

export default function Grade() {
  const { grade } = useParams();
  const valid = ["9", "10", "11", "12"].includes(grade);
  const { players, matches, loading } = useGradesData();
  const rows = valid ? buildStandings(players, matches, grade) : [];
  if (!valid) return <div className="empty-state">That grade doesn't exist. <Link to="/standings">Return to standings</Link>.</div>;
  return <><PageHeader eyebrow={`GRADE ${grade} · STANDINGS`} title={`Grade ${grade}`} description={`The current leaderboard for Grade ${grade}.`} />
    <div className="table-meta"><span>{rows.length} players</span><Link className="text-link" to="/standings"><ArrowLeft size={14} /> Overall standings</Link></div>
    {loading ? <div className="loading-state">Loading grade standings…</div> : <StandingsTable rows={rows} compact />}
  </>;
}