import { z } from "zod";
export const passwordSchema = z
  .string()
  .min(15, "Usa al menos 15 caracteres.")
  .max(72, "Usa como máximo 72 caracteres.");
export const signUpSchema = z
  .object({
    fullName: z
      .string()
      .trim()
      .min(3, "Escribe tu nombre completo.")
      .refine((v) => v.split(/\s+/).length >= 2, "Incluye nombre y apellido."),
    email: z.email("Introduce un correo válido."),
    password: passwordSchema,
    confirmPassword: z.string(),
    role: z.enum(["cliente", "prestador"]),
    legalAccepted: z.literal(true, {
      message: "Debes aceptar los Términos y Condiciones y el Aviso de Privacidad.",
    }),
  })
  .refine((d) => d.password === d.confirmPassword, {
    path: ["confirmPassword"],
    message: "Las contraseñas no coinciden.",
  });
