import PageHeader from "../components/PageHeader";
import GradeStandingsTable from "../components/GradeStandingsTable";
import { useGradesData } from "../context/DataContext";
import { buildGradeStandings } from "../lib/standings";

export default function Standings() {
  const { players, matches, loading } = useGradesData();
  const rows = buildGradeStandings(players, matches);
  return <><PageHeader eyebrow="CHAMPIONSHIP TABLE" title="Grade standings" description="The competition is between grades. Every win adds one point to the winner’s grade; a draw adds half a point to each grade." />
    <div className="table-meta"><span>Grades 9–12 · {matches.length} recorded matches</span><span>Win: 1 grade point · Draw: 0.5 grade points</span></div>
    {loading ? <div className="loading-state">Loading grade standings…</div> : <GradeStandingsTable rows={rows} />}
    <p className="standings-note">Points are calculated from the match history and the grades currently assigned to each player. Previously recorded matches are included automatically.</p>
  </>;
}
