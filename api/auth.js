import {
  checkRateLimit,
  getClientIp,
  isValidAdminKey,
  parseAdminKeys,
  setNoStoreHeaders
} from './_security.js';

export default function handler(request, response) {
  setNoStoreHeaders(response);

  if (request.method !== 'POST') {
    return response.status(405).json({ error: 'Método no permitido' });
  }

  if (!parseAdminKeys().length) {
    return response.status(503).json({ error: 'El acceso privado aún no está configurado en el servidor.' });
  }

  const ip = getClientIp(request);
  if (!checkRateLimit('auth', ip, 15, 15 * 60 * 1000)) {
    return response.status(429).json({ error: 'Demasiados intentos. Espera unos minutos antes de reintentar.' });
  }

  if (!isValidAdminKey(request)) {
    return response.status(401).json({ error: 'Clave incorrecta o sin autorización.' });
  }

  return response.status(204).end();
}
