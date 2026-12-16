import { useEffect, useState } from "react";
import { onAuthStateChanged, signInWithEmailAndPassword, signOut } from "firebase/auth";
import { get, push, ref, remove, set } from "firebase/database";
import { LogIn, LogOut, Plus, Trash2, UserPlus } from "lucide-react";
import PageHeader from "../components/PageHeader";
import SearchableSelect from "../components/SearchableSelect";
import { ADMIN_UID, auth, db, firebaseReady } from "../firebase";
import { useGradesData } from "../context/DataContext";

export default function Admin() {
  const { players, matches } = useGradesData();
  const [user, setUser] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [checking, setChecking] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [playerForm, setPlayerForm] = useState({ name: "", grade: "9", school: "" });
  const [matchForm, setMatchForm] = useState({ whiteId: "", blackId: "", result: "1-0", date: new Date().toISOString().slice(0, 10) });

  useEffect(() => {
    if (!auth) { setChecking(false); return undefined; }
    return onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      setIsAdmin(false);
      if (nextUser && nextUser.uid === ADMIN_UID && db) {
        try {
          const snap = await get(ref(db, `grades/admins/${nextUser.uid}/role`));
          setIsAdmin(snap.val() === "admin");
        } catch { setError("Couldn't verify administrator access."); }
      }
      setChecking(false);
    });
  }, []);

  async function login(event) {
    event.preventDefault();
    setError("");
    try { await signInWithEmailAndPassword(auth, email, password); }
    catch { setError("Sign-in failed. Check the email and password."); }
  }

  async function addPlayer(event) {
    event.preventDefault();
    if (!playerForm.name.trim()) return;
    setBusy(true); setError("");
    try {
      await set(push(ref(db, "grades/players")), { name: playerForm.name.trim(), grade: Number(playerForm.grade), school: playerForm.school.trim(), createdAt: Date.now() });
      setPlayerForm({ name: "", grade: "9", school: "" });
    } catch { setError("Couldn't add the player. Check the database rules."); }
    finally { setBusy(false); }
  }

  async function addMatch(event) {
    event.preventDefault();
    const white = players.find((p) => p.id === matchForm.whiteId);
    const black = players.find((p) => p.id === matchForm.blackId);
    if (!white || !black || white.id === black.id) { setError("Choose two different players."); return; }
    setBusy(true); setError("");
    try {
      await set(push(ref(db, "grades/matches")), { whiteId: white.id, blackId: black.id, white: white.name, black: black.name, whiteGrade: Number(white.grade), blackGrade: Number(black.grade), result: matchForm.result, date: matchForm.date, createdAt: Date.now() });
      setMatchForm((current) => ({ ...current, whiteId: "", blackId: "" }));
    } catch { setError("Couldn't record the match. Check the database rules."); }
    finally { setBusy(false); }
  }

  async function deleteItem(path, label) {
    if (!window.confirm(`Delete this ${label}? This cannot be undone.`)) return;
    try { await remove(ref(db, path)); }
    catch { setError(`Couldn't delete the ${label}.`); }
  }

  if (checking) return <div className="loading-state">Checking administrator access…</div>;
  return <>
    <PageHeader eyebrow="GHAF Admin Page" title="Administration" description="Manage the player list and record official match results." />
    {!firebaseReady && <div className="notice notice-warning">Set up Firebase in your .env file before using administration.</div>}
    {error && <div className="notice notice-error">{error}</div>}
    {!isAdmin ? <section className="admin-login">
      <div className="admin-login-icon"><LogIn size={21} /></div><h2>Administrator sign-in</h2><p>This page is only allowed to the admin of GHAF.</p>
      {user && <div className="notice notice-warning">This account does not have administrator access.</div>}
      <form onSubmit={login} className="form-stack">
        <label>Email address<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="username" /></label>
        <label>Password<input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required autoComplete="current-password" /></label>
        <button className="button button-dark" disabled={!firebaseReady}>Sign in <LogIn size={16} /></button>
      </form>
    </section> : <>
      <div className="admin-welcome"><div><span className="status-dot" /> Signed in as administrator</div><button className="quiet-button" onClick={() => signOut(auth)}><LogOut size={15} /> Sign out</button></div>
      <div className="admin-grid">
        <section className="admin-card"><div className="admin-card-heading"><div><div className="eyebrow">PLAYER ROSTER</div><h2>Add a player</h2></div><UserPlus size={19} /></div>
          <form className="form-stack" onSubmit={addPlayer}>
            <label>Player name<input value={playerForm.name} onChange={(e) => setPlayerForm({ ...playerForm, name: e.target.value })} placeholder="Full name" required /></label>
            <label>Grade<select value={playerForm.grade} onChange={(e) => setPlayerForm({ ...playerForm, grade: e.target.value })}>{[9,10,11,12].map((g) => <option key={g} value={g}>Grade {g}</option>)}</select></label>
            <label>School / team<input value={playerForm.school} onChange={(e) => setPlayerForm({ ...playerForm, school: e.target.value })} placeholder="Optional" /></label>
            <button className="button button-dark" disabled={busy}><Plus size={16} /> Add player</button>
          </form>
        </section>
        <section className="admin-card"><div className="admin-card-heading"><div><div className="eyebrow">MATCH RECORD</div><h2>Record a result</h2></div><Plus size={19} /></div>
          <form className="form-stack" onSubmit={addMatch}>
            <SearchableSelect label="White" value={matchForm.whiteId} onChange={(whiteId) => setMatchForm((current) => ({ ...current, whiteId }))} options={players.map((p) => ({ value: p.id, label: `${p.name || "Unnamed player"} · Grade ${p.grade}`, searchText: p.school || "" }))} placeholder="Search white player…" emptyLabel="No matching white-side players" />
            <SearchableSelect label="Black" value={matchForm.blackId} onChange={(blackId) => setMatchForm((current) => ({ ...current, blackId }))} options={players.map((p) => ({ value: p.id, label: `${p.name || "Unnamed player"} · Grade ${p.grade}`, searchText: p.school || "" }))} placeholder="Search black player…" emptyLabel="No matching black-side players" />
            <div className="form-two"><label>Result<select value={matchForm.result} onChange={(e) => setMatchForm({ ...matchForm, result: e.target.value })}><option value="1-0">White wins</option><option value="0-1">Black wins</option><option value="1/2-1/2">Draw</option></select></label><label>Date<input type="date" value={matchForm.date} onChange={(e) => setMatchForm({ ...matchForm, date: e.target.value })} required /></label></div>
            <button className="button button-dark" disabled={busy || players.length < 2}><Plus size={16} /> Record match</button>
          </form>
        </section>
      </div>
      <section className="admin-card admin-list-card"><div className="admin-card-heading"><div><div className="eyebrow">CURRENT ROSTER</div><h2>Players <span className="count-pill">{players.length}</span></h2></div></div>
        {players.length ? <div className="admin-list">{players.map((p) => <div className="admin-list-row" key={p.id}><div><strong>{p.name}</strong><small>Grade {p.grade}{p.school ? ` · ${p.school}` : ""}</small></div><button className="icon-button danger-button" onClick={() => deleteItem(`grades/players/${p.id}`, "player")} aria-label={`Delete ${p.name}`}><Trash2 size={16} /></button></div>)}</div> : <div className="empty-state">No players have been added.</div>}
      </section>
      <section className="admin-card admin-list-card"><div className="admin-card-heading"><div><div className="eyebrow">RECENT RECORDS</div><h2>Matches <span className="count-pill">{matches.length}</span></h2></div></div>
        {matches.length ? <div className="admin-list">{matches.slice(0, 30).map((m) => <div className="admin-list-row" key={m.id}><div><strong>{m.white} vs {m.black}</strong><small>{m.date} · {m.result}</small></div><button className="icon-button danger-button" onClick={() => deleteItem(`grades/matches/${m.id}`, "match record")} aria-label="Delete match"><Trash2 size={16} /></button></div>)}</div> : <div className="empty-state">No matches have been recorded.</div>}
      </section>
    </>}
  </>;
}