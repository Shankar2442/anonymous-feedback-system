import express from 'express';
import bcrypt from 'bcryptjs';
import { User } from '../models/User.js';
import { requireAuth, requireRole } from '../middleware/auth.middleware.js';
import { validate } from '../middleware/validate.middleware.js';
import { userCreateSchema, userUpdateSchema } from '../validators/user.validators.js';
import { AppError, asyncHandler } from '../utils/appError.js';

export const userRouter = express.Router();

userRouter.use(requireAuth, requireRole('admin'));

userRouter.get(
  '/',
  asyncHandler(async (_req, res) => {
    const users = await User.find().sort({ createdAt: -1 });
    res.json(users.map((user) => user.toJSON()));
  })
);

userRouter.post(
  '/',
  validate(userCreateSchema),
  asyncHandler(async (req, res) => {
    const { name, email, password, role, department, isActive } = req.body;
    const existing = await User.findOne({ email: email.toLowerCase() });

    if (existing) {
      throw new AppError(409, 'A user with this email already exists');
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const user = await User.create({
      name,
      email: email.toLowerCase(),
      passwordHash,
      role,
      department,
      isActive,
    });

    res.status(201).json(user.toJSON());
  })
);

userRouter.put(
  '/:id',
  validate(userUpdateSchema),
  asyncHandler(async (req, res) => {
    const { id } = req.params;
    const { name, email, password, role, department, isActive } = req.body;
    const existing = await User.findById(id);

    if (!existing) {
      throw new AppError(404, 'User not found');
    }

    const duplicate = await User.findOne({ email: email.toLowerCase(), _id: { $ne: id } });

    if (duplicate) {
      throw new AppError(409, 'A user with this email already exists');
    }

    existing.name = name;
    existing.email = email.toLowerCase();
    existing.role = role;
    existing.department = department;
    existing.isActive = isActive;

    if (password) {
      existing.passwordHash = await bcrypt.hash(password, 12);
    }

    await existing.save();
    res.json(existing.toJSON());
  })
);

userRouter.delete(
  '/:id',
  asyncHandler(async (req, res) => {
    const { id } = req.params;

    if (req.user._id.toString() === id) {
      throw new AppError(400, 'You cannot delete your own account');
    }

    const deleted = await User.findByIdAndDelete(id);

    if (!deleted) {
      throw new AppError(404, 'User not found');
    }

    res.status(204).send();
  })
);