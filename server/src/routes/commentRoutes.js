
import express from "express";

import { authMiddleware } from "../middlewares/authMiddleware.js";

import {
  createComment,
  getComments,
  deleteComment,
} from "../controllers/commentController.js";

import { validate } from "../middlewares/validate.js";
import { createCommentSchema } from "../validations/commentValidation.js";

export const commentRouter = express.Router();

// Create Comment or Reply (Login Required)
commentRouter.post(
  "/",
  authMiddleware,
  validate(createCommentSchema),
  createComment
);

// Get Comments (Public)
commentRouter.get("/:postId", getComments);

// Delete Comment (Owner or Admin)
commentRouter.delete(
  "/:commentId",
  authMiddleware,
  deleteComment
);
