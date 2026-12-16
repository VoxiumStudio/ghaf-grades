import { Link } from "react-router-dom";

export default function GradeStandingsTable({ rows }) {
  return <div className="table-wrap"><table className="standings-table grade-standings-table">
    <thead><tr><th className="rank-col">#</th><th>GRADE</th><th className="number-col">PLAYERS</th><th className="number-col">PLAYED</th><th className="number-col">W</th><th className="number-col">D</th><th className="number-col">L</th><th className="points-col">GRADE PTS</th></tr></thead>
    <tbody>{rows.map((row, index) => <tr key={row.grade}>
      <td className="rank-cell">{String(index + 1).padStart(2, "0")}</td>
      <td><Link className="player-link" to={`/grades/${row.grade}`}>Grade {row.grade}</Link></td>
      <td className="number-cell">{row.players}</td><td className="number-cell">{row.played}</td><td className="number-cell">{row.wins}</td><td className="number-cell">{row.draws}</td><td className="number-cell">{row.losses}</td><td className="points-cell">{row.points}</td>
    </tr>)}</tbody>
  </table></div>;
}
