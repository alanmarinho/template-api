import { z } from 'zod';

export const loginSchema = z.object({
  username: z.string().min(1),
  password: z.string().min(1),
});

export const registerSchema = z.object({
  username: z
    .string()
    .trim()
    .min(1)
    .max(20)
    .regex(/^[a-z0-9]+$/, 'username deve conter apenas letras minúsculas e números'),

  password: z
    .string()
    .trim()
    .min(6)
    .max(40)
    .regex(
      /^\S*(?=\S{6,})(?=\S*\d)(?=\S*[A-Z])(?=\S*[a-z])(?=\S*[!@#$%^&*?])\S*$/,
      'A senha deve conter pelo menos uma letra maiúscula, uma minúscula, um número e um caractere especial',
    ),
});