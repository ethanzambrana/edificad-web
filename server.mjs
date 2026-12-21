import fs from 'node:fs';
import fsp from 'node:fs/promises';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import authHandler from './api/auth.js';
import suggestionsHandler from './api/suggestions.js';
import uploadHandler from './api/upload.js';
import videosHandler from './api/videos.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT || 4173);

const loadEnvFile = (filePath) => {
  if (!fs.existsSync(filePath)) return;
  const content = fs.readFileSync(filePath, 'utf8');
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const eqIndex = line.indexOf('=');
    if (eqIndex <= 0) continue;
    const key = line.slice(0, eqIndex).trim();
    let value = line.slice(eqIndex + 1).trim();
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    }
    if (process.env[key] === undefined) {
      process.env[key] = value;
    }
  }
};

loadEnvFile(path.join(__dirname, '.env.local'));
loadEnvFile(path.join(__dirname, '.env'));

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.mp4': 'video/mp4',
  '.ico': 'image/x-icon'
};

const SECURITY_HEADERS = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'SAMEORIGIN',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
  'Content-Security-Policy':
    "default-src 'self'; script-src 'self' https://esm.sh; style-src 'self' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data: https:; media-src 'self' blob: https://*.public.blob.vercel-storage.com; connect-src 'self' https://esm.sh https://*.blob.vercel-storage.com https://vercel.com; frame-src 'self' https://www.youtube.com https://www.youtube-nocookie.com https://www.tiktok.com; frame-ancestors 'self'; base-uri 'self'; form-action 'self'"
};

const readRawBody = (req, maxBytes = 120 * 1024 * 1024) =>
  new Promise((resolve, reject) => {
    const chunks = [];
    let total = 0;
    req.on('data', (chunk) => {
      total += chunk.length;
      if (total > maxBytes) {
        reject(new Error('PAYLOAD_TOO_LARGE'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => resolve(Buffer.concat(chunks)));
    req.on('error', reject);
  });

const readJsonBody = (req) =>
  new Promise((resolve, reject) => {
    const chunks = [];
    let total = 0;
    req.on('data', (chunk) => {
      total += chunk.length;
      if (total > 64 * 1024) {
        reject(new Error('PAYLOAD_TOO_LARGE'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      const raw = Buffer.concat(chunks).toString('utf8');
      if (!raw.trim()) return resolve({});
      try {
        resolve(JSON.parse(raw));
      } catch {
        resolve(raw);
      }
    });
    req.on('error', reject);
  });

const enhanceResponse = (res) => {
  res.status = (code) => {
    res.statusCode = code;
    return res;
  };
  res.json = (payload) => {
    if (!res.headersSent) {
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
    }
    res.end(JSON.stringify(payload));
    return res;
  };
  return res;
};

const serveStatic = async (req, res, pathname) => {
  let cleanPath = decodeURIComponent(pathname);
  if (cleanPath === '/') cleanPath = '/index.html';
  else if (cleanPath === '/admin') cleanPath = '/admin.html';

  const resolved = path.resolve(__dirname, `.${cleanPath}`);
  const rootPrefix = __dirname.endsWith(path.sep) ? __dirname : `${__dirname}${path.sep}`;
  if (!resolved.startsWith(rootPrefix)) {
    res.writeHead(403, SECURITY_HEADERS);
    res.end('Prohibido');
    return;
  }

  // Bloquea acceso directo a archivos privados/servidor desde HTTP
  const relative = path.relative(__dirname, resolved).replace(/\\/g, '/');
  if (
    relative.startsWith('api/') ||
    relative.startsWith('data/') ||
    relative.startsWith('tests/') ||
    relative.startsWith('.env') ||
    relative === 'server.mjs' ||
    relative === 'package.json'
  ) {
    res.writeHead(404, SECURITY_HEADERS);
    res.end('No encontrado');
    return;
  }

  let stat;
  try {
    stat = await fsp.stat(resolved);
    if (!stat.isFile()) throw new Error('NOT_FILE');
  } catch {
    res.writeHead(404, SECURITY_HEADERS);
    res.end('No encontrado');
    return;
  }

  const ext = path.extname(resolved).toLowerCase();
  const contentType = MIME_TYPES[ext] || 'application/octet-stream';
  const baseHeaders = { ...SECURITY_HEADERS, 'Content-Type': contentType };

  if (ext === '.mp4' && req.headers.range) {
    const match = /^bytes=(\d+)-(\d*)$/.exec(req.headers.range);
    if (match) {
      const start = Number(match[1]);
      const end = match[2] ? Math.min(Number(match[2]), stat.size - 1) : stat.size - 1;
      if (start <= end && start < stat.size) {
        res.writeHead(206, {
          ...baseHeaders,
          'Accept-Ranges': 'bytes',
          'Content-Range': `bytes ${start}-${end}/${stat.size}`,
          'Content-Length': end - start + 1
        });
        fs.createReadStream(resolved, { start, end }).pipe(res);
        return;
      }
    }
  }

  res.writeHead(200, {
    ...baseHeaders,
    'Accept-Ranges': ext === '.mp4' ? 'bytes' : 'none',
    'Content-Length': stat.size
  });
  fs.createReadStream(resolved).pipe(res);
};

export const createServer = () =>
  http.createServer(async (req, res) => {
    try {
      const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
      for (const [key, value] of Object.entries(SECURITY_HEADERS)) {
        res.setHeader(key, value);
      }

      if (
        url.pathname === '/api/auth' ||
        url.pathname === '/api/suggestions' ||
        url.pathname === '/api/videos' ||
        url.pathname === '/api/upload'
      ) {
        const wrappedRes = enhanceResponse(res);
        req.query = Object.fromEntries(url.searchParams.entries());
        if (url.pathname === '/api/upload') {
          if (req.method === 'POST') {
            const isJsonUpload = String(req.headers['content-type'] || '')
              .toLowerCase()
              .includes('application/json');
            try {
              if (isJsonUpload && !req.query.filename) {
                req.body = await readJsonBody(req);
              } else {
                req.rawBody = await readRawBody(req);
              }
            } catch {
              wrappedRes.status(413).json({ error: 'El video excede el tamaño máximo permitido (120 MB).' });
              return;
            }
          }
          await uploadHandler(req, wrappedRes);
          return;
        }
        if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method || '')) {
          try {
            req.body = await readJsonBody(req);
          } catch {
            wrappedRes.status(413).json({ error: 'Solicitud demasiado grande.' });
            return;
          }
        }
        if (url.pathname === '/api/auth') {
          await authHandler(req, wrappedRes);
          return;
        }
        if (url.pathname === '/api/videos') {
          await videosHandler(req, wrappedRes);
          return;
        }
        await suggestionsHandler(req, wrappedRes);
        return;
      }

      await serveStatic(req, res, url.pathname);
    } catch (error) {
      console.error('Error en servidor:', error);
      if (!res.headersSent) {
        res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
      }
      res.end('Error interno del servidor');
    }
  });

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const server = createServer();
  server.listen(PORT, () => {
    console.log(`EDIFICAD web disponible en http://localhost:${PORT}`);
    console.log(`Buzón privado en http://localhost:${PORT}/admin.html`);
  });
}
