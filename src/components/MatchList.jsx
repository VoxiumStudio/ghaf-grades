import { resultLabel } from "../lib/standings";

export default function MatchList({ matches, limit }) {
  const list = typeof limit === "number" ? matches.slice(0, limit) : matches;
  if (!list.length) return <div className="empty-state">No match results have been recorded yet.</div>;
  return <div className="match-list">{list.map((match) => (
    <article className="match-row" key={match.id}>
      <div className="match-date">{match.date || "—"}</div>
      <div className="match-players">
        <strong>{match.white || "White"}</strong><span>vs</span><strong>{match.black || "Black"}</strong>
      </div>
      <div className="match-result">
        <b>{match.result || "—"}</b><small>{resultLabel(match.result)}</small>
      </div>
    </article>
  ))}</div>;
}