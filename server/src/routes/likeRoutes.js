
import express from "express";
import {
  toggleLike,
  getLikeStatus,
} from "../controllers/likeController.js";
import { authMiddleware } from "../middlewares/authMiddleware.js";

export const LikeRouter = express.Router();

// Get Like Status
LikeRouter.get("/:postId", authMiddleware, getLikeStatus);

// Toggle Like
LikeRouter.post("/:postId", authMiddleware, toggleLike);
