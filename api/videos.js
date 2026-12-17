import {
  parseAdminKeys,
  readVideosConfig,
  setNoStoreHeaders,
  verifyAdminKey,
  writeVideosConfig
} from './_security.js';

const cleanText = (value, maxLength) => {
  if (typeof value !== 'string') return '';
  return value.replace(/[\u0000-\u001F\u007F]/g, '').trim().slice(0, maxLength);
};

const safeMediaSrc = (value) => {
  const text = cleanText(value, 500);
  if (!text) return '';
  if (/^media\/(?:uploads\/)?[a-zA-Z0-9._-]+$/.test(text) || /^\/api\/media\?name=edificad%2Fvideos%2F[a-zA-Z0-9._%-]+$/.test(text)) return text;
  try {
    const parsed = new URL(text);
    return ['https:', 'http:'].includes(parsed.protocol) ? parsed.href : '';
  } catch {
    return '';
  }
};

const sanitizeVideoItem = (item, index) => {
  if (!item || typeof item !== 'object') return null;
  const src = safeMediaSrc(item.src);
  const title = cleanText(item.title, 140);
  if (!src || !title) return null;

  const aspect = item.aspect === 'landscape' ? 'landscape' : 'portrait';
  const points = Array.isArray(item.points)
    ? item.points.map((p) => cleanText(p, 70)).filter(Boolean).slice(0, 4)
    : [];

  return {
    id: cleanText(item.id, 64) || `vid-${index + 1}`,
    src,
    aspect,
    kind: item.kind === 'external' ? 'external' : 'mp4',
    shortCategory: cleanText(item.shortCategory, 50) || 'DEMOSTRACIÓN',
    format: cleanText(item.format, 45) || (aspect === 'landscape' ? 'PANTALLA SOFTWARE · 16:9' : 'VIDEO VERTICAL · 9:16'),
    title,
    desc: cleanText(item.desc, 420),
    points,
    visible: item.visible !== false
  };
};

const parseBody = (request) => {
  if (request.body && typeof request.body === 'object') return request.body;
  if (typeof request.body === 'string' && request.body.trim()) {
    try {
      return JSON.parse(request.body);
    } catch {
      return null;
    }
  }
  return {};
};

export default async function handler(request, response) {
  try {
    if (request.method === 'GET') {
      response.setHeader('Cache-Control', 'no-store');
      const config = await readVideosConfig();
      if (!config) {
        return response.status(200).json({ heroVideo: null, items: null });
      }
      return response.status(200).json(config);
    }

    setNoStoreHeaders(response);
    if (request.method !== 'PUT') {
      return response.status(405).json({ error: 'Método no permitido' });
    }

    if (!parseAdminKeys().length) {
      return response.status(503).json({ error: 'El acceso privado no está configurado en el servidor.' });
    }

    const auth = verifyAdminKey(request);
    if (!auth.ok) {
      return response.status(401).json({ error: 'No autorizado' });
    }

    const body = parseBody(request);
    if (!body || !Array.isArray(body.items)) {
      return response.status(400).json({ error: 'Formato de catálogo de videos inválido.' });
    }

    const items = body.items
      .map((item, idx) => sanitizeVideoItem(item, idx))
      .filter(Boolean)
      .slice(0, 40);

    const heroSrc = safeMediaSrc(body.heroVideo?.src);
    const heroVideo = heroSrc
      ? {
          src: heroSrc,
          title: cleanText(body.heroVideo?.title, 120) || 'Presentación de EDIFICAD',
          subtitle: cleanText(body.heroVideo?.subtitle, 120) || 'Video inicial'
        }
      : null;

    const saved = await writeVideosConfig({
      heroVideo,
      items,
      updatedAt: new Date().toISOString(),
      updatedBy: auth.label
    });

    return response.status(200).json(saved);
  } catch (error) {
    console.error('Error en /api/videos:', error);
    return response.status(500).json({ error: 'No se pudo actualizar la lista de videos.' });
  }
}
