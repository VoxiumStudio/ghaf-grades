(() => {
  const $ = (id) => document.getElementById(id);
  const state = { players: {}, matches: {}, user: null };
  const grades = [9, 10, 11, 12];
  const dateToday = new Date().toISOString().slice(0, 10);

  function toast(message) {
    const el = $("toast"); el.textContent = message; el.classList.add("show");
    clearTimeout(toast.timer); toast.timer = setTimeout(() => el.classList.remove("show"), 3000);
  }
  function escapeHtml(value) {
    return String(value ?? "").replace(/[&<>"']/g, c => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[c]));
  }
  function values(obj) { return Object.entries(obj || {}).map(([id, value]) => ({ id, ...value })); }
  function playerStats(playerId) {
    const stats = { played: 0, wins: 0, draws: 0, losses: 0, points: 0 };
    values(state.matches).filter(m => m.playerA === playerId || m.playerB === playerId).forEach(m => {
      stats.played++;
      if (m.result === "draw") { stats.draws++; stats.points += 1; }
      else if ((m.result === "a" && m.playerA === playerId) || (m.result === "b" && m.playerB === playerId)) { stats.wins++; stats.points += 3; }
      else stats.losses++;
    });
    return stats;
  }
  function leaderboard() {
    return values(state.players).map(p => ({ ...p, stats: playerStats(p.id) }))
      .sort((a,b) => b.stats.points-a.stats.points || b.stats.wins-a.stats.wins || a.name.localeCompare(b.name));
  }
  function matchPlayers(m) { return { a: state.players[m.playerA], b: state.players[m.playerB] }; }
  function render() {
    const ranked = leaderboard();
    $("hero-player-count").textContent = ranked.length;
    $("hero-match-count").textContent = values(state.matches).length;
    $("leaderboard-body").innerHTML = ranked.length ? ranked.map((p,i) => `
      <tr><td class="rank">${String(i+1).padStart(2,"0")}</td><td class="player-name">${escapeHtml(p.name)}</td>
      <td><span class="grade-pill">Grade ${escapeHtml(p.grade)}</span></td><td>${p.stats.played}</td>
      <td>${p.stats.wins}–${p.stats.draws}–${p.stats.losses}</td><td class="points">${p.stats.points}</td></tr>`).join("") : '<tr><td colspan="6" class="empty">No players have been added yet.</td></tr>';

    $("grade-grid").innerHTML = grades.map(g => {
      const list = ranked.filter(p => Number(p.grade) === g);
      const leader = list[0];
      return `<a class="grade-card" href="#leaderboard"><div class="grade-number">${g}</div><div class="grade-label">GRADE ${g}</div>
      <p>${list.length} player${list.length===1?"":"s"}${leader ? ` · Leader: ${escapeHtml(leader.name)} (${leader.stats.points} pts)` : " · Awaiting players"}</p></a>`;
    }).join("");

    const matches = values(state.matches).sort((a,b) => (b.createdAt||b.date||0)-(a.createdAt||a.date||0)).slice(0,12);
    $("match-list").innerHTML = matches.length ? matches.map(m => {
      const p = matchPlayers(m);
      const a = p.a?.name || "Unknown player", b = p.b?.name || "Unknown player";
      const result = m.result === "draw" ? "DRAW" : (m.result === "a" ? `${a} WON` : `${b} WON`);
      return `<div class="match-row"><div class="match-player"><strong>${escapeHtml(a)}</strong><small>Grade ${escapeHtml(p.a?.grade ?? "—")}</small></div>
      <span class="match-result">${escapeHtml(result)}</span><div class="match-player"><strong>${escapeHtml(b)}</strong><small>Grade ${escapeHtml(p.b?.grade ?? "—")}</small></div>
      <span class="match-date">${escapeHtml(m.date || "")}</span></div>`;
    }).join("") : '<div class="empty">No matches recorded yet.</div>';

    const opts = ranked.map(p => `<option value="${escapeHtml(p.name)} · Grade ${escapeHtml(p.grade)}"></option>`).join("");
    $("player-options").innerHTML = opts;
    renderAdmin();
  }
  function renderAdmin() {
    $("admin-panel").classList.toggle("hidden", !state.user);
    if (!state.user) return;
    const players = values(state.players).sort((a,b)=>a.name.localeCompare(b.name));
    $("admin-player-body").innerHTML = players.map(p => `<tr><td>${escapeHtml(p.name)}</td><td>Grade ${escapeHtml(p.grade)}</td><td>
      <button class="small-button" data-edit-player="${escapeHtml(p.id)}">Edit</button><button class="small-button danger" data-delete-player="${escapeHtml(p.id)}">Delete</button></td></tr>`).join("") || '<tr><td colspan="3" class="empty">No players yet.</td></tr>';
    const matches = values(state.matches).sort((a,b)=>(b.createdAt||0)-(a.createdAt||0));
    $("admin-match-body").innerHTML = matches.map(m => {
      const p=matchPlayers(m); const result=m.result==="draw"?"Draw":m.result==="a"?`${p.a?.name||"?"} won`:`${p.b?.name||"?"} won`;
      return `<tr><td>${escapeHtml(p.a?.name||"?")} vs ${escapeHtml(p.b?.name||"?")}</td><td>${escapeHtml(result)}</td><td>${escapeHtml(m.date||"")}</td><td><button class="small-button danger" data-delete-match="${escapeHtml(m.id)}">Delete</button></td></tr>`;
    }).join("") || '<tr><td colspan="4" class="empty">No matches yet.</td></tr>';
  }
  function requireFirebase() {
    if (!window.ghafDb || !window.ghafAuth) { toast(window.GHAF_FIREBASE_ERROR || "Firebase has not loaded. Check your configuration and internet connection."); return false; }
    return true;
  }
  function listen() {
    if (!requireFirebase()) return;
    window.ghafDb.ref("grades/players").on("value", snap => { state.players=snap.val()||{}; render(); }, err => toast("Players: "+err.message));
    window.ghafDb.ref("grades/matches").on("value", snap => { state.matches=snap.val()||{}; render(); }, err => toast("Matches: "+err.message));
    window.ghafAuth.onAuthStateChanged(async user => {
      state.user = user;
      if (!user) { renderAdmin(); return; }
      try {
        const adminSnap = await window.ghafDb.ref("grades/admins/"+user.uid+"/role").once("value");
        if (adminSnap.val() !== "admin") { await window.ghafAuth.signOut(); toast("This account is not registered as a GHAF Grades administrator."); return; }
        renderAdmin(); $("admin-panel").scrollIntoView({behavior:"smooth"});
      } catch (e) { toast("Admin check failed: "+e.message); }
    });
  }
  $("admin-open").addEventListener("click", () => {
    if (state.user) $("admin-panel").scrollIntoView({behavior:"smooth"});
    else $("login-dialog").showModal();
  });
  $("login-form").addEventListener("submit", async e => {
    e.preventDefault(); $("login-error").textContent="";
    if (!requireFirebase()) return;
    try { await window.ghafAuth.signInWithEmailAndPassword($("login-email").value.trim(), $("login-password").value); $("login-dialog").close(); }
    catch (err) { $("login-error").textContent=err.message; }
  });
  $("admin-logout").addEventListener("click", () => window.ghafAuth.signOut());
  $("player-form").addEventListener("submit", async e => {
    e.preventDefault(); if (!state.user) return;
    const id=$("player-id").value, data={name:$("player-name").value.trim(),grade:Number($("player-grade").value),updatedAt:Date.now()};
    try {
      if (id) await window.ghafDb.ref("grades/players/"+id).update(data);
      else await window.ghafDb.ref("grades/players").push({...data,createdAt:Date.now()});
      resetPlayerForm(); toast(id?"Player updated.":"Player added.");
    } catch(err) { toast(err.message); }
  });
  function resetPlayerForm() { $("player-id").value=""; $("player-name").value=""; $("player-grade").value=""; $("player-form-title").textContent="Add a player"; $("player-cancel").classList.add("hidden"); }
  $("player-cancel").addEventListener("click", resetPlayerForm);
  $("match-date").value=dateToday;
  function resolvePlayer(text) {
    const clean=text.split(" · Grade ")[0].trim();
    return values(state.players).find(p => p.name.toLowerCase()===clean.toLowerCase());
  }
  $("match-form").addEventListener("submit", async e => {
    e.preventDefault(); if (!state.user) return;
    const a=resolvePlayer($("match-player-a").value), b=resolvePlayer($("match-player-b").value), result=$("match-result").value;
    if (!a || !b) return toast("Choose existing players from the suggestions.");
    if (a.id===b.id) return toast("A player cannot play against themselves.");
    if (!result) return toast("Choose a match result.");
    const data={playerA:a.id,playerB:b.id,result,date:$("match-date").value,createdAt:Date.now(),createdBy:state.user.uid};
    try { await window.ghafDb.ref("grades/matches").push(data); $("match-form").reset(); $("match-date").value=dateToday; toast("Match recorded."); }
    catch(err) { toast(err.message); }
  });
  document.addEventListener("click", async e => {
    const edit=e.target.closest("[data-edit-player]")?.dataset.editPlayer;
    const delPlayer=e.target.closest("[data-delete-player]")?.dataset.deletePlayer;
    const delMatch=e.target.closest("[data-delete-match]")?.dataset.deleteMatch;
    if (edit) { const p=state.players[edit]; if (!p) return; $("player-id").value=edit; $("player-name").value=p.name; $("player-grade").value=p.grade; $("player-form-title").textContent="Edit player"; $("player-cancel").classList.remove("hidden"); $("player-form").scrollIntoView({behavior:"smooth"}); }
    if (delPlayer && confirm("Delete this player? Existing match records will remain, but the player name may no longer resolve.")) {
      try { await window.ghafDb.ref("grades/players/"+delPlayer).remove(); toast("Player deleted."); } catch(err) { toast(err.message); }
    }
    if (delMatch && confirm("Permanently delete this match record?")) {
      try { await window.ghafDb.ref("grades/matches/"+delMatch).remove(); toast("Match deleted."); } catch(err) { toast(err.message); }
    }
  });
  if (window.GHAF_FIREBASE_ERROR) toast(window.GHAF_FIREBASE_ERROR);
  else if (window.ghafDb) listen();
  else window.addEventListener("load", () => { if (window.ghafDb) listen(); else toast(window.GHAF_FIREBASE_ERROR || "Firebase scripts did not load."); });
})();