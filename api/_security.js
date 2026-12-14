import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';

const BLOB_PATH = 'edificad/suggestions-vault.json';
const rateBuckets = new Map();

export const setNoStoreHeaders = (response) => {
  response.setHeader('Cache-Control', 'private, no-store, max-age=0');
  response.setHeader('Pragma', 'no-cache');
};

export const getClientIp = (request) => {
  const forwarded = request.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.trim()) {
    return forwarded.split(',')[0].trim();
  }
  return request.socket?.remoteAddress || 'unknown';
};

export const checkRateLimit = (bucketName, ip, maxRequests, windowMs) => {
  const now = Date.now();
  const key = `${bucketName}:${ip}`;
  const existing = rateBuckets.get(key) || [];
  const active = existing.filter((stamp) => now - stamp < windowMs);

  if (rateBuckets.size > 1000) {
    for (const [entryKey, stamps] of rateBuckets.entries()) {
      if (!stamps.some((stamp) => now - stamp < windowMs)) {
        rateBuckets.delete(entryKey);
      }
    }
  }

  if (active.length >= maxRequests) {
    rateBuckets.set(key, active);
    return false;
  }

  active.push(now);
  rateBuckets.set(key, active);
  return true;
};

export const parseAdminKeys = () => {
  const raw = process.env.ADMIN_ACCESS_KEYS;
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item) => typeof item === 'string' && item.trim().length > 0);
  } catch {
    return [];
  }
};

const sha256Buffer = (value) => crypto.createHash('sha256').update(String(value), 'utf8').digest();

export const isValidAdminKey = (request) => {
  const keys = parseAdminKeys();
  const provided = request.headers['x-admin-key'];
  if (!keys.length || typeof provided !== 'string' || !provided.length) {
    return false;
  }

  const providedHash = sha256Buffer(provided);
  let matched = false;
  for (const key of keys) {
    const candidateHash = sha256Buffer(key);
    if (crypto.timingSafeEqual(providedHash, candidateHash)) {
      matched = true;
    }
  }
  return matched;
};

const getEncryptionKey = () => {
  const secret = process.env.SUGGESTIONS_SECRET || parseAdminKeys()[0] || process.env.BLOB_READ_WRITE_TOKEN;
  if (!secret) {
    throw new Error('MISSING_STORAGE_SECRET');
  }
  return sha256Buffer(`edificad-vault:${secret}`);
};

const encryptPayload = (data) => {
  const key = getEncryptionKey();
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
  const plaintext = Buffer.from(JSON.stringify(data), 'utf8');
  const encrypted = Buffer.concat([cipher.update(plaintext), cipher.final()]);
  const tag = cipher.getAuthTag();
  return {
    v: 1,
    alg: 'aes-256-gcm',
    iv: iv.toString('base64'),
    tag: tag.toString('base64'),
    data: encrypted.toString('base64')
  };
};

const decryptPayload = (envelope) => {
  if (!envelope || envelope.v !== 1 || envelope.alg !== 'aes-256-gcm') {
    return [];
  }
  const key = getEncryptionKey();
  const decipher = crypto.createDecipheriv(
    'aes-256-gcm',
    key,
    Buffer.from(envelope.iv, 'base64')
  );
  decipher.setAuthTag(Buffer.from(envelope.tag, 'base64'));
  const decrypted = Buffer.concat([
    decipher.update(Buffer.from(envelope.data, 'base64')),
    decipher.final()
  ]);
  const parsed = JSON.parse(decrypted.toString('utf8'));
  return Array.isArray(parsed) ? parsed : [];
};

const getLocalFilePath = () => {
  const dir = process.env.EDIFICAD_DATA_DIR || path.join(process.cwd(), 'data');
  return path.join(dir, 'suggestions.enc.json');
};

export const readSuggestions = async () => {
  if (process.env.BLOB_READ_WRITE_TOKEN) {
    const { list } = await import('@vercel/blob');
    const { blobs } = await list({ prefix: BLOB_PATH, limit: 1 });
    if (!blobs.length) return [];
    const response = await fetch(blobs[0].url, { cache: 'no-store' });
    if (!response.ok) return [];
    const envelope = await response.json();
    return decryptPayload(envelope);
  }

  try {
    const raw = await fs.readFile(getLocalFilePath(), 'utf8');
    const envelope = JSON.parse(raw);
    return decryptPayload(envelope);
  } catch (error) {
    if (error?.code === 'ENOENT') return [];
    throw error;
  }
};

export const writeSuggestions = async (items) => {
  const bounded = Array.isArray(items) ? items.slice(0, 500) : [];
  const envelope = encryptPayload(bounded);

  if (process.env.BLOB_READ_WRITE_TOKEN) {
    const { put } = await import('@vercel/blob');
    await put(BLOB_PATH, JSON.stringify(envelope), {
      access: 'public',
      addRandomSuffix: false,
      allowOverwrite: true,
      contentType: 'application/json',
      cacheControlMaxAge: 0
    });
    return bounded;
  }

  const filePath = getLocalFilePath();
  await fs.mkdir(path.dirname(filePath), { recursive: true });
  await fs.writeFile(filePath, JSON.stringify(envelope, null, 2), 'utf8');
  return bounded;
};
