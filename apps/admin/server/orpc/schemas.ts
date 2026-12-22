import z from 'zod';

export const idSchema = z.number().int().positive();
export const idInput = z.object({ id: idSchema });

export const createImageInput = z.object({ fileName: z.string().max(255).optional() });

// Limits match the varchar columns in the database schema.
export const requiredText = z.string().min(1).max(255);

// On update, omitting an optional field leaves it unchanged and `null` clears it.
export const optionalText = z.string().max(255).nullish();
export const optionalLongText = z.string().max(2000).nullish();
