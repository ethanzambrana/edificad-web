import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';

const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'edificad-test-'));
const tempUploadsDir = path.join(tempDir, 'uploads');
process.env.BLOB_READ_WRITE_TOKEN = '';
process.env.EDIFICAD_DATA_DIR = tempDir;
process.env.EDIFICAD_UPLOADS_DIR = tempUploadsDir;
process.env.ADMIN_ACCESS_KEYS = JSON.stringify({
  Reynaldo: 'clave-reynaldo-2026',
  Noelia: 'clave-noelia-2026',
  Alicia: 'clave-alicia-2026'
});
process.env.SUGGESTIONS_SECRET = 'secreto-aes-gcm-test-edificad';

const { createServer } = await import('../server.mjs');

let server;
let baseUrl;

test.before(async () => {
  server = createServer();
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const addr = server.address();
  baseUrl = `http://127.0.0.1:${addr.port}`;
});

test.after(async () => {
  await new Promise((resolve) => server.close(resolve));
  await fs.rm(tempDir, { recursive: true, force: true });
});

test('Sirve la página principal, admin y multimedia con cabeceras de seguridad', async () => {
  const home = await fetch(`${baseUrl}/`);
  assert.equal(home.status, 200);
  assert.equal(home.headers.get('x-content-type-options'), 'nosniff');
  assert.equal(home.headers.get('x-frame-options'), 'SAMEORIGIN');
  assert.ok(home.headers.get('content-security-policy')?.includes("script-src 'self'"));
  const html = await home.text();
  assert.ok(html.includes('media/6.mp4'));
  assert.ok(html.includes('Lic. Noelia Coca'));
  assert.ok(html.includes('Lic. Alicia Morales'));

  const videoRange = await fetch(`${baseUrl}/media/6.mp4`, {
    headers: { Range: 'bytes=0-1023' }
  });
  assert.equal(videoRange.status, 206);
  assert.match(videoRange.headers.get('content-range') || '', /^bytes 0-1023\//);

  const aliciaImg = await fetch(`${baseUrl}/media/foto%20de%20alicia.jpg`);
  assert.equal(aliciaImg.status, 200);

  const blockedServer = await fetch(`${baseUrl}/server.mjs`);
  assert.equal(blockedServer.status, 404);
});

test('Autenticación multi-usuario exige clave válida y devuelve el nombre', async () => {
  const wrong = await fetch(`${baseUrl}/api/auth`, {
    method: 'POST',
    headers: { 'x-admin-key': 'clave-incorrecta' }
  });
  assert.equal(wrong.status, 401);

  const ok = await fetch(`${baseUrl}/api/auth`, {
    method: 'POST',
    headers: { 'x-admin-key': 'clave-noelia-2026' }
  });
  assert.equal(ok.status, 200);
  const authBody = await ok.json();
  assert.equal(authBody.ok, true);
  assert.equal(authBody.user, 'Noelia');
});

test('Buzón privado de sugerencias valida, cifra en reposo y restringe lectura al admin', async () => {
  // Lectura pública bloqueada
  const unauthGet = await fetch(`${baseUrl}/api/suggestions`);
  assert.equal(unauthGet.status, 401);

  // Validación de longitud mínima
  const tooShort = await fetch(`${baseUrl}/api/suggestions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message: 'hola' })
  });
  assert.equal(tooShort.status, 400);

  // Envío válido
  const secretPhrase = 'Incluir reporte de derivas por piso según NBDS-23';
  const createRes = await fetch(`${baseUrl}/api/suggestions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: 'Ing. Prueba',
      role: 'Ingeniero estructural',
      category: 'Normativa y planos',
      contact: '70000000',
      message: secretPhrase,
      website: ''
    })
  });
  assert.equal(createRes.status, 201);
  const created = await createRes.json();
  assert.equal(created.ok, true);
  assert.ok(created.id);

  // Verificar que el archivo en disco está cifrado (no contiene texto plano)
  const rawStored = await fs.readFile(path.join(tempDir, 'suggestions.enc.json'), 'utf8');
  assert.equal(rawStored.includes(secretPhrase), false);
  assert.ok(rawStored.includes('aes-256-gcm'));

  // Honeypot anti-bot: responde 201 pero no guarda
  const spamRes = await fetch(`${baseUrl}/api/suggestions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      message: 'Este mensaje es de un bot spam automático',
      website: 'https://spam.example'
    })
  });
  assert.equal(spamRes.status, 201);

  // Admin lee y verifica que solo hay 1 sugerencia real
  const adminGet = await fetch(`${baseUrl}/api/suggestions`, {
    headers: { 'x-admin-key': 'clave-reynaldo-2026' }
  });
  assert.equal(adminGet.status, 200);
  const inbox = await adminGet.json();
  assert.equal(inbox.counts.total, 1);
  assert.equal(inbox.counts.new, 1);
  assert.equal(inbox.suggestions[0].message, secretPhrase);

  // Admin marca como leída
  const patchRes = await fetch(`${baseUrl}/api/suggestions`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      'x-admin-key': 'clave-alicia-2026'
    },
    body: JSON.stringify({ id: created.id, status: 'read' })
  });
  assert.equal(patchRes.status, 200);
  const patched = await patchRes.json();
  assert.equal(patched.counts.new, 0);
  assert.equal(patched.counts.read, 1);

  // Admin elimina
  const delRes = await fetch(`${baseUrl}/api/suggestions`, {
    method: 'DELETE',
    headers: {
      'Content-Type': 'application/json',
      'x-admin-key': 'clave-noelia-2026'
    },
    body: JSON.stringify({ id: created.id })
  });
  assert.equal(delRes.status, 200);
  const deleted = await delRes.json();
  assert.equal(deleted.counts.total, 0);
});

test('Gestión simplificada de videos y subida autenticada', async () => {
  const unauthPut = await fetch(`${baseUrl}/api/videos`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ items: [] })
  });
  assert.equal(unauthPut.status, 401);

  const uploadRes = await fetch(`${baseUrl}/api/upload?filename=demo-edificio.mp4`, {
    method: 'POST',
    headers: {
      'Content-Type': 'video/mp4',
      'x-admin-key': 'clave-noelia-2026'
    },
    body: Buffer.from('fake-mp4-content')
  });
  assert.equal(uploadRes.status, 201);
  const uploaded = await uploadRes.json();
  assert.match(uploaded.url, /^media\/uploads\/.*demo-edificio\.mp4$/);

  const putRes = await fetch(`${baseUrl}/api/videos`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      'x-admin-key': 'clave-noelia-2026'
    },
    body: JSON.stringify({
      heroVideo: { src: uploaded.url, title: 'Nuevo video portada', subtitle: 'Por Noelia' },
      items: [
        {
          id: 'nuevo-1',
          src: uploaded.url,
          aspect: 'landscape',
          shortCategory: 'DEMO DEL SOFTWARE',
          title: 'Nuevo edificio ejemplo'
        }
      ]
    })
  });
  assert.equal(putRes.status, 200);
  const saved = await putRes.json();
  assert.equal(saved.updatedBy, 'Noelia');

  const publicGet = await fetch(`${baseUrl}/api/videos`);
  assert.equal(publicGet.status, 200);
  const publicData = await publicGet.json();
  assert.equal(publicData.heroVideo.src, uploaded.url);
  assert.equal(publicData.items.length, 1);
});
