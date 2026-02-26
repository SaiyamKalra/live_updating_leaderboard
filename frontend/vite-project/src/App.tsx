import "./App.css";
import { useEffect, useState } from "react";
import { io } from "socket.io-client";
interface Player {
  id: string;
  username: string;
  score: number;
}
const socket = io("http://localhost:8080");
function App() {
  const [players, setPlayers] = useState<Player[]>([]);
  useEffect(() => {
    socket.on("leaderboardUpdate", (data: Player[]) => {
      setPlayers(data);
    });
    return () => {
      socket.off("leaderboardUpdate");
    };
  }, []);
  return (
    <div className="page">
      <div className="leaderboard">
        <h1>🏆 Leaderboard</h1>

        <div className="table">
          <div className="table-header">
            <span>Rank</span>
            <span>Player</span>
            <span>Score</span>
          </div>

          {players.map((player, index) => (
            <div
              key={player.id}
              className={`row ${index < 10 ? `top-${index + 1}` : ""}`}
            >
              <span className="rank">#{index + 1}</span>
              <span className="player">{player.username}</span>
              <span className="score">{player.score}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default App;
