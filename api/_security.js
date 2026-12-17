import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';

const SUGGESTIONS_BLOB_PATH = 'edificad/suggestions-vault.json';
const VIDEOS_BLOB_PATH = 'edificad/videos-config.json';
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

/**
 * Soporta ADMIN_ACCESS_KEYS como arreglo ["clave1","clave2","clave3"]
 * o como objeto {"Reynaldo":"clave1","Noelia":"clave2","Alicia":"clave3"}.
 */
export const parseAdminEntries = () => {
  const raw = process.env.ADMIN_ACCESS_KEYS;
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed
        .filter((item) => typeof item === 'string' && item.trim().length > 0)
        .map((key, index) => ({ label: `Equipo ${index + 1}`, key: key.trim() }));
    }
    if (parsed && typeof parsed === 'object') {
      return Object.entries(parsed)
        .filter(([, key]) => typeof key === 'string' && key.trim().length > 0)
        .map(([label, key]) => ({ label: String(label).trim() || 'Equipo', key: key.trim() }));
    }
    return [];
  } catch {
    return [];
  }
};

export const parseAdminKeys = () => parseAdminEntries().map((entry) => entry.key);

const sha256Buffer = (value) => crypto.createHash('sha256').update(String(value), 'utf8').digest();

export const verifyAdminKey = (request) => {
  const entries = parseAdminEntries();
  const provided = request.headers['x-admin-key'];
  if (!entries.length || typeof provided !== 'string' || !provided.length) {
    return { ok: false, label: '' };
  }

  const providedHash = sha256Buffer(provided);
  let matchedLabel = '';
  for (const entry of entries) {
    const candidateHash = sha256Buffer(entry.key);
    if (crypto.timingSafeEqual(providedHash, candidateHash)) {
      matchedLabel = entry.label;
    }
  }
  return { ok: Boolean(matchedLabel), label: matchedLabel };
};

export const isValidAdminKey = (request) => verifyAdminKey(request).ok;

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

const getLocalDataPath = (filename) => {
  const dir = process.env.EDIFICAD_DATA_DIR || path.join(process.cwd(), 'data');
  return path.join(dir, filename);
};

export const readSuggestions = async () => {
  if (process.env.BLOB_READ_WRITE_TOKEN) {
    const { list } = await import('@vercel/blob');
    const { blobs } = await list({ prefix: SUGGESTIONS_BLOB_PATH, limit: 1 });
    if (!blobs.length) return [];
    const { get } = await import('@vercel/blob');
    const result = await get(blobs[0].pathname, { access: 'private', useCache: false });
    if (!result || result.statusCode !== 200) throw new Error('PRIVATE_BLOB_READ_FAILED');
    const response = new Response(result.stream);
    if (!response.ok) return [];
    const envelope = await response.json();
    return decryptPayload(envelope);
  }

  try {
    const raw = await fs.readFile(getLocalDataPath('suggestions.enc.json'), 'utf8');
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
    await put(SUGGESTIONS_BLOB_PATH, JSON.stringify(envelope), {
      access: 'private',
      addRandomSuffix: false,
      allowOverwrite: true,
      contentType: 'application/json',
      cacheControlMaxAge: 0
    });
    return bounded;
  }

  const filePath = getLocalDataPath('suggestions.enc.json');
  await fs.mkdir(path.dirname(filePath), { recursive: true });
  await fs.writeFile(filePath, JSON.stringify(envelope, null, 2), 'utf8');
  return bounded;
};

export const readVideosConfig = async () => {
  if (process.env.BLOB_READ_WRITE_TOKEN) {
    const { list } = await import('@vercel/blob');
    const { blobs } = await list({ prefix: VIDEOS_BLOB_PATH, limit: 1 });
    if (!blobs.length) return null;
    const { get } = await import('@vercel/blob');
    const result = await get(blobs[0].pathname, { access: 'private', useCache: false });
    if (!result || result.statusCode !== 200) throw new Error('PRIVATE_BLOB_READ_FAILED');
    const response = new Response(result.stream);
    if (!response.ok) return null;
    return await response.json();
  }

  try {
    const raw = await fs.readFile(getLocalDataPath('videos.json'), 'utf8');
    return JSON.parse(raw);
  } catch (error) {
    if (error?.code === 'ENOENT') return null;
    throw error;
  }
};

export const writeVideosConfig = async (config) => {
  if (process.env.BLOB_READ_WRITE_TOKEN) {
    const { put } = await import('@vercel/blob');
    await put(VIDEOS_BLOB_PATH, JSON.stringify(config), {
      access: 'private',
      addRandomSuffix: false,
      allowOverwrite: true,
      contentType: 'application/json',
      cacheControlMaxAge: 0
    });
    return config;
  }

  const filePath = getLocalDataPath('videos.json');
  await fs.mkdir(path.dirname(filePath), { recursive: true });
  await fs.writeFile(filePath, JSON.stringify(config, null, 2), 'utf8');
  return config;
};
