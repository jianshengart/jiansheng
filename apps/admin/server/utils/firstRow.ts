import { ORPCError } from '@orpc/server';

/** Unwraps the row of a single-row `insert().returning()`. */
export function firstRow<T>(rows: T[]): T {
  const row = rows[0];
  if (!row) {
    throw new ORPCError('INTERNAL_SERVER_ERROR', { message: '数据库未返回结果' });
  }
  return row;
}
