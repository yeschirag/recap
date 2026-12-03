import {
  coursesResponseSchema,
  profileSchema,
  publicConfigSchema,
  sectionsResponseSchema,
} from '@recap/types';

export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

export function createApiClient(getToken: () => Promise<string | undefined>, base = '/api/v1') {
  async function call<T>(
    path: string,
    schema: { parse(value: unknown): T },
    init: RequestInit = {},
  ): Promise<T> {
    const token = await getToken();
    const response = await fetch(base + path, {
      ...init,
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(init.body ? { 'Content-Type': 'application/json' } : {}),
      },
    });
    if (!response.ok) {
      const body: unknown = await response.json().catch(() => null);
      const message =
        body &&
        typeof body === 'object' &&
        'error' in body &&
        body.error &&
        typeof body.error === 'object' &&
        'message' in body.error &&
        typeof body.error.message === 'string'
          ? body.error.message
          : 'Request failed. Try again';
      throw new ApiError(response.status, message);
    }
    return schema.parse(response.status === 204 ? undefined : await response.json());
  }
  const empty = { parse: () => undefined };
  return {
    config: () => call('/config', publicConfigSchema),
    me: () => call('/me', profileSchema),
    courses: () => call('/courses', coursesResponseSchema),
    sections: (courseId: string) =>
      call(`/sections?courseId=${encodeURIComponent(courseId)}`, sectionsResponseSchema),
    enroll: (sectionId: string) =>
      call('/enrollments', empty, { method: 'POST', body: JSON.stringify({ sectionId }) }),
    unenroll: (sectionId: string) =>
      call(`/enrollments/${encodeURIComponent(sectionId)}`, empty, { method: 'DELETE' }),
  };
}
