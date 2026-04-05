import bcrypt from 'bcryptjs';
import { User } from '../models/User.js';

export async function ensureDefaultAdmin() {
  const adminEmail = process.env.DEFAULT_ADMIN_EMAIL;
  const adminPassword = process.env.DEFAULT_ADMIN_PASSWORD;

  if (!adminEmail || !adminPassword) {
    return;
  }

  const existing = await User.findOne({ email: adminEmail.toLowerCase() });

  if (existing) {
    return;
  }

  const passwordHash = await bcrypt.hash(adminPassword, 12);

  await User.create({
    name: process.env.DEFAULT_ADMIN_NAME || 'System Administrator',
    email: adminEmail.toLowerCase(),
    passwordHash,
    role: 'admin',
    department: process.env.DEFAULT_ADMIN_DEPARTMENT || 'Administration',
    isActive: true,
  });

  console.log(`Default admin created for ${adminEmail}`);
}