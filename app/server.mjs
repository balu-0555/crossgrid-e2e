import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PUBLIC_DIR = path.join(__dirname, 'public');
const PORT = Number(process.env.PORT || 4173);
const HOST = process.env.HOST || '127.0.0.1';

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
};

const PRODUCTS = [
  { id: 'cg-001', name: 'Mechanical Keyboard Pro', category: 'Peripherals', price: 129.99, stock: 12, description: 'Tactile hot-swappable keyboard with PBT keycaps.' },
  { id: 'cg-002', name: 'UltraWide 34" Monitor', category: 'Displays', price: 499.0, stock: 6, description: 'WQHD IPS curved display with 144Hz refresh rate.' },
  { id: 'cg-003', name: 'Ergonomic Wireless Mouse', category: 'Peripherals', price: 79.5, stock: 24, description: 'Low-latency dual-mode mouse with sculpted grip.' },
  { id: 'cg-004', name: 'USB-C Thunderbolt Dock', category: 'Accessories', price: 189.0, stock: 9, description: '12-in-1 docking station with 96W power delivery.' },
  { id: 'cg-005', name: 'Noise-Canceling Headset', category: 'Audio', price: 219.99, stock: 15, description: 'Studio-tuned ANC headset for calls and deep focus.' },
  { id: 'cg-006', name: '4K Studio Webcam', category: 'Accessories', price: 139.0, stock: 18, description: 'Auto-framing 4K camera with dual beamforming mics.' },
  { id: 'cg-007', name: 'Portable SSD 2TB', category: 'Storage', price: 169.99, stock: 20, description: 'Rugged NVMe external drive with 2000 MB/s read speeds.' },
  { id: 'cg-008', name: 'Compact Desk Speakers', category: 'Audio', price: 99.0, stock: 11, description: 'Balanced near-field stereo speakers with USB-C input.' },
];

const USERS = new Map([
  ['qa.user@crossgrid.io', { password: 'Password@123', role: 'standard', name: 'QA Tester' }],
  ['admin@crossgrid.io', { password: 'Admin@2026!', role: 'admin', name: 'Grid Admin' }],
  ['locked@crossgrid.io', { password: 'Password@123', role: 'locked', name: 'Locked Account' }],
]);

function sendJson(res, statusCode, payload) {
  res.writeHead(statusCode, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(payload));
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
      if (raw.length > 100_000) {
        reject(new Error('Payload too large'));
        req.destroy();
      }
    });
    req.on('end', () => {
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        reject(new Error('Invalid JSON'));
      }
    });
    req.on('error', reject);
  });
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url || '/', `http://${req.headers.host || `${HOST}:${PORT}`}`);

  if (url.pathname === '/health') {
    return sendJson(res, 200, { status: 'ok', service: 'crossgrid-store' });
  }

  if (url.pathname === '/api/products' && req.method === 'GET') {
    const query = (url.searchParams.get('q') || '').trim().toLowerCase();
    const category = (url.searchParams.get('category') || 'All').trim();
    const sort = (url.searchParams.get('sort') || 'featured').trim();

    if (query.length > 100) {
      return sendJson(res, 400, { error: 'Search query must not exceed 100 characters.' });
    }

    let items = PRODUCTS.filter((p) => {
      const matchesCategory = category === 'All' || p.category === category;
      const matchesQuery =
        !query ||
        p.name.toLowerCase().includes(query) ||
        p.description.toLowerCase().includes(query) ||
        p.category.toLowerCase().includes(query);
      return matchesCategory && matchesQuery;
    });

    if (sort === 'price-asc') items = [...items].sort((a, b) => a.price - b.price);
    if (sort === 'price-desc') items = [...items].sort((a, b) => b.price - a.price);
    if (sort === 'name-asc') items = [...items].sort((a, b) => a.name.localeCompare(b.name));

    return sendJson(res, 200, { items, total: items.length });
  }

  if (url.pathname === '/api/auth/login' && req.method === 'POST') {
    try {
      const { email = '', password = '' } = await readJsonBody(req);
      const trimmedEmail = String(email).trim().toLowerCase();
      const rawPassword = String(password);

      if (!trimmedEmail || !rawPassword) {
        return sendJson(res, 400, { error: 'Email and password are required.' });
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
        return sendJson(res, 400, { error: 'Please enter a valid email address.' });
      }
      if (rawPassword.length < 6) {
        return sendJson(res, 400, { error: 'Password must be at least 6 characters.' });
      }
      if (rawPassword.length > 64) {
        return sendJson(res, 400, { error: 'Password must not exceed 64 characters.' });
      }

      const user = USERS.get(trimmedEmail);
      if (!user || user.password !== rawPassword) {
        return sendJson(res, 401, { error: 'Invalid email or password.' });
      }
      if (user.role === 'locked') {
        return sendJson(res, 403, { error: 'This account has been locked. Contact support.' });
      }

      return sendJson(res, 200, {
        token: `cg-${Date.now()}`,
        user: { email: trimmedEmail, name: user.name, role: user.role },
      });
    } catch {
      return sendJson(res, 400, { error: 'Malformed login request.' });
    }
  }

  if (url.pathname === '/api/checkout' && req.method === 'POST') {
    try {
      const { fullName = '', email = '', postalCode = '', items = [] } = await readJsonBody(req);
      const name = String(fullName).trim();
      const mail = String(email).trim();
      const zip = String(postalCode).trim();

      if (!Array.isArray(items) || items.length === 0) {
        return sendJson(res, 400, { error: 'Your cart is empty.' });
      }
      if (name.length < 2 || name.length > 60) {
        return sendJson(res, 400, { error: 'Full name must be between 2 and 60 characters.' });
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail)) {
        return sendJson(res, 400, { error: 'Please enter a valid contact email.' });
      }
      if (!/^[A-Za-z0-9 -]{4,10}$/.test(zip)) {
        return sendJson(res, 400, { error: 'Postal code must be 4 to 10 alphanumeric characters.' });
      }

      const orderId = `CG-${Math.floor(100000 + Math.random() * 900000)}`;
      return sendJson(res, 201, { orderId, status: 'confirmed', itemCount: items.length });
    } catch {
      return sendJson(res, 400, { error: 'Malformed checkout request.' });
    }
  }

  let filePath = path.join(PUBLIC_DIR, url.pathname === '/' ? 'index.html' : url.pathname);
  if (!filePath.startsWith(PUBLIC_DIR)) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }

  if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    filePath = path.join(PUBLIC_DIR, 'index.html');
  }

  const ext = path.extname(filePath);
  res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
  fs.createReadStream(filePath).pipe(res);
});

server.listen(PORT, HOST, () => {
  console.log(`CrossGrid Store listening at http://${HOST}:${PORT}`);
});
