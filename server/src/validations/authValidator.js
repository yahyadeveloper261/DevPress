import z from "zod";
export const registerSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must be at least 2 characters")
    .max(50, "Name cannot exceed 50 characters"),

  email: z.string().trim().toLowerCase().email("Please enter a valid email"),

  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(64, "Password cannot exceed 64 characters"),

  bio: z
    .string()
    .trim()
    .max(300, "Bio cannot exceed 300 characters")
    .optional(),

  avatar: z
    .union([z.string().url("Please enter a valid avatar URL"), z.literal("")])
    .optional(),
});

export const loginSchema = z.object({
  email: z.string().toLowerCase().email("Please enter a valid email"),

  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(64, "Password cannot exceed 64 characters"),
});
