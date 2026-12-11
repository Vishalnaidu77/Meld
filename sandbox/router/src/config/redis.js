import Redis from 'ioredis';

const redis = new Redis(process.env.REDIS_URI);

redis.on("connect", () => {
    console.log(`Connected to Redis successfully`);
})

export async function refreshTtl(sandboxId){
    await redis.expire(`sandbox:${sandboxId}`, 60 * 20);
}