import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Search as SearchIcon, ArrowUpRight } from "lucide-react";
import PageHeader from "../components/PageHeader";
import { useGradesData } from "../context/DataContext";
import { buildGradeStandings, resultLabel } from "../lib/standings";

export default function Search() {
  const { players, matches } = useGradesData();
  const [query, setQuery] = useState("");
  const term = query.trim().toLowerCase();
  const grades = useMemo(() => buildGradeStandings(players, matches), [players, matches]);
  const matchingPlayers = term ? players.filter((p) => `${p.name || ""} ${p.school || ""} grade ${p.grade || ""}`.toLowerCase().includes(term)) : [];
  const matchingGrades = term ? grades.filter((g) => `grade ${g.grade} ${g.grade}th`.includes(term)) : [];
  const matchingMatches = term ? matches.filter((m) => `${m.white || ""} ${m.black || ""} ${m.date || ""} ${m.result || ""}`.toLowerCase().includes(term)) : [];
  return <>
    <PageHeader eyebrow="FIND A RECORD" title="Search" description="Search the grade competition by grade, player, school, opponent, or match date." />
    <div className="search-field"><SearchIcon size={18} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search grades, players, schools, or matches…" aria-label="Search grades, players, schools, or matches" autoFocus /></div>
    {!term ? <div className="search-empty">Enter a name, grade, school, or date to search the competition records.</div> : <div className="search-results">
      <section className="content-section"><div className="section-heading"><div><div className="eyebrow">GRADES</div><h2>Grade results <span className="count-pill">{matchingGrades.length}</span></h2></div></div>
        {matchingGrades.length ? matchingGrades.map((g) => <Link className="search-result-row" key={g.grade} to={`/grades/${g.grade}`}><strong>Grade {g.grade}</strong><span>{g.points} points · {g.wins} wins · {g.players} players</span><ArrowUpRight size={15} /></Link>) : <p className="search-no-results">No matching grades.</p>}
      </section>
      <section className="content-section"><div className="section-heading"><div><div className="eyebrow">ROSTER</div><h2>Players <span className="count-pill">{matchingPlayers.length}</span></h2></div></div>
        {matchingPlayers.length ? matchingPlayers.slice(0, 30).map((p) => <Link className="search-result-row" key={p.id} to={`/players/${p.id}`}><strong>{p.name || "Unnamed player"}</strong><span>Grade {p.grade}{p.school ? ` · ${p.school}` : ""}</span><ArrowUpRight size={15} /></Link>) : <p className="search-no-results">No matching players.</p>}
      </section>
      <section className="content-section"><div className="section-heading"><div><div className="eyebrow">MATCH HISTORY</div><h2>Matches <span className="count-pill">{matchingMatches.length}</span></h2></div></div>
        {matchingMatches.length ? matchingMatches.slice(0, 30).map((m) => <div className="search-result-row" key={m.id}><strong>{m.white || "White"} vs {m.black || "Black"}</strong><span>{m.date || "—"} · {resultLabel(m.result)}</span></div>) : <p className="search-no-results">No matching matches.</p>}
      </section>
    </div>}
  </>;
}
