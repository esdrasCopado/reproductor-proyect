// src/queues/video.queue.js
import { Queue } from 'bullmq';

const redisConnection = {
  host: process.env.REDIS_HOST || 'redis',
 port: Number(process.env.REDIS_PORT) || 6379
};

export const videoQueue = new Queue('video-transcoding', {
  connection: redisConnection,
});