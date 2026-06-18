import { Router, Response } from 'express';
import { z } from 'zod';
import { prisma } from '../index';
import { AuthRequest, authenticate } from '../middleware/auth';

const router = Router();

const createReviewSchema = z.object({
  professionalId: z.number(),
  rating: z.number().min(1).max(5),
  comment: z.string().max(500).optional(),
});

router.post('/', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    if (req.userType !== 'client') {
      return res.status(403).json({ error: 'Solo clientes pueden dejar reseñas' });
    }

    const data = createReviewSchema.parse(req.body);

    const professional = await prisma.professional.findUnique({
      where: { id: data.professionalId },
    });
    if (!professional) return res.status(404).json({ error: 'Profesional no encontrado' });

    const existing = await prisma.review.findUnique({
      where: { professionalId_clientId: { professionalId: data.professionalId, clientId: req.userId! } },
    });
    if (existing) return res.status(409).json({ error: 'Ya dejaste una reseña para este profesional' });

    const review = await prisma.review.create({
      data: {
        professionalId: data.professionalId,
        clientId: req.userId!,
        rating: data.rating,
        comment: data.comment,
      },
      select: {
        id: true,
        rating: true,
        comment: true,
        createdAt: true,
        client: { select: { name: true } },
      },
    });

    return res.status(201).json(review);
  } catch (err) {
    if (err instanceof z.ZodError) return res.status(400).json({ error: err.errors });
    console.error(err);
    const msg = process.env.NODE_ENV === 'production' ? 'Error interno' : (err as Error).message;
    return res.status(500).json({ error: msg });
  }
});

export default router;
