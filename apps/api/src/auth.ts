import type { RequestHandler } from 'express';
import { uuidSchema } from '@recap/types';
import { AppError } from './errors.js';

export interface AuthUser {
  id: string;
  email: string;
  emailConfirmed: boolean;
}
export type VerifyToken = (token: string) => Promise<AuthUser | null>;

export function requireAuth(verify: VerifyToken, domain: string): RequestHandler {
  return async (req, res, next) => {
    const match = /^Bearer ([^\s]+)$/i.exec(req.get('authorization') ?? '');
    if (!match?.[1]) throw new AppError('UNAUTHENTICATED', 401, 'Sign in to continue');
    const user = await verify(match[1]);
    if (!user || !uuidSchema.safeParse(user.id).success)
      throw new AppError('UNAUTHENTICATED', 401, 'Your session has expired. Sign in again');
    const email = user.email.toLowerCase();
    if (
      !user.emailConfirmed ||
      email.split('@').length !== 2 ||
      email.split('@')[1] !== domain.toLowerCase()
    ) {
      throw new AppError(
        'COLLEGE_EMAIL_REQUIRED',
        403,
        'Use your verified college email to sign in',
      );
    }
    res.locals.user = { id: user.id, email };
    next();
  };
}

export function requireEnrollment(
  hasEnrollment: (userId: string, sectionId: string) => Promise<boolean>,
): RequestHandler {
  return async (req, res, next) => {
    const parsed = uuidSchema.safeParse(req.params.id ?? req.params.sectionId);
    if (!parsed.success) throw new AppError('INVALID_REQUEST', 400, 'Choose a valid section');
    if (!(await hasEnrollment(String(res.locals.user.id), parsed.data)))
      throw new AppError('NOT_ENROLLED', 403, 'Enroll in this section to continue');
    res.locals.sectionId = parsed.data;
    next();
  };
}
