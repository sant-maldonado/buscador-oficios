import { Router, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { prisma } from '../index';
import { AuthRequest, authenticate } from '../middleware/auth';

const router = Router();
const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret';

const JWT_EXPIRES_IN = '7d';

function generateToken(userId: number, userType: 'professional' | 'client') {
  return jwt.sign({ userId, userType }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
}

const registerProfessionalSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  phone: z.string().min(7),
  password: z.string().min(6),
  trade: z.enum(['PLOMERO', 'GASISTA', 'ELECTRICISTA', 'PINTOR', 'CARPINTERO', 'ALBANIL', 'CERRAJERO', 'JARDINERO', 'TECHISTA', 'PISCINERO', 'OTRO']),
  province: z.string().min(2),
  city: z.string().min(2),
  address: z.string().optional(),
  description: z.string().optional(),
  documentId: z.string().optional(),
});

const registerClientSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  phone: z.string().optional(),
  password: z.string().min(6),
});

router.post('/register/professional', async (req, res: Response) => {
  try {
    const data = registerProfessionalSchema.parse(req.body);
    const existing = await prisma.professional.findUnique({ where: { email: data.email } });
    if (existing) return res.status(409).json({ error: 'Email ya registrado' });

    const password = await bcrypt.hash(data.password, 10);
    const professional = await prisma.professional.create({
      data: { ...data, password },
      select: { id: true, name: true, email: true, trade: true, province: true, city: true },
    });

    const token = generateToken(professional.id, 'professional');
    return res.status(201).json({ token, user: professional });
  } catch (err) {
    if (err instanceof z.ZodError) return res.status(400).json({ error: err.errors });
    console.error(err);
    const msg = process.env.NODE_ENV === 'production' ? 'Error interno' : (err as Error).message;
    return res.status(500).json({ error: msg });
  }
});

router.post('/register/client', async (req, res: Response) => {
  try {
    const data = registerClientSchema.parse(req.body);
    const existing = await prisma.client.findUnique({ where: { email: data.email } });
    if (existing) return res.status(409).json({ error: 'Email ya registrado' });

    const password = await bcrypt.hash(data.password, 10);
    const client = await prisma.client.create({
      data: { ...data, password },
      select: { id: true, name: true, email: true },
    });

    const token = generateToken(client.id, 'client');
    return res.status(201).json({ token, user: client });
  } catch (err) {
    if (err instanceof z.ZodError) return res.status(400).json({ error: err.errors });
    console.error(err);
    const msg = process.env.NODE_ENV === 'production' ? 'Error interno' : (err as Error).message;
    return res.status(500).json({ error: msg });
  }
});

router.post('/login', async (req, res: Response) => {
  try {
    const { email, password, type } = req.body;
    if (!email || !password) return res.status(400).json({ error: 'Email y contraseña requeridos' });

    const userType = type || 'professional';
    let user: any = null;

    console.log(`[LOGIN] Intentando login como ${userType}: ${email}`);

    if (userType === 'professional') {
      user = await prisma.professional.findUnique({ where: { email } });
    } else {
      user = await prisma.client.findUnique({ where: { email } });
    }

    if (!user) {
      console.log(`[LOGIN] Usuario no encontrado: ${email} (tipo: ${userType})`);
      return res.status(401).json({ error: 'Credenciales inválidas' });
    }

    console.log(`[LOGIN] Usuario encontrado: ${user.name}, comparando contraseña...`);
    const valid = await bcrypt.compare(password, user.password);
    if (!valid) {
      console.log(`[LOGIN] Contraseña incorrecta para: ${email}`);
      return res.status(401).json({ error: 'Credenciales inválidas' });
    }

    const token = generateToken(user.id, userType);

    if (userType === 'professional') {
      const { password: _, ...rest } = user;
      return res.json({ token, user: rest });
    } else {
      const { password: _, ...rest } = user;
      return res.json({ token, user: rest });
    }
  } catch (err) {
    console.error(err);
    const msg = process.env.NODE_ENV === 'production' ? 'Error interno' : (err as Error).message;
    return res.status(500).json({ error: msg });
  }
});

router.get('/me', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    if (req.userType === 'professional') {
      const user = await prisma.professional.findUnique({
        where: { id: req.userId },
        select: { id: true, name: true, email: true, phone: true, trade: true, province: true, city: true, description: true, photo: true, verified: true, plan: true, documentId: true },
      });
      if (!user) return res.status(404).json({ error: 'No encontrado' });
      return res.json(user);
    } else {
      const user = await prisma.client.findUnique({
        where: { id: req.userId },
        select: { id: true, name: true, email: true, phone: true },
      });
      if (!user) return res.status(404).json({ error: 'No encontrado' });
      return res.json(user);
    }
  } catch (err) {
    console.error(err);
    const msg = process.env.NODE_ENV === 'production' ? 'Error interno' : (err as Error).message;
    return res.status(500).json({ error: msg });
  }
});

export default router;
