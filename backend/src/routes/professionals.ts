import { Router, Response } from 'express';
import { prisma } from '../index';
import { AuthRequest, authenticate } from '../middleware/auth';

const router = Router();

router.get('/', async (req, res: Response) => {
  try {
    const { trade, province, city, search, page = '1', limit = '20' } = req.query;

    const where: any = {};

    if (trade) where.trade = trade;
    if (province) where.province = province;
    if (city) where.city = { contains: city as string, mode: 'insensitive' };
    if (search) {
      where.OR = [
        { name: { contains: search as string, mode: 'insensitive' } },
        { description: { contains: search as string, mode: 'insensitive' } },
      ];
    }

    const skip = (parseInt(page as string) - 1) * parseInt(limit as string);
    const take = parseInt(limit as string);

    const [professionals, total] = await Promise.all([
      prisma.professional.findMany({
        where,
        skip,
        take,
        orderBy: [
          { plan: 'asc' }, // FREE < FEATURED < PREMIUM => featured first
          { featuredUntil: { sort: 'desc', nulls: 'last' } },
          { createdAt: 'desc' },
        ],
        select: {
          id: true,
          name: true,
          trade: true,
          province: true,
          city: true,
          description: true,
          photo: true,
          verified: true,
          plan: true,
          _count: { select: { reviews: true } },
          reviews: { select: { rating: true } },
        },
      }),
      prisma.professional.count({ where }),
    ]);

    const professionalsWithRating = professionals.map((p) => {
      const avgRating =
        p.reviews.length > 0
          ? p.reviews.reduce((sum, r) => sum + r.rating, 0) / p.reviews.length
          : null;
      const { reviews, ...rest } = p;
      return { ...rest, avgRating };
    });

    return res.json({
      data: professionalsWithRating,
      total,
      page: parseInt(page as string),
      totalPages: Math.ceil(total / take),
    });
  } catch (err) {
    console.error(err);
    const msg = process.env.NODE_ENV === 'production' ? 'Error interno' : (err as Error).message;
    return res.status(500).json({ error: msg });
  }
});

router.get('/:id', async (req, res: Response) => {
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id)) return res.status(400).json({ error: 'ID inválido' });

    const professional = await prisma.professional.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
        phone: true,
        trade: true,
        province: true,
        city: true,
        address: true,
        description: true,
        photo: true,
        verified: true,
        plan: true,
        documentId: true,
        createdAt: true,
        reviews: {
          select: {
            id: true,
            rating: true,
            comment: true,
            createdAt: true,
            client: { select: { name: true } },
          },
          orderBy: { createdAt: 'desc' },
        },
        _count: { select: { reviews: true, jobs: true } },
      },
    });

    if (!professional) return res.status(404).json({ error: 'Profesional no encontrado' });

    const avgRating =
      professional.reviews.length > 0
        ? professional.reviews.reduce((sum, r) => sum + r.rating, 0) / professional.reviews.length
        : null;

    return res.json({ ...professional, avgRating });
  } catch (err) {
    console.error(err);
    const msg = process.env.NODE_ENV === 'production' ? 'Error interno' : (err as Error).message;
    return res.status(500).json({ error: msg });
  }
});

router.put('/profile', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    if (req.userType !== 'professional') {
      return res.status(403).json({ error: 'Solo profesionales pueden editar su perfil' });
    }

    const { name, phone, address, description, photo } = req.body;
    const professional = await prisma.professional.update({
      where: { id: req.userId },
      data: { name, phone, address, description, photo },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        trade: true,
        province: true,
        city: true,
        description: true,
        photo: true,
        verified: true,
        plan: true,
      },
    });

    return res.json(professional);
  } catch (err) {
    console.error(err);
    const msg = process.env.NODE_ENV === 'production' ? 'Error interno' : (err as Error).message;
    return res.status(500).json({ error: msg });
  }
});

// Trades disponibles (para filtros)
router.get('/meta/trades', (_req, res: Response) => {
  const trades = [
    { value: 'PLOMERO', label: 'Plomero' },
    { value: 'GASISTA', label: 'Gasista' },
    { value: 'ELECTRICISTA', label: 'Electricista' },
    { value: 'PINTOR', label: 'Pintor' },
    { value: 'CARPINTERO', label: 'Carpintero' },
    { value: 'ALBANIL', label: 'Albañil' },
    { value: 'CERRAJERO', label: 'Cerrajero' },
    { value: 'JARDINERO', label: 'Jardinero' },
    { value: 'TECHISTA', label: 'Techista' },
    { value: 'PISCINERO', label: 'Piscinero' },
    { value: 'OTRO', label: 'Otro' },
  ];
  return res.json(trades);
});

export default router;
