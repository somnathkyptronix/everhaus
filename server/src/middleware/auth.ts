import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { RoleName, UserModel } from '../models/UserAndRole.js';

export interface AuthTokenPayload {
  sub: string;
  email: string;
  role: RoleName;
  fullName: string;
}

export interface AuthenticatedRequest extends Request {
  user?: AuthTokenPayload;
}

export function signAccessToken(payload: AuthTokenPayload): string {
  return jwt.sign(payload, env.jwtAccessSecret, {
    expiresIn: env.jwtAccessExpires as jwt.SignOptions['expiresIn'],
  });
}

export function signRefreshToken(payload: AuthTokenPayload): string {
  return jwt.sign(payload, env.jwtRefreshSecret, {
    expiresIn: env.jwtRefreshExpires as jwt.SignOptions['expiresIn'],
  });
}

export function setAuthCookies(res: Response, payload: AuthTokenPayload): void {
  const accessToken = signAccessToken(payload);
  const refreshToken = signRefreshToken(payload);

  res.cookie('passivhaus_access', accessToken, {
    httpOnly: true,
    secure: env.cookieSecure,
    sameSite: env.cookieSameSite,
    maxAge: 15 * 60 * 1000,
    path: '/',
  });

  res.cookie('passivhaus_refresh', refreshToken, {
    httpOnly: true,
    secure: env.cookieSecure,
    sameSite: env.cookieSameSite,
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: '/',
  });
}

export function clearAuthCookies(res: Response): void {
  const clearOpts = {
    httpOnly: true,
    secure: env.cookieSecure,
    sameSite: env.cookieSameSite,
    path: '/',
  };
  res.clearCookie('passivhaus_access', clearOpts);
  res.clearCookie('passivhaus_refresh', clearOpts);
}

export async function optionalAuth(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const access = req.cookies?.passivhaus_access;
    if (access) {
      const decoded = jwt.verify(access, env.jwtAccessSecret) as AuthTokenPayload;
      req.user = decoded;
      return next();
    }

    const refresh = req.cookies?.passivhaus_refresh;
    if (refresh) {
      const decoded = jwt.verify(refresh, env.jwtRefreshSecret) as AuthTokenPayload;
      const userDoc = await UserModel.findById(decoded.sub).lean();
      if (userDoc && userDoc.isActive) {
        const freshPayload: AuthTokenPayload = {
          sub: String(userDoc._id),
          email: userDoc.email,
          role: userDoc.roleName,
          fullName: userDoc.fullName,
        };
        setAuthCookies(res, freshPayload);
        req.user = freshPayload;
      }
    }
  } catch {
    // Invalid or expired tokens treated as unauthenticated
  }
  next();
}

export async function requireAuth(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  await optionalAuth(req, res, () => {
    if (!req.user) {
      res.status(401).json({ error: 'Authentication required' });
      return;
    }
    next();
  });
}

export function requireRoles(...allowedRoles: RoleName[]) {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({ error: 'Authentication required' });
      return;
    }
    if (!allowedRoles.includes(req.user.role)) {
      res.status(403).json({
        error: 'Insufficient permissions for this operation',
        requiredRoles: allowedRoles,
      });
      return;
    }
    next();
  };
}

export const ADMIN_ROLES: RoleName[] = [
  'Super Admin',
  'Sales Manager',
  'Project Manager',
  'Content Manager',
];
