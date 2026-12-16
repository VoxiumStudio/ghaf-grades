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

export function resultLabel(result) {
  if (result === "1-0") return "White won";
  if (result === "0-1") return "Black won";
  if (result === "1/2-1/2" || result === "draw") return "Draw";
  return result || "Result pending";
}