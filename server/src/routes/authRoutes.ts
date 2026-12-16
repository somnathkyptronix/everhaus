import { Router, Response } from 'express';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { UserModel, RoleModel } from '../models/UserAndRole.js';
import {
  AuthenticatedRequest,
  clearAuthCookies,
  requireAuth,
  setAuthCookies,
} from '../middleware/auth.js';
import { authLimiter } from '../middleware/security.js';
import { recordAudit } from '../services/auditService.js';

const router = Router();

const registerSchema = z.object({
  fullName: z.string().min(2).max(140),
  email: z.string().email(),
  password: z.string().min(8).max(128),
  phone: z.string().max(40).optional(),
  country: z.string().max(80).optional(),
  preferredLanguage: z.enum(['en', 'da', 'de']).optional(),
  preferredCurrency: z.enum(['GBP', 'EUR', 'DKK']).optional(),
  consentMarketing: z.boolean().optional(),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

router.post('/register', authLimiter, async (req, res: Response) => {
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid registration details', details: parsed.error.flatten() });
    return;
  }

  const email = parsed.data.email.toLowerCase();
  const existing = await UserModel.findOne({ email });
  if (existing) {
    res.status(409).json({ error: 'An account with this email already exists' });
    return;
  }

  const customerRole = await RoleModel.findOne({ name: 'Customer' });
  const passwordHash = await bcrypt.hash(parsed.data.password, 12);

  const user = await UserModel.create({
    fullName: parsed.data.fullName,
    email,
    passwordHash,
    phone: parsed.data.phone,
    country: parsed.data.country,
    roleName: 'Customer',
    roleRef: customerRole?._id,
    preferredLanguage: parsed.data.preferredLanguage || 'en',
    preferredCurrency: parsed.data.preferredCurrency || 'GBP',
    consentMarketing: Boolean(parsed.data.consentMarketing),
    lastLoginAt: new Date(),
  });

  setAuthCookies(res, {
    sub: String(user._id),
    email: user.email,
    role: user.roleName,
    fullName: user.fullName,
  });

  await recordAudit(null, 'user_registered', 'users', String(user._id), { email: user.email });

  res.status(201).json({
    user: {
      id: user._id,
      fullName: user.fullName,
      email: user.email,
      roleName: user.roleName,
      preferredLanguage: user.preferredLanguage,
      preferredCurrency: user.preferredCurrency,
      country: user.country,
    },
  });
});

router.post('/login', authLimiter, async (req, res: Response) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Please provide a valid email and password' });
    return;
  }

  const email = parsed.data.email.toLowerCase();
  const user = await UserModel.findOne({ email }).select('+passwordHash');
  if (!user || !user.isActive) {
    res.status(401).json({ error: 'Invalid email or password' });
    return;
  }

  const match = await bcrypt.compare(parsed.data.password, user.passwordHash);
  if (!match) {
    res.status(401).json({ error: 'Invalid email or password' });
    return;
  }

  user.lastLoginAt = new Date();
  await user.save();

  setAuthCookies(res, {
    sub: String(user._id),
    email: user.email,
    role: user.roleName,
    fullName: user.fullName,
  });

  await recordAudit(
    { ...req, user: { sub: String(user._id), email: user.email, role: user.roleName, fullName: user.fullName } } as AuthenticatedRequest,
    'user_login',
    'users',
    String(user._id)
  );

  res.json({
    user: {
      id: user._id,
      fullName: user.fullName,
      email: user.email,
      roleName: user.roleName,
      preferredLanguage: user.preferredLanguage,
      preferredCurrency: user.preferredCurrency,
      country: user.country,
      phone: user.phone,
    },
  });
});

router.post('/logout', (_req, res: Response) => {
  clearAuthCookies(res);
  res.json({ ok: true });
});

router.get('/me', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
  const user = await UserModel.findById(req.user!.sub).lean();
  if (!user || !user.isActive) {
    clearAuthCookies(res);
    res.status(401).json({ error: 'Session no longer valid' });
    return;
  }
  res.json({
    user: {
      id: user._id,
      fullName: user.fullName,
      email: user.email,
      roleName: user.roleName,
      preferredLanguage: user.preferredLanguage,
      preferredCurrency: user.preferredCurrency,
      country: user.country,
      phone: user.phone,
    },
  });
});

router.patch('/preferences', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
  const schema = z.object({
    preferredLanguage: z.enum(['en', 'da', 'de']).optional(),
    preferredCurrency: z.enum(['GBP', 'EUR', 'DKK']).optional(),
    phone: z.string().max(40).optional(),
    country: z.string().max(80).optional(),
    fullName: z.string().min(2).max(140).optional(),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid preferences update' });
    return;
  }
  const updated = await UserModel.findByIdAndUpdate(
    req.user!.sub,
    { $set: parsed.data },
    { new: true }
  ).lean();
  res.json({ user: updated });
});

export default router;
