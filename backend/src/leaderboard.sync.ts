import {redis} from "./redis";
import { PrismaClient } from "@prisma/client";

const prisma=new PrismaClient();

export async function syncLeaderboardToDB(){
    try{
        const leaderboardData = await redis.zRangeWithScores(
            "leaderboard",
            0,
            -1
        );
        await prisma.$transaction(async(tx)=>{
            for(const entry of leaderboardData){
                await tx.leaderboard.update({
                    where:{
                        id: entry.value,
                    },
                    data:{
                        score:entry.score,
                    }
                })
            }
        });
        console.log("Leaderboard synced");
    }
    catch(err){
        console.error("Sync failed: ",err);
    }
}