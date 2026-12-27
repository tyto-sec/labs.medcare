const express = require('express');
const crypto = require('crypto');
const net = require('net');
const http = require('http');
const https = require('https');
const path = require('path');
const { MongoClient } = require('mongodb');

const PORT = process.env.PORT || 3000;
const MONGO_URL = process.env.MONGO_URL || 'mongodb://db:27017';
const DB_NAME = 'medcare';
const SECRET = process.env.SESSION_SECRET || 'medcare-dev-secret';

const app = express();
app.disable('x-powered-by');
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public'), { extensions: ['html'] }));

let db;
async function connectWithRetry(attempt = 1) {
  try {
    const client = new MongoClient(MONGO_URL, { serverSelectionTimeoutMS: 3000 });
    await client.connect();
    db = client.db(DB_NAME);
    console.log('[medcare] conectado ao MongoDB');
  } catch (err) {
    console.error('[medcare] falha ao conectar no MongoDB:', err.message);
    if (attempt >= 30) process.exit(1);
    await new Promise((resolve) => setTimeout(resolve, 2000));
    return connectWithRetry(attempt + 1);
  }
}

function sign(username) {
  const payload = Buffer.from(username, 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', SECRET).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

function verify(token) {
  if (typeof token !== 'string' || !token.includes('.')) return null;
  const [payload, sig] = token.split('.');
  if (!payload || !sig) return null;
  const expected = crypto.createHmac('sha256', SECRET).update(payload).digest('base64url');
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  return Buffer.from(payload, 'base64url').toString('utf8');
}

function auth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  const username = verify(token);
  if (!username) return res.status(401).json({ error: 'Nao autenticado' });
  req.username = username;
  next();
}

function fetchUrl(raw) {
  return new Promise((resolve, reject) => {
    let parsed;
    try {
      parsed = new URL(raw);
    } catch {
      return reject(new Error('URL invalida'));
    }

    if (parsed.protocol === 'gopher:') {
      const host = parsed.hostname;
      const port = Number(parsed.port || 70);
      let payload = parsed.pathname || '';
      if (payload.startsWith('/')) payload = payload.slice(1);
      if (payload.startsWith('_')) payload = payload.slice(1);
      try {
        payload = decodeURIComponent(payload);
      } catch {
        return reject(new Error('payload gopher invalido'));
      }
      if (parsed.search) {
        try {
          payload += decodeURIComponent(parsed.search);
        } catch {
          payload += parsed.search;
        }
      }

      const socket = net.connect(port, host);
      let data = '';
      let finished = false;
      const finish = () => {
        if (finished) return;
        finished = true;
        socket.destroy();
        resolve(data);
      };
      socket.setTimeout(4000, finish);
      socket.on('connect', () => socket.write(payload));
      socket.on('data', (chunk) => {
        data += chunk.toString('latin1');
      });
      socket.on('end', finish);
      socket.on('error', (err) => {
        if (data) finish();
        else reject(err);
      });
      return;
    }

    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      const lib = parsed.protocol === 'https:' ? https : http;
      const req = lib.get(raw, { timeout: 6000 }, (res) => {
        let body = '';
        res.on('data', (chunk) => {
          body += chunk.toString('latin1');
        });
        res.on('end', () => resolve(body));
      });
      req.on('timeout', () => {
        req.destroy();
        resolve('');
      });
      req.on('error', reject);
      return;
    }

    reject(new Error(`Protocolo nao suportado: ${parsed.protocol}`));
  });
}

app.post('/api/login', async (req, res) => {
  try {
    const user = await db
      .collection('usuarios')
      .findOne({ usuario: req.body.usuario, senha: req.body.senha });
    if (!user) {
      return res.status(401).json({ error: 'Credenciais invalidas' });
    }
    return res.json({
      token: sign(user.usuario),
      nome: user.nome,
      cargo: user.cargo,
      email: user.email,
    });
  } catch (err) {
    return res.status(500).json({ error: `MongoError: ${err.message}` });
  }
});

app.get('/api/pacientes', auth, async (req, res) => {
  const list = await db
    .collection('pacientes')
    .find(
      {},
      { projection: { _id: 0, id: 1, nome: 1, nascimento: 1, medico_responsavel: 1 } }
    )
    .sort({ id: 1 })
    .toArray();
  res.json(list);
});

app.get('/api/prontuario/:id', auth, async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) {
    return res.status(400).json({ error: 'id invalido' });
  }
  const paciente = await db.collection('pacientes').findOne({ id }, { projection: { _id: 0 } });
  if (!paciente) {
    return res.status(404).json({ error: 'Prontuario nao encontrado' });
  }
  return res.json(paciente);
});

app.post('/api/exames/importar', auth, async (req, res) => {
  const url = req.body.url;
  if (typeof url !== 'string' || !url.trim()) {
    return res.status(400).json({ error: 'url obrigatoria' });
  }
  try {
    const resposta = await fetchUrl(url);
    return res.json({ ok: true, resposta });
  } catch (err) {
    return res.status(502).json({ error: err.message });
  }
});

connectWithRetry().then(() => {
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[medcare] portal no ar em http://0.0.0.0:${PORT}`);
  });
});
