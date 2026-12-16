import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { onValue, ref } from "firebase/database";
import { db, firebaseReady } from "../firebase";

const DataContext = createContext(null);

function normalizePlayers(value) {
  if (!value) return [];
  return Object.entries(value).map(([id, player]) => ({ id, ...player }));
}

function normalizeMatches(value) {
  if (!value) return [];
  return Object.entries(value).map(([id, match]) => ({ id, ...match }))
    .sort((a, b) => String(b.date || b.createdAt || "").localeCompare(String(a.date || a.createdAt || "")));
}

export function DataProvider({ children }) {
  const [players, setPlayers] = useState([]);
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [connectionError, setConnectionError] = useState("");

  useEffect(() => {
    if (!firebaseReady || !db) {
      setLoading(false);
      setConnectionError("Firebase isn't configured yet. Add your settings to the .env file.");
      return undefined;
    }

    let playersReady = false;
    let matchesReady = false;
    const finishLoading = () => {
      if (playersReady && matchesReady) setLoading(false);
    };

    const stopPlayers = onValue(ref(db, "grades/players"), (snapshot) => {
      setPlayers(normalizePlayers(snapshot.val()));
      playersReady = true;
      finishLoading();
    }, () => {
      setConnectionError("Couldn't load the player list. Check your Firebase database rules.");
      setLoading(false);
    });

    const stopMatches = onValue(ref(db, "grades/matches"), (snapshot) => {
      setMatches(normalizeMatches(snapshot.val()));
      matchesReady = true;
      finishLoading();
    }, () => {
      setConnectionError("Couldn't load match history. Check your Firebase database rules.");
      setLoading(false);
    });

    return () => {
      stopPlayers();
      stopMatches();
    };
  }, []);

  const value = useMemo(() => ({ players, matches, loading, connectionError }), [players, matches, loading, connectionError]);
  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

export function useGradesData() {
  const context = useContext(DataContext);
  if (!context) throw new Error("useGradesData must be used inside DataProvider");
  return context;
}