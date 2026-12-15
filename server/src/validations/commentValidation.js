
import { z } from "zod";

export const createCommentSchema = z.object({
  postId: z
    .string()
    .regex(/^[0-9a-fA-F]{24}$/, "Invalid Post ID"),

  content: z
    .string()
    .trim()
    .min(1, "Comment content is required")
    .max(2000, "Comment cannot exceed 2000 characters"),

  parentComment: z
    .string()
    .regex(/^[0-9a-fA-F]{24}$/, "Invalid Parent Comment ID")
    .nullable()
    .optional(),
});
