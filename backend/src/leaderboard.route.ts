import {Router} from "express";
import { createLeaderboardEntry, updateLeaderboardEntry } from "./leaderboard.controller";
const leaderboardRouter=Router();

leaderboardRouter.post('/leaderboardData',createLeaderboardEntry);
leaderboardRouter.patch('/updateLeaderboard',updateLeaderboardEntry);
export default leaderboardRouter;