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

const sanitizeHolidayPromo = (raw) => {
  if (!raw || typeof raw !== 'object') return null;
  const rawBenefits = Array.isArray(raw.benefits) ? raw.benefits : [];
  const benefits = rawBenefits
    .map((b) => cleanText(b, 120))
    .filter(Boolean)
    .slice(0, 5);
  const rawDeadline = cleanText(raw.deadline, 32);
  const deadline = /^\d{4}-\d{2}-\d{2}$/.test(rawDeadline) ? rawDeadline : '2026-12-31';

  return {
    enabled: raw.enabled !== false,
    snowEnabled: raw.snowEnabled !== false,
    autoExpire: raw.autoExpire !== false,
    regularPrice:
      typeof raw.regularPrice === 'string' ? cleanText(raw.regularPrice, 40) : '$950 USD',
    promoPrice:
      typeof raw.promoPrice === 'string' ? cleanText(raw.promoPrice, 40) : '$480 USD',
    savingsLabel:
      typeof raw.savingsLabel === 'string'
        ? cleanText(raw.savingsLabel, 80)
        : '🔥 AHORRAS $470 USD · SOLO POR NAVIDAD HASTA EL 31 DE DICIEMBRE',
    topBadge: cleanText(raw.topBadge, 60) || '🎄 PROMO NAVIDAD · HASTA EL 31 DE DICIEMBRE',
    topMessage:
      cleanText(raw.topMessage, 190) ||
      '¡Feliz Navidad te desea EDIFICAD! Licencia oficial a solo $480 USD (Precio real $950 USD) válida únicamente hasta el 31 de diciembre.',
    badge: cleanText(raw.badge, 75) || '🎁 OFERTA EXCLUSIVA DE NAVIDAD Y FIN DE AÑO',
    title:
      cleanText(raw.title, 150) ||
      '¡Feliz Navidad, colegas ingenieros! Llévate EDIFICAD a precio especial de cierre de año.',
    description:
      cleanText(raw.description, 480) ||
      'Solo por esta Navidad y hasta el 31 de diciembre, adquiere tu licencia de EDIFICAD a $480 USD en lugar de su precio real de $950 USD. Empieza el nuevo año diseñando edificios sismorresistentes, memorias y planos en minutos.',
    benefits: benefits.length
      ? benefits
      : [
          'Precio exclusivo de Navidad: $480 USD (Precio real $950 USD — ahorras $470 USD)',
          'Válido únicamente por cierre de año hasta el 31 de diciembre',
          'Demostración personalizada en vivo aplicada a tus proyectos',
          'Acompañamiento directo en instalación, activación y puesta en marcha'
        ],
    deadline,
    whatsappMessage:
      cleanText(raw.whatsappMessage, 240) ||
      'adquirir la promoción navideña de EDIFICAD a $480 USD (precio real $950 USD) válida hasta el 31 de diciembre'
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
        return response.status(200).json({ heroVideo: null, items: null, holidayPromo: null });
      }
      return response.status(200).json({
        heroVideo: config.heroVideo ?? null,
        items: config.items ?? null,
        holidayPromo: config.holidayPromo ?? null,
        updatedAt: config.updatedAt,
        updatedBy: config.updatedBy
      });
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
    const hasItems = Array.isArray(body?.items);
    const hasPromo = Boolean(body?.holidayPromo && typeof body.holidayPromo === 'object');

    if (!body || (!hasItems && !hasPromo)) {
      return response.status(400).json({ error: 'Formato de catálogo o promoción inválido.' });
    }

    const existing = (await readVideosConfig()) || {};

    let items = existing.items ?? null;
    let heroVideo = existing.heroVideo ?? null;

    if (hasItems) {
      items = body.items
        .map((item, idx) => sanitizeVideoItem(item, idx))
        .filter(Boolean)
        .slice(0, 40);

      const heroSrc = safeMediaSrc(body.heroVideo?.src);
      heroVideo = heroSrc
        ? {
            src: heroSrc,
            title: cleanText(body.heroVideo?.title, 120) || 'Presentación de EDIFICAD',
            subtitle: cleanText(body.heroVideo?.subtitle, 120) || 'Video inicial'
          }
        : null;
    }

    const holidayPromo = hasPromo
      ? sanitizeHolidayPromo(body.holidayPromo)
      : existing.holidayPromo ?? null;

    const saved = await writeVideosConfig({
      heroVideo,
      items,
      holidayPromo,
      updatedAt: new Date().toISOString(),
      updatedBy: auth.label
    });

    return response.status(200).json(saved);
  } catch (error) {
    console.error('Error en /api/videos:', error);
    return response.status(500).json({ error: 'No se pudo actualizar la lista de videos.' });
  }
}
