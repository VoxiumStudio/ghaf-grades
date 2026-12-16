import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";

export default function StandingsTable({ rows, compact = false }) {
  if (!rows.length) return <div className="empty-state">No players have been added here yet.</div>;
  return (
    <div className="table-wrap">
      <table className="standings-table">
        <thead><tr>
          <th className="rank-col">#</th><th>PLAYER</th>{!compact && <th>GRADE</th>}
          <th className="number-col">PLAYED</th><th className="number-col">W</th><th className="number-col">D</th><th className="number-col">L</th><th className="points-col">PTS</th>
        </tr></thead>
        <tbody>{rows.map((player, index) => (
          <tr key={player.id}>
            <td className="rank-cell">{String(index + 1).padStart(2, "0")}</td>
            <td><Link className="player-link" to={`/players/${player.id}`}>{player.name || "Unnamed player"} <ArrowUpRight size={13} /></Link></td>
            {!compact && <td><span className="grade-tag">{player.grade ? `Grade ${player.grade}` : "—"}</span></td>}
            <td className="number-cell">{player.stats.played}</td><td className="number-cell">{player.stats.wins}</td><td className="number-cell">{player.stats.draws}</td><td className="number-cell">{player.stats.losses}</td><td className="points-cell">{player.stats.points}</td>
          </tr>
        ))}</tbody>
      </table>
    </div>
  );
}