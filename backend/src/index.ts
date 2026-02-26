import express from "express";
import cors from "cors";
import leaderboardRouter from "./leaderboard.route";
import { redis, connectRedis } from "./redis";
import { syncLeaderboardToDB } from "./leaderboard.sync";
import { Server } from "socket.io";
import http from "http";
import { preloadFunction } from "./preload";
const port = 8080;
const app = express();
const server = http.createServer(app);
const io = new Server(server, {
    cors: {
        origin: "*"
    }
});
export { io };

app.use(cors());
app.use(express.json());
app.use("/leaderboard", leaderboardRouter);

async function startServer() {
  await connectRedis();
  await preloadFunction();
  setInterval(async () => {
    try {
      await syncLeaderboardToDB();
    } catch (err) {
      console.error("Sync error:", err);
    }
  }, 15 * 60 * 1000);

  io.on("connection", async (socket) => {
    console.log("Connected:", socket.id);

    try {
      const leaderboard = await redis.zRangeWithScores(
        "leaderboard",
        0,
        9,
        {REV:true}
      );
      const formattedLeaderboard = await Promise.all(
      leaderboard.map(async (entry) => {
        const user = await redis.hGetAll(`user:${entry.value}`);

        return {
          id: entry.value,
          username: user.username,
          score: entry.score,
        };
      })
    );
      socket.emit("leaderboardUpdate", formattedLeaderboard);
    } catch (err) {
      console.error("Socket error:", err);
    }
  });

  server.listen(port, () => {
    console.log("Server + Socket.IO running on port", port);
  });
}

startServer();