
import express from "express";

import {
  getAdminStats,
  getAllUsers,
  updateUserBlockStatus,
  deleteUser,
  getAllPosts,
  deletePostByAdmin,
unpublishPostByAdmin,
  getAllComments,
  deleteCommentByAdmin,
} from "../controllers/adminController.js";

import { authMiddleware } from "../middlewares/authMiddleware.js";
import { authorizeRoles } from "../middlewares/authorizeRoles.js";

export const adminRouter = express.Router();

adminRouter.use(authMiddleware, authorizeRoles("admin"));

adminRouter.get("/stats", getAdminStats);

adminRouter.get("/users", getAllUsers);
adminRouter.patch("/users/:id/block", updateUserBlockStatus);
adminRouter.delete("/users/:id", deleteUser);

adminRouter.get("/posts", getAllPosts);
adminRouter.delete("/posts/:id", deletePostByAdmin);

adminRouter.patch("/posts/:id/unpublish", unpublishPostByAdmin);

adminRouter.get("/comments", getAllComments);
adminRouter.delete("/comments/:id", deleteCommentByAdmin);
