/** @format */

import { z } from 'zod';

export const aceeptMessgaeSchema = z.object({
  content: z
    .string()
    .min(10, 'Message content be at least of 10 characters')
    .max(300, 'Message content must be at most 300 characters long'),
});
