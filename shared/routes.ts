import { z } from 'zod';

export const api = {
  // minimal HTTP API, mostly we use WS
  rooms: {
    create: {
      method: 'POST' as const,
      path: '/api/rooms',
      input: z.object({}), // No input needed, auto-generates code
      responses: {
        201: z.object({ code: z.string() }),
      },
    }
  }
};
