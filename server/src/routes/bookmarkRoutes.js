import express from 'express'
import { authMiddleware } from '../middlewares/authMiddleware.js';
import { getBookmarks, toggleBookmark } from '../controllers/bookmarkController.js';
export const bookmarkRouter=express.Router();
bookmarkRouter.post("/:postId",authMiddleware,toggleBookmark)
bookmarkRouter.get("/",authMiddleware,getBookmarks)
