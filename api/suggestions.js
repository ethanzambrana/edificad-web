import crypto from 'node:crypto';
import {
  checkRateLimit,
  getClientIp,
  isValidAdminKey,
  parseAdminKeys,
  readSuggestions,
  setNoStoreHeaders,
  writeSuggestions
} from './_security.js';

const ALLOWED_CATEGORIES = new Set([
  'Mejora del programa',
  'Nueva función',
  'Normativa y planos',
  'Soporte o capacitación',
  'Otro'
]);

const ALLOWED_STATUSES = new Set(['new', 'read', 'archived']);

const cleanText = (value, maxLength) => {
  if (typeof value !== 'string') return '';
  return value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim().slice(0, maxLength);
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

const summarize = (items) => ({
  total: items.length,
  new: items.filter((item) => item.status === 'new').length,
  read: items.filter((item) => item.status === 'read').length,
  archived: items.filter((item) => item.status === 'archived').length
});

export default async function handler(request, response) {
  setNoStoreHeaders(response);

  try {
    if (request.method === 'POST') {
      const ip = getClientIp(request);
      if (!checkRateLimit('suggest-post', ip, 8, 15 * 60 * 1000)) {
        return response.status(429).json({
          error: 'Has enviado varias sugerencias seguidas. Espera unos minutos para volver a enviar.'
        });
      }

      const body = parseBody(request);
      if (!body || typeof body !== 'object') {
        return response.status(400).json({ error: 'Formato de solicitud inválido.' });
      }

      // Honeypot anti-spam: si un bot llena este campo oculto, respondemos éxito sin guardar.
      if (typeof body.website === 'string' && body.website.trim().length > 0) {
        return response.status(201).json({ ok: true, id: 'accepted' });
      }

      const message = cleanText(body.message, 1500);
      if (message.length < 10) {
        return response.status(400).json({
          error: 'Escribe al menos 10 caracteres para que podamos entender tu sugerencia.'
        });
      }

      const name = cleanText(body.name, 80) || 'Anónimo';
      const role = cleanText(body.role, 60) || 'No especificado';
      const contact = cleanText(body.contact, 100);
      const rawCategory = cleanText(body.category, 50);
      const category = ALLOWED_CATEGORIES.has(rawCategory) ? rawCategory : 'Mejora del programa';

      const entry = {
        id: crypto.randomUUID(),
        createdAt: new Date().toISOString(),
        name,
        role,
        category,
        contact,
        message,
        status: 'new'
      };

      const existing = await readSuggestions();
      const updated = [entry, ...existing];
      await writeSuggestions(updated);

      return response.status(201).json({
        ok: true,
        id: entry.id,
        createdAt: entry.createdAt
      });
    }

    if (!parseAdminKeys().length) {
      return response.status(503).json({ error: 'El acceso privado no está configurado en el servidor.' });
    }

    if (!isValidAdminKey(request)) {
      return response.status(401).json({ error: 'No autorizado' });
    }

    if (request.method === 'GET') {
      const items = await readSuggestions();
      return response.status(200).json({
        suggestions: items,
        counts: summarize(items)
      });
    }

    if (request.method === 'PATCH') {
      const body = parseBody(request);
      const id = cleanText(body?.id, 64);
      const status = cleanText(body?.status, 16);

      if (!id || !ALLOWED_STATUSES.has(status)) {
        return response.status(400).json({ error: 'Datos inválidos para actualizar la sugerencia.' });
      }

      const items = await readSuggestions();
      const index = items.findIndex((item) => item.id === id);
      if (index === -1) {
        return response.status(404).json({ error: 'Sugerencia no encontrada.' });
      }

      items[index] = {
        ...items[index],
        status,
        updatedAt: new Date().toISOString()
      };
      await writeSuggestions(items);

      return response.status(200).json({
        suggestion: items[index],
        counts: summarize(items)
      });
    }

    if (request.method === 'DELETE') {
      const body = parseBody(request);
      const idFromQuery = typeof request.query?.id === 'string' ? request.query.id : '';
      const id = cleanText(body?.id || idFromQuery, 64);

      if (!id) {
        return response.status(400).json({ error: 'Falta el identificador de la sugerencia.' });
      }

      const items = await readSuggestions();
      const next = items.filter((item) => item.id !== id);
      if (next.length === items.length) {
        return response.status(404).json({ error: 'Sugerencia no encontrada.' });
      }

      await writeSuggestions(next);
      return response.status(200).json({
        ok: true,
        counts: summarize(next)
      });
    }

    return response.status(405).json({ error: 'Método no permitido' });
  } catch (error) {
    if (error?.message === 'MISSING_STORAGE_SECRET') {
      return response.status(503).json({
        error: 'Falta configurar ADMIN_ACCESS_KEYS o SUGGESTIONS_SECRET en el entorno.'
      });
    }
    console.error('Error en /api/suggestions:', error);
    return response.status(500).json({ error: 'No se pudo procesar el buzón de sugerencias.' });
  }
}
