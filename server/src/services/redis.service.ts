import { createClient } from 'redis';
import dotenv from 'dotenv';
dotenv.config();

let isConnected = false;
const fallbackStore = new Map<string, string>();

const client = createClient({
  url: process.env.REDIS_URL ?? 'redis://localhost:6379',
  socket: {
    reconnectStrategy: (retries) => {
        if (retries > 5) {
            console.warn('[Redis] Max retries reached - switching to In-Memory Fallback');
            return false; // Stop reconnecting
        }
        return Math.min(retries * 100, 3000);
    },
    connectTimeout: 5000,
  },
});

client.on('error', (err) => {
    // console.error('[Redis] Error:', err.message);
    isConnected = false;
});
client.on('connect', () => {
    console.log('[Redis] Connected');
    isConnected = true;
});

export const connectRedis = async (): Promise<void> => {
  try {
    await client.connect();
    isConnected = true;
    console.log('[Redis] Ready');
  } catch (err) {
    console.error('[Redis] Failed to connect, using In-Memory fallback.');
    isConnected = false;
  }
};

export const get = async (key: string): Promise<string | null> => {
  if (!isConnected) return fallbackStore.get(key) ?? null;
  const result = await client.get(key).catch(() => null);
  if (result === null || result === undefined) return fallbackStore.get(key) ?? null;
  return typeof result === 'string' ? result : (result as any).toString();
};

export const set = async (
  key: string,
  value: string,
  ttlSeconds?: number
): Promise<void> => {
  if (!isConnected) {
     fallbackStore.set(key, value);
     return;
  }
  try {
    if (ttlSeconds) await client.setEx(key, ttlSeconds, value);
    else await client.set(key, value);
  } catch (err) {
    fallbackStore.set(key, value);
  }
};

export const hGetAll = async (key: string): Promise<Record<string, string>> => {
  if (!isConnected) return {};
  try {
    const result = await client.hGetAll(key);
    const stringified: Record<string, string> = {};
    for (const [k, v] of Object.entries(result)) {
      stringified[k] = typeof v === 'string' ? v : (v as any).toString();
    }
    return stringified;
  } catch {
    return {};
  }
};

export const del = async (key: string): Promise<void> => {
  if (!isConnected) {
    fallbackStore.delete(key);
    return;
  }
  await client.del(key).catch(() => fallbackStore.delete(key));
};

export const healthCheck = async (): Promise<boolean> => {
  if (!isConnected) return false;
  try {
    await client.ping();
    return true;
  } catch {
    return false;
  }
};

export const disconnectRedis = async (): Promise<void> => {
  if (isConnected) {
    try {
      await client.disconnect();
      isConnected = false;
    } catch (err) {
      // Ignore teardown disconnect errors
    }
  }
};

export default client;
