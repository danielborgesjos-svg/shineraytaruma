import express from 'express';
import cors from 'cors';
import { PrismaClient } from '@prisma/client';
import dotenv from 'dotenv';
import path from 'path';
import multer from 'multer';
import fs from 'fs';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

dotenv.config();

const app = express();
const prisma = new PrismaClient();
const PORT = process.env.PORT || 3001;
const JWT_SECRET = process.env.JWT_SECRET || 'jarvis-shineray-360-elite';

// --- CONFIG MULTER ---
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = './uploads';
    if (!fs.existsSync(dir)) fs.mkdirSync(dir);
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + '-' + file.originalname);
  }
});
const upload = multer({ storage });

app.use(cors());
app.use(express.json());

// Resolve caminhos absolutos para produção
const publicPath = path.resolve(__dirname, '../public');
const uploadsPath = path.resolve(__dirname, '../uploads');

app.use('/uploads', express.static(uploadsPath));
app.use(express.static(publicPath));

// Health check para monitoramento de infra
app.get('/api/health', (req, res) => { res.json({ status: 'OK', timestamp: new Date(), env: process.env.NODE_ENV }); });

// --- MIDDLEWARE AUTH ---
const authenticateToken = (req: any, res: any, next: any) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'Acesso negado' });
  jwt.verify(token, JWT_SECRET, (err: any, user: any) => {
    if (err) return res.status(403).json({ error: 'Token expirado' });
    req.user = user;
    next();
  });
};

// --- AUTH ---
app.post('/api/auth/login', async (req, res) => {
  const { username, password } = req.body;
  try {
    const user = await prisma.user.findUnique({ where: { username } });
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ error: 'Credenciais inválidas' });
    }
    const token = jwt.sign({ id: user.id, username: user.username }, JWT_SECRET, { expiresIn: '12h' });
    res.json({ token, user: { id: user.id, username: user.username } });
  } catch (error) {
    res.status(500).json({ error: 'Erro de autenticação' });
  }
});

// --- PUBLIC ROUTES (SITE) ---

app.get('/api/vehicles', async (req, res) => {
  const { category, year, maxPrice, q } = req.query;
  try {
    const vehicles = await prisma.vehicle.findMany({
      where: {
        ...(category ? { category: String(category) } : {}),
        ...(year ? { OR: [{ yearManufacture: String(year) }, { yearModel: String(year) }] } : {}),
        ...(q ? { title: { contains: String(q) } } : {}),
      },
      orderBy: { createdAt: 'desc' }
    });

    let filtered = vehicles.map(v => ({
      ...v,
      images: JSON.parse(v.images),
      specs: v.specs ? JSON.parse(v.specs) : {}
    }));

    if (maxPrice) {
      const priceVal = parseFloat(String(maxPrice));
      filtered = filtered.filter(v => {
        const vPrice = parseFloat(v.price.replace(/[^\d]/g, '')) / 100;
        return vPrice <= priceVal;
      });
    }

    res.json(filtered);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao buscar estoque' });
  }
});

app.get('/api/categories', async (req, res) => {
  const cats = await prisma.category.findMany({ orderBy: { name: 'asc' } });
  res.json(cats);
});

app.get('/api/config', async (req, res) => {
  try {
    const configs = await prisma.siteConfig.findMany();
    const configMap: Record<string, any> = {};
    configs.forEach(c => {
      try { configMap[c.key] = JSON.parse(c.value); } catch { configMap[c.key] = c.value; }
    });
    res.json(configMap);
  } catch (error) {
    res.status(500).json({ error: 'Erro de sistema' });
  }
});

app.post('/api/leads', async (req, res) => {
  const { name, phone, email, moto, proposal, type, message } = req.body;
  try {
    const lead = await prisma.lead.create({
      data: { name, phone, email, moto, proposal, type, message }
    });
    res.status(201).json(lead);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao capturar lead' });
  }
});

// --- ADMIN ROUTES (SECURE) ---

app.post('/api/admin/upload', authenticateToken, upload.array('image', 10), (req, res) => {
  if (!req.files || (req.files as Express.Multer.File[]).length === 0) {
    return res.status(400).json({ error: 'Nenhum arquivo enviado' });
  }
  const urls = (req.files as Express.Multer.File[]).map(file => `/uploads/${file.filename}`);
  res.json({ urls });
});

app.get('/api/admin/stats', authenticateToken, async (req, res) => {
  try {
    const [vehiclesCount, leadsCount, latestLeads] = await Promise.all([
      prisma.vehicle.count(),
      prisma.lead.count(),
      prisma.lead.findMany({ take: 8, orderBy: { createdAt: 'desc' } })
    ]);
    res.json({ vehiclesCount, leadsCount, latestLeads });
  } catch (error) {
    res.status(500).json({ error: 'Erro de métricas' });
  }
});

app.post('/api/admin/vehicles', authenticateToken, async (req, res) => {
  const data = req.body;
  try {
    const vehicle = await prisma.vehicle.upsert({
      where: { id: data.id || 'new-uuid' },
      update: {
        ...data,
        id: undefined,
        images: JSON.stringify(data.images),
        specs: JSON.stringify(data.specs || {})
      },
      create: {
        ...data,
        id: data.title.toLowerCase().replace(/\s+/g, '-') + '-' + Date.now(),
        images: JSON.stringify(data.images),
        specs: JSON.stringify(data.specs || {})
      }
    });
    res.json(vehicle);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao salvar veículo' });
  }
});

app.delete('/api/admin/vehicles/:id', authenticateToken, async (req, res) => {
  try {
    await prisma.vehicle.delete({ where: { id: req.params.id } });
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'Erro ao remover' });
  }
});

// CATEGORIES CRUD
app.get('/api/admin/categories', authenticateToken, async (req, res) => {
  const cats = await prisma.category.findMany({ orderBy: { name: 'asc' } });
  res.json(cats);
});

app.post('/api/admin/categories', authenticateToken, async (req, res) => {
  const { id, name } = req.body;
  const slug = name.toLowerCase().replace(/\s+/g, '-');
  try {
    const cat = await prisma.category.upsert({
      where: { id: id || 'new-uid' },
      update: { name, slug },
      create: { name, slug }
    });
    res.json(cat);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao salvar categoria' });
  }
});

app.delete('/api/admin/categories/:id', authenticateToken, async (req, res) => {
  try {
    await prisma.category.delete({ where: { id: req.params.id } });
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'Erro ao remover' });
  }
});

app.post('/api/admin/config', authenticateToken, async (req, res) => {
  const configs = req.body;
  try {
    for (const [key, value] of Object.entries(configs)) {
      await prisma.siteConfig.upsert({
        where: { key },
        update: { value: JSON.stringify(value) },
        create: { key, value: JSON.stringify(value) }
      });
    }
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'Erro ao salvar configs' });
  }
});

app.get('/api/admin/leads', authenticateToken, async (req, res) => {
  const leads = await prisma.lead.findMany({ orderBy: { createdAt: 'desc' } });
  res.json(leads);
});

// --- ADMIN USER CRUD ---

app.get('/api/admin/users', authenticateToken, async (req, res) => {
  try {
    const users = await prisma.user.findMany({ select: { id: true, username: true } });
    res.json(users);
  } catch (error) {
    res.status(500).json({ error: 'Erro de gestão' });
  }
});

app.post('/api/admin/users', authenticateToken, async (req, res) => {
  const { username, password } = req.body;
  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({ data: { username, password: hashedPassword } });
    res.json({ id: user.id, username: user.username });
  } catch (error) {
    res.status(500).json({ error: 'Falha ao criar usuário' });
  }
});

app.delete('/api/admin/users/:id', authenticateToken, async (req, res) => {
  try {
    await prisma.user.delete({ where: { id: req.params.id } });
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'Falha ao remover' });
  }
});

app.listen(Number(PORT), '0.0.0.0', () => { 
  console.log(`🚀 Shineray Elite Arquitetura 360 UP at 0.0.0.0:${PORT}`); 
});
