import { Router, Response } from 'express';
import { z } from 'zod';
import { prisma } from '../index';
import { AuthRequest, authenticate } from '../middleware/auth';

const router = Router();

const COMMISSION_RATE = 0.08;

const createJobSchema = z.object({
  professionalId: z.number(),
  description: z.string().min(10).max(1000),
  amount: z.number().positive().optional(),
});

router.post('/', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    if (req.userType !== 'client') {
      return res.status(403).json({ error: 'Solo clientes pueden crear trabajos' });
    }

    const data = createJobSchema.parse(req.body);

    const professional = await prisma.professional.findUnique({
      where: { id: data.professionalId },
    });
    if (!professional) return res.status(404).json({ error: 'Profesional no encontrado' });

    const job = await prisma.job.create({
      data: {
        professionalId: data.professionalId,
        clientId: req.userId!,
        description: data.description,
        amount: data.amount || null,
      },
    });

    return res.status(201).json(job);
      } catch (err) {
    if (err instanceof z.ZodError) return res.status(400).json({ error: err.errors });
    console.error(err);
    const msg = process.env.NODE_ENV === 'production' ? 'Error interno' : (err as Error).message;
    return res.status(500).json({ error: msg });
  }
});

router.patch('/:id/status', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id)) return res.status(400).json({ error: 'ID inválido' });

    const { status, amount } = req.body;
    const validStatuses = ['PENDING', 'IN_PROGRESS', 'COMPLETED', 'PAID', 'CANCELLED'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ error: 'Estado inválido' });
    }

    const job = await prisma.job.findUnique({ where: { id } });
    if (!job) return res.status(404).json({ error: 'Trabajo no encontrado' });

    if (req.userType === 'client' && job.clientId !== req.userId) {
      return res.status(403).json({ error: 'No autorizado' });
    }
    if (req.userType === 'professional' && job.professionalId !== req.userId) {
      return res.status(403).json({ error: 'No autorizado' });
    }

    const updateData: any = { status };

    if (status === 'COMPLETED') {
      updateData.completedAt = new Date();
      if (amount) updateData.amount = amount;
      updateData.commission = (amount || job.amount || 0) * COMMISSION_RATE;
    }

    const updated = await prisma.job.update({
      where: { id },
      data: updateData,
    });

    return res.json(updated);
  } catch (err) {
    console.error(err);
    const msg = process.env.NODE_ENV === 'production' ? 'Error interno' : (err as Error).message;
    return res.status(500).json({ error: msg });
  }
});

router.get('/', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const where: any = {};

    if (req.userType === 'professional') {
      where.professionalId = req.userId;
    } else {
      where.clientId = req.userId;
    }

    const jobs = await prisma.job.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: {
        professional: { select: { id: true, name: true, trade: true } },
        client: { select: { id: true, name: true } },
      },
    });

    return res.json(jobs);
  } catch (err) {
    console.error(err);
    const msg = process.env.NODE_ENV === 'production' ? 'Error interno' : (err as Error).message;
    return res.status(500).json({ error: msg });
  }
});

export default router;
