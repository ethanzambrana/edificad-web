import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import { readVideosConfig, setNoStoreHeaders } from './_security.js';

export default async function handler(request, response) {
  setNoStoreHeaders(response);
  if (!['GET', 'HEAD'].includes(request.method)) return response.status(405).end();
  const name = request.query?.name;
  if (typeof name !== 'string' || !/^edificad\/videos\/[a-zA-Z0-9._-]+\.(mp4|webm|mov)$/i.test(name)) {
    return response.status(404).end();
  }
  const token = process.env.BLOB_READ_WRITE_TOKEN;
  if (!token) return response.status(503).end();
  try {
    const config = await readVideosConfig();
    const src = '/api/media?name=' + encodeURIComponent(name);
    if (!config?.items?.some(item => item.visible !== false && item.src === src) && config?.heroVideo?.src !== src) {
      return response.status(404).end();
    }
    const { list } = await import('@vercel/blob');
    const { blobs } = await list({ prefix: name, limit: 10 });
    const blob = blobs.find(item => item.pathname === name);
    if (!blob) return response.status(404).end();
    const headers = { Authorization: 'Bearer ' + token };
    if (request.headers.range) headers.Range = request.headers.range;
    const upstream = await fetch(blob.url, { method: request.method, headers, redirect: 'error' });
    if (![200, 206, 416].includes(upstream.status)) return response.status(502).end();
    response.statusCode = upstream.status;
    for (const key of ['content-type', 'content-length', 'content-range', 'accept-ranges', 'etag']) {
      const value = upstream.headers.get(key);
      if (value) response.setHeader(key, value);
    }
    response.setHeader('Cache-Control', 'no-store');
    if (request.method === 'HEAD' || !upstream.body) return response.end();
    await pipeline(Readable.fromWeb(upstream.body), response);
  } catch {
    if (!response.headersSent) return response.status(502).end();
    response.destroy();
  }
}
