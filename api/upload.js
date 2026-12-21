import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { setNoStoreHeaders, verifyAdminKey } from './_security.js';

const ALLOWED_EXT = new Set(['.mp4', '.webm', '.mov']);

const safeFilename = (rawName = 'video.mp4') => {
  const base = path.basename(String(rawName));
  const ext = path.extname(base).toLowerCase();
  const validExt = ALLOWED_EXT.has(ext) ? ext : '.mp4';
  const stem = base
    .slice(0, base.length - ext.length)
    .toLowerCase()
    .replace(/[^a-z0-9-_]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40) || 'video';
  return `${Date.now()}-${crypto.randomBytes(3).toString('hex')}-${stem}${validExt}`;
};

export default async function handler(request, response) {
  setNoStoreHeaders(response);

  if (request.method === 'GET') {
    if (!verifyAdminKey(request).ok) return response.status(401).json({ error: 'No autorizado' });
    if (process.env.VERCEL && !process.env.BLOB_READ_WRITE_TOKEN) {
      return response.status(503).json({ error: 'El almacenamiento de videos no está conectado. Avisa al administrador.' });
    }
    return response.status(200).json({ mode: process.env.VERCEL ? 'blob' : 'local' });
  }

  if (request.method !== 'POST') {
    return response.status(405).json({ error: 'Método no permitido' });
  }

  const contentType = String(request.headers['content-type'] || '').toLowerCase();
  const isBlobClientProtocol =
    contentType.includes('application/json') && !request.query?.filename;

  // Modo Vercel Blob: subida directa desde navegador (soporta archivos > 4.5 MB)
  if (process.env.BLOB_READ_WRITE_TOKEN && isBlobClientProtocol) {
    try {
      const { handleUpload } = await import('@vercel/blob/client');
      const body = typeof request.body === 'string' ? JSON.parse(request.body) : request.body;

      const jsonResponse = await handleUpload({
        body,
        request,
        onBeforeGenerateToken: async (pathname, clientPayload) => {
          if (!/^edificad\/videos\/[a-zA-Z0-9._-]+\.(mp4|webm|mov)$/i.test(pathname)) throw new Error('Ruta de video inválida');
          let payloadObj = {};
          try {
            payloadObj = clientPayload ? JSON.parse(clientPayload) : {};
          } catch {
            payloadObj = {};
          }
          const syntheticReq = {
            headers: {
              'x-admin-key': request.headers['x-admin-key'] || payloadObj.adminKey || ''
            }
          };
          const auth = verifyAdminKey(syntheticReq);
          if (!auth.ok) {
            throw new Error('No autorizado');
          }
          return {
            allowedContentTypes: ['video/mp4', 'video/webm', 'video/quicktime'],
            maximumSizeInBytes: 120 * 1024 * 1024,
            tokenPayload: JSON.stringify({ user: auth.label })
          };
        },
        onUploadCompleted: async () => {}
      });

      return response.status(200).json(jsonResponse);
    } catch (error) {
      const status = error?.message === 'No autorizado' ? 401 : 400;
      return response.status(status).json({ error: error?.message || 'Error al subir video.' });
    }
  }

  // Modo local (server.mjs): guarda el binario en media/uploads/
  const auth = verifyAdminKey(request);
  if (!auth.ok) {
    return response.status(401).json({ error: 'No autorizado' });
  }

  if (!Buffer.isBuffer(request.rawBody) || request.rawBody.length === 0) {
    return response.status(400).json({ error: 'No se recibió ningún archivo de video.' });
  }

  const filename = safeFilename(request.query?.filename || 'video.mp4');
  const uploadsDir =
    process.env.EDIFICAD_UPLOADS_DIR || path.join(process.cwd(), 'media', 'uploads');
  await fs.mkdir(uploadsDir, { recursive: true });
  await fs.writeFile(path.join(uploadsDir, filename), request.rawBody);

  return response.status(201).json({
    url: `media/uploads/${filename}`
  });
}
