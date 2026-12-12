import { z } from "zod";

export const loginSchema = z.object({
  email: z
    .string("Enter email")
    .trim()
    .min(1, "Enter email")
    .pipe(z.email("Enter a valid email")),
  password: z.string("Enter password").min(1, "Enter password"),
});

export const registerSchema = z.object({
  firstName: z
    .string("Enter first name")
    .trim()
    .min(1, "Enter first name")
    .min(2, "First name is too short (min. 2 characters)")
    .max(100, "First name is too long (max. 100 characters)"),
  lastName: z
    .string("Enter last name")
    .trim()
    .min(1, "Enter last name")
    .min(2, "Last name is too short (min. 2 characters)")
    .max(100, "Last name is too long (max. 100 characters)"),
  email: z
    .string("Enter email")
    .trim()
    .min(1, "Enter email")
    .max(256, "Email is too long (max. 256 characters)")
    .pipe(z.email("Enter a valid email")),
  phoneNumber: z
    .string()
    .max(32, "Phone number is too long (max. 32 characters)")
    .optional(),
  password: z
    .string("Enter password")
    .min(1, "Enter password")
    .min(8, "Password is too short (min. 8 characters)")
    .max(128, "Password is too long (max. 128 characters)")
    .regex(/[a-z]/, "Password must contain at least one lowercase Latin letter")
    .regex(/[A-Z]/, "Password must contain at least one uppercase Latin letter")
    .regex(/\d/, "Password must contain at least one digit")
    .regex(
      /[^\p{L}\p{N}]/u,
      "Password must contain at least one special character",
  ),
  asOwner: z.boolean(),
});

export type LoginValues = z.infer<typeof loginSchema>;
export type RegisterValues = z.infer<typeof registerSchema>;