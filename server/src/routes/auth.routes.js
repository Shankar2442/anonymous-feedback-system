import express from 'express';
import bcrypt from 'bcryptjs';
import { User } from '../models/User.js';
import { validate } from '../middleware/validate.middleware.js';
import { requireAuth } from '../middleware/auth.middleware.js';
import { loginSchema, studentRegisterSchema } from '../validators/auth.validators.js';
import { AppError, asyncHandler } from '../utils/appError.js';
import { signToken } from '../utils/jwt.js';

export const authRouter = express.Router();

authRouter.post(
  '/login',
  validate(loginSchema),
  asyncHandler(async (req, res) => {
    const { email, password } = req.body;
    const user = await User.findOne({ email: email.toLowerCase() });

    if (!user || !user.isActive) {
      throw new AppError(401, 'Invalid email or password');
    }

    const isValid = await bcrypt.compare(password, user.passwordHash);

    if (!isValid) {
      throw new AppError(401, 'Invalid email or password');
    }

    res.json({ token: signToken(user), user: user.toJSON() });
  })
);

authRouter.post(
  '/register/student',
  validate(studentRegisterSchema),
  asyncHandler(async (req, res) => {
    const { name, email, password, department } = req.body;
    const existing = await User.findOne({ email: email.toLowerCase() });

    if (existing) {
      throw new AppError(409, 'An account with this email already exists');
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const user = await User.create({
      name,
      email: email.toLowerCase(),
      passwordHash,
      role: 'student',
      department,
      isActive: true,
    });

    res.status(201).json({ token: signToken(user), user: user.toJSON() });
  })
);

authRouter.get(
  '/me',
  requireAuth,
  asyncHandler(async (req, res) => {
    res.json({ user: req.user.toJSON() });
  })
);