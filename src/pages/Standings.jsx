import PageHeader from "../components/PageHeader";
import StandingsTable from "../components/StandingsTable";
import { useGradesData } from "../context/DataContext";
import { buildStandings } from "../lib/standings";

export default function Standings() {
  const { players, matches, loading } = useGradesData();
  const rows = buildStandings(players, matches);
  return <><PageHeader eyebrow="CHAMPIONSHIP TABLE" title="Overall standings" description="The combined leaderboard for all four grades. Players are ordered by points, then wins." />
    <div className="table-meta"><span>{rows.length} players</span><span>Win: 1 point&nbsp; · &nbsp;Draw: 0.5 points</span></div>
    {loading ? <div className="loading-state">Loading standings…</div> : <StandingsTable rows={rows} />}
  </>;
}