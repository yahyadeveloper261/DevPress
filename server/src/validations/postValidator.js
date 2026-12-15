import z from "zod";

export const createPostSchema = z.object({
  title: z.string().min(3).max(100).trim(),

  content: z.string().min(1),

  description: z.string().min(1).max(160).trim(),

  tags: z.array(z.string().trim()).optional(),

  status: z.enum(["draft", "published"]).optional()
});

export const updatePostSchema = z.object({
    title: z.string().min(2).optional(),

    description: z.string().optional(),

    content: z.string().optional(),

    tags: z.array(z.string()).optional(),

    status: z.enum(["draft", "published"]).optional()
}).strict();