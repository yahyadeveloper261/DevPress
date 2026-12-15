import express from 'express'
import { upload } from '../middlewares/uploadMiddleware.js';
import { createPost, getTopWriters, getFeed,getAuthorDashboardStats,getFollowingFeed, getPostBySlug, updatePost,getExplorePosts, deletePost, getMyDrafts, getMyPublisheds } from '../controllers/postController.js';
import { parseTags } from '../middlewares/parseTags.js';
import { authMiddleware } from '../middlewares/authMiddleware.js';
import { authorizeRoles } from '../middlewares/authorizeRoles.js';
import { validate } from '../middlewares/validate.js';
import { createPostSchema, updatePostSchema } from '../validations/postValidator.js';
export const postRouter = express.Router();
postRouter.post("/posts", authMiddleware, authorizeRoles("author"),upload.single("coverImage"),parseTags,validate(createPostSchema), createPost)
postRouter.get("/posts/explore", getExplorePosts);
postRouter.get("/posts/following",authMiddleware,getFollowingFeed);
postRouter.get("/users/top-writers", getTopWriters);
postRouter.get("/posts/feed", getFeed)
postRouter.get("/posts/:slug", getPostBySlug)
postRouter.patch("/posts/:id", authMiddleware, authorizeRoles("author"),upload.single("coverImage"),parseTags,validate(updatePostSchema), updatePost)
postRouter.delete("/posts/:id", authMiddleware, authorizeRoles("author", "admin"), deletePost)
postRouter.get("/posts/my/drafts", authMiddleware, authorizeRoles("author"), getMyDrafts)
postRouter.get("/posts/my/published", authMiddleware, authorizeRoles("author"), getMyPublisheds)
postRouter.get("/posts/author/dashboard",authMiddleware,authorizeRoles("author"),getAuthorDashboardStats);