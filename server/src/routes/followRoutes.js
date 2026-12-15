
import express from "express";

import {
  toggleFollow,
  getFollowStatus,
  getFollowing,
  getPeopleToFollow,
} from "../controllers/followController.js";

import { authMiddleware } from "../middlewares/authMiddleware.js";

export const followRouter = express.Router();

// Get People To Follow
followRouter.get("/people", authMiddleware, getPeopleToFollow);

// Get Follow Status
followRouter.get("/status/:userId", authMiddleware, getFollowStatus);

// Get My Following List
followRouter.get("/", authMiddleware, getFollowing);

// Follow / Unfollow User
followRouter.post("/:userId", authMiddleware, toggleFollow);
