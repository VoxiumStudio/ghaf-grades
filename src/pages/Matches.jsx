import PageHeader from "../components/PageHeader";
import MatchList from "../components/MatchList";
import { useGradesData } from "../context/DataContext";

export default function Matches() {
  const { matches, loading } = useGradesData();
  return <><PageHeader eyebrow="OFFICIAL RESULTS" title="Match history" description="Recorded results from the GHAF grade championship, newest first." />
    <div className="table-meta"><span>{matches.length} recorded matches</span><span>Results are updated by administrators</span></div>
    {loading ? <div className="loading-state">Loading match history…</div> : <MatchList matches={matches} />}
  </>;
}