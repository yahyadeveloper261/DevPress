
import mongoose from "mongoose";
import { Post } from "../models/Post.js";
import { Comment } from "../models/Comment.js";

// CREATE COMMENT OR REPLY
export const createComment = async (req, res) => {
  try {
    const { postId, content, parentComment } = req.body;
    const userId = req.user.userId;

    // Validate Post ID
    if (!mongoose.Types.ObjectId.isValid(postId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid Post ID",
      });
    }

    // Validate content
    if (!content || !content.trim()) {
      return res.status(400).json({
        success: false,
        message: "Comment content is required",
      });
    }

    if (content.trim().length > 2000) {
      return res.status(400).json({
        success: false,
        message: "Comment cannot exceed 2000 characters",
      });
    }

    // Check published post
    const post = await Post.findOne({
      _id: postId,
      status: "published",
    });

    if (!post) {
      return res.status(404).json({
        success: false,
        message: "Published post not found",
      });
    }

    // Validate parent comment for replies
    if (parentComment) {
      if (!mongoose.Types.ObjectId.isValid(parentComment)) {
        return res.status(400).json({
          success: false,
          message: "Invalid Parent Comment ID",
        });
      }

      const existingComment = await Comment.findOne({
        _id: parentComment,
        post: postId,
      });

      if (!existingComment) {
        return res.status(404).json({
          success: false,
          message: "Parent comment not found",
        });
      }
    }

    const comment = await Comment.create({
      post: postId,
      author: userId,
      content: content.trim(),
      parentComment: parentComment || null,
    });

    await comment.populate("author", "name role");

    return res.status(201).json({
      success: true,
      message: parentComment
        ? "Reply created successfully"
        : "Comment created successfully",
      comment,
    });
  } catch (error) {
    console.error("Create Comment Error:", error);

    return res.status(500).json({
      success: false,
      message: "Something went wrong while creating a comment",
    });
  }
};

// GET ALL COMMENTS WITH NESTED REPLIES
export const getComments = async (req, res) => {
  try {
    const { postId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(postId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid Post ID",
      });
    }

    const post = await Post.findOne({
      _id: postId,
      status: "published",
    });

    if (!post) {
      return res.status(404).json({
        success: false,
        message: "Published post not found",
      });
    }

    const comments = await Comment.find({ post: postId })
      .populate("author", "name role")
      .sort({ createdAt: 1 })
      .lean();

    // Build nested comment tree
    const commentMap = new Map();

    comments.forEach((comment) => {
      comment.replies = [];
      commentMap.set(comment._id.toString(), comment);
    });

    const rootComments = [];

    comments.forEach((comment) => {
      if (comment.parentComment) {
        const parent = commentMap.get(
          comment.parentComment.toString()
        );

        if (parent) {
          parent.replies.push(comment);
        } else {
          rootComments.push(comment);
        }
      } else {
        rootComments.push(comment);
      }
    });

    return res.status(200).json({
      success: true,
      message: comments.length
        ? "Comments retrieved successfully"
        : "No comments yet",
      totalComments: comments.length,
      comments: rootComments,
    });
  } catch (error) {
    console.error("Get Comments Error:", error);

    return res.status(500).json({
      success: false,
      message: "Something went wrong while fetching comments",
    });
  }
};

// DELETE COMMENT (PRESERVE REPLIES)
export const deleteComment = async (req, res) => {
  try {
    const { commentId } = req.params;
    const userId = req.user.userId;
    const role = req.user.role;

    if (!mongoose.Types.ObjectId.isValid(commentId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid Comment ID",
      });
    }

    const filter = { _id: commentId };

    // Only owner or admin can delete
    if (role !== "admin") {
      filter.author = userId;
    }

    const comment = await Comment.findOne(filter);

    if (!comment) {
      return res.status(404).json({
        success: false,
        message: "Comment not found or you are not authorized",
      });
    }

    // Preserve replies by making direct replies root comments
    await Comment.updateMany(
      { parentComment: comment._id },
      { $set: { parentComment: null } }
    );

    await Comment.findByIdAndDelete(comment._id);

    return res.status(200).json({
      success: true,
      message: "Comment deleted successfully. Replies preserved.",
    });
  } catch (error) {
    console.error("Delete Comment Error:", error);

    return res.status(500).json({
      success: false,
      message: "Something went wrong while deleting comment",
    });
  }
};
