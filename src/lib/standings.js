export function getPlayerStats(player, matches) {
  const playerId = player.id;
  const playerName = String(player.name || "").trim().toLowerCase();
  const played = matches.filter((match) => {
    const white = match.whiteId === playerId || String(match.white || "").trim().toLowerCase() === playerName;
    const black = match.blackId === playerId || String(match.black || "").trim().toLowerCase() === playerName;
    return white || black;
  });

  let wins = 0;
  let draws = 0;
  let losses = 0;

  for (const match of played) {
    const isWhite = match.whiteId === playerId || String(match.white || "").trim().toLowerCase() === playerName;
    const result = String(match.result || "");
    if (result === "1/2-1/2" || result === "draw") draws += 1;
    else if ((isWhite && result === "1-0") || (!isWhite && result === "0-1")) wins += 1;
    else if (result === "1-0" || result === "0-1") losses += 1;
  }

  return { played: wins + draws + losses, wins, draws, losses, points: wins + draws * 0.5 };
}

export function buildStandings(players, matches, grade) {
  return players
    .filter((player) => !grade || Number(player.grade) === Number(grade))
    .map((player) => ({ ...player, stats: getPlayerStats(player, matches) }))
    .sort((a, b) => b.stats.points - a.stats.points || b.stats.wins - a.stats.wins || a.name.localeCompare(b.name));
}

// Grade points are calculated from the existing match records. No match needs
// to be re-entered: player IDs connect historic results to the current roster.
export function getGradeStats(grade, players, matches) {
  const roster = players.filter((player) => Number(player.grade) === Number(grade));
  const byId = new Map(players.map((player) => [player.id, player]));
  const byName = new Map(players.map((player) => [String(player.name || "").trim().toLowerCase(), player]));
  let played = 0;
  let wins = 0;
  let draws = 0;
  let losses = 0;
  let points = 0;

  for (const match of matches) {
    const white = (match.whiteId && byId.get(match.whiteId)) || byName.get(String(match.white || "").trim().toLowerCase());
    const black = (match.blackId && byId.get(match.blackId)) || byName.get(String(match.black || "").trim().toLowerCase());
    const whiteGrade = Number(match.whiteGrade ?? white?.grade);
    const blackGrade = Number(match.blackGrade ?? black?.grade);
    const result = String(match.result || "");

    if (whiteGrade === Number(grade)) {
      if (result === "1-0") { wins += 1; points += 1; played += 1; }
      else if (result === "0-1") { losses += 1; played += 1; }
      else if (result === "1/2-1/2" || result === "draw") { draws += 1; points += 0.5; played += 1; }
    }
    if (blackGrade === Number(grade)) {
      if (result === "0-1") { wins += 1; points += 1; played += 1; }
      else if (result === "1-0") { losses += 1; played += 1; }
      else if (result === "1/2-1/2" || result === "draw") { draws += 1; points += 0.5; played += 1; }
    }
  }

  return { grade: Number(grade), players: roster.length, played, wins, draws, losses, points };
}

export function buildGradeStandings(players, matches) {
  return [9, 10, 11, 12]
    .map((grade) => getGradeStats(grade, players, matches))
    .sort((a, b) => b.points - a.points || b.wins - a.wins || a.grade - b.grade);
}

export function resultLabel(result) {
  if (result === "1-0") return "White won";
  if (result === "0-1") return "Black won";
  if (result === "1/2-1/2" || result === "draw") return "Draw";
  return result || "Result pending";
}
