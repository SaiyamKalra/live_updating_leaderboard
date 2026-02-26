import {redis} from "./redis";
import {PrismaClient} from "@prisma/client";
const prisma=new PrismaClient();
export async function preloadFunction(){
    try{
        const leaderboardData=await prisma.leaderboard.findMany({})
        if (leaderboardData.length === 0) {
            console.log("No users found.");
            return;
        }
        for(const entry of leaderboardData){
            await redis.zAdd("leaderboard",[
                {
                    value:entry.id.toString(),
                    score:entry.score,
                }
            ]);
            await redis.hSet(`user:${entry.id}`,{
                username:entry.username,
                email:entry.email,
            })
        }
        console.log("updated the redis");
    }
    catch(err){
        console.log(err);
    }
}