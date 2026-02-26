import {RequestHandler} from "express";
import { redis} from "./redis";
import {PrismaClient} from '@prisma/client';
import {io} from "./index";
const prisma=new PrismaClient();
export const createLeaderboardEntry:RequestHandler=async(req,res)=>{
    try{
        const leaderboardData=req.body;
        const leaderboardEntry=await prisma.leaderboard.create({
            data:{
                username:leaderboardData.username,
                email:leaderboardData.email,
                score:leaderboardData.score,
            }
        });
        await redis.zAdd("leaderboard",[
            {
                score:leaderboardEntry.score,
                value:leaderboardEntry.id.toString(),        
            }
        ]);
        await redis.hSet(`user:${leaderboardEntry.id}`,{
            username:leaderboardEntry.username,
            email:leaderboardEntry.email,
        });
        return res.status(201).json({
            message:"Message received",
            id:leaderboardEntry.id,
        })
    }
    catch(err){
        console.log(err);
        return res.status(500).json({
            message:"Internal server error",
        })
    }
}

export const updateLeaderboardEntry:RequestHandler=async(req,res)=>{
    try{
        const userId=req.body.id;
        const totalIncreaseScore=Number(req.body.score);
        await redis.zIncrBy("leaderboard",totalIncreaseScore,userId);
        const leaderboard=await redis.zRangeWithScores("leaderboard",0,9,{REV:true},);
        const formattedLeaderboard=await Promise.all(
            leaderboard.map(async (entry)=>{
                const user=await redis.hGetAll(`user:${entry.value}`);
                return {
                    id:entry.value,
                    username:user.username,
                    score:entry.score,
                }
            })
        )
        io.emit("leaderboardUpdate",formattedLeaderboard);
        return res.json({
            message:"Score updated",
        })
    }
    catch(err){
        console.log(err);
        return res.status(500).json({
            message:"Internal server error",
        })
    }
}


