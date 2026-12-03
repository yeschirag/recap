import { Router } from 'express';
import type { Repository } from '@recap/db';
import {
  coursesResponseSchema,
  enrollmentRequestSchema,
  profileSchema,
  publicConfigSchema,
  sectionQuerySchema,
  sectionsResponseSchema,
} from '@recap/types';
import type { PublicConfig } from '@recap/types';
import { requireAuth, requireEnrollment, type VerifyToken } from './auth.js';
import { AppError } from './errors.js';

export interface ApiServices {
  repository: Repository;
  verifyToken: VerifyToken;
  config: PublicConfig;
}

export function createRoutes(services?: ApiServices): Router {
  const router = Router();
  router.get('/config', (_req, res) => {
    if (!services) throw new AppError('AUTH_NOT_CONFIGURED', 503, 'Sign-in is not configured yet');
    res.json(publicConfigSchema.parse(services.config));
  });
  router.use((req, res, next) => {
    if (!services) throw new AppError('AUTH_NOT_CONFIGURED', 503, 'Sign-in is not configured yet');
    return requireAuth(services.verifyToken, services.config.allowedEmailDomain)(req, res, next);
  });
  const repo = () => {
    if (!services) throw new AppError('AUTH_NOT_CONFIGURED', 503, 'Sign-in is not configured yet');
    return services.repository;
  };
  router.use(async (_req, res, next) => {
    await repo().provisionProfile(res.locals.user);
    next();
  });
  router.get('/me', async (_req, res) => {
    res.json(profileSchema.parse(await repo().getProfile(String(res.locals.user.id))));
  });
  router.get('/courses', async (_req, res) => {
    res.json(coursesResponseSchema.parse(await repo().listCourses(String(res.locals.user.id))));
  });
  router.get('/sections', async (req, res) => {
    const query = sectionQuerySchema.safeParse(req.query);
    if (!query.success) throw new AppError('INVALID_REQUEST', 400, 'Choose a valid course');
    res.json(
      sectionsResponseSchema.parse(
        await repo().listSections(String(res.locals.user.id), query.data.courseId),
      ),
    );
  });
  router.post('/enrollments', async (req, res) => {
    const body = enrollmentRequestSchema.safeParse(req.body);
    if (!body.success) throw new AppError('INVALID_REQUEST', 400, 'Choose a valid section');
    if (!(await repo().enroll(String(res.locals.user.id), body.data.sectionId)))
      throw new AppError('NOT_FOUND', 404, 'Section not found');
    res.status(204).end();
  });
  router.delete(
    '/enrollments/:sectionId',
    requireEnrollment((u, s) => repo().hasEnrollment(u, s)),
    async (_req, res) => {
      await repo().unenroll(String(res.locals.user.id), String(res.locals.sectionId));
      res.status(204).end();
    },
  );
  router.get(
    '/sections/:id',
    requireEnrollment((u, s) => repo().hasEnrollment(u, s)),
    async (_req, res) => {
      res.json({ id: res.locals.sectionId });
    },
  );
  return router;
}
