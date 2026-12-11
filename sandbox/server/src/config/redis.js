import Redis from 'ioredis';
import { deletePod } from '../k8s/pod.js';
import { deleteService } from '../k8s/service.js';

const redis = new Redis(process.env.REDIS_URI)
const subscriber = new Redis(process.env.REDIS_URI)  

export async function setRedisKey(sandboxId){
    await redis.set(`sandbox:${sandboxId}`, JSON.stringify({
        status: "active"
    }), "EX", 60 * 20);
};

subscriber.config('SET', 'notify-keyspace-events', 'Ex');
subscriber.subscribe('__keyevent@0__:expired');

subscriber.on('message', async (channel, key) => {
    console.log(`Key expired: ${key}`);

    const sandboxId = key.split(':')[1];

    await deletePod(sandboxId);
    await deleteService(sandboxId);
})
