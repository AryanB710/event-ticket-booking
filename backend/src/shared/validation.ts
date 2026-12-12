import type { z } from 'zod';
import { ValidationError } from './errors';

/** Parses untrusted input with a zod schema, turning failures into a 400 with field details. */
export function parseInput<T extends z.ZodType>(schema: T, input: unknown): z.infer<T> {
  const result = schema.safeParse(input ?? {});
  if (!result.success) {
    const details = result.error.issues.map((issue) => ({
      field: issue.path.join('.'),
      message: issue.message,
    }));
    throw new ValidationError('Request is invalid', details);
  }
  return result.data;
}
