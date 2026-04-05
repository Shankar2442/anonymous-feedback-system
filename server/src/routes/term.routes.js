import express from 'express';
import { Term } from '../models/Term.js';
import { requireAuth, requireRole } from '../middleware/auth.middleware.js';
import { validate } from '../middleware/validate.middleware.js';
import { termSchema } from '../validators/term.validators.js';
import { AppError, asyncHandler } from '../utils/appError.js';

export const termRouter = express.Router();

termRouter.get(
  '/',
  requireAuth,
  asyncHandler(async (req, res) => {
    const query = req.query.active === 'true' ? { isActive: true } : {};
    const terms = await Term.find(query).sort({ startDate: -1 });
    res.json(terms.map((term) => term.toJSON()));
  })
);

termRouter.post(
  '/',
  requireAuth,
  requireRole('admin'),
  validate(termSchema),
  asyncHandler(async (req, res) => {
    const term = await Term.create(req.body);
    res.status(201).json(term.toJSON());
  })
);

termRouter.put(
  '/:id',
  requireAuth,
  requireRole('admin'),
  validate(termSchema),
  asyncHandler(async (req, res) => {
    const term = await Term.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });

    if (!term) {
      throw new AppError(404, 'Term not found');
    }

    res.json(term.toJSON());
  })
);

termRouter.delete(
  '/:id',
  requireAuth,
  requireRole('admin'),
  asyncHandler(async (req, res) => {
    const deleted = await Term.findByIdAndDelete(req.params.id);

    if (!deleted) {
      throw new AppError(404, 'Term not found');
    }

    res.status(204).send();
  })
);