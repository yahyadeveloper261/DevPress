
import mongoose from "mongoose";

import { User } from "../models/User.js";
import { Post } from "../models/Post.js";
import { Comment } from "../models/Comment.js";

// ======================================
// GET ADMIN DASHBOARD STATS
// ======================================
export const getAdminStats = async (req, res) => {
  try {
    const [
      totalUsers,
      totalReaders,
      totalAuthors,
      totalPosts,
      publishedPosts,
      draftPosts,
      totalComments,
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ role: "reader" }),
      User.countDocuments({ role: "author" }),
      Post.countDocuments(),
      Post.countDocuments({ status: "published" }),
      Post.countDocuments({ status: "draft" }),
      Comment.countDocuments(),
    ]);

    return res.status(200).json({
      success: true,
      stats: {
        totalUsers,
        totalReaders,
        totalAuthors,
        totalPosts,
        publishedPosts,
        draftPosts,
        totalComments,
      },
    });
  } catch (error) {
    console.error("Admin Stats Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch dashboard statistics",
    });
  }
};

// ======================================
// GET ALL USERS
// ======================================
export const getAllUsers = async (req, res) => {
  try {
    const {
      search = "",
      role = "",
      page = 1,
      limit = 10,
    } = req.query;

    const filter = {};

    if (search.trim()) {
      filter.$or = [
        { name: { $regex: search.trim(), $options: "i" } },
        { email: { $regex: search.trim(), $options: "i" } },
      ];
    }

    if (["reader", "author", "admin"].includes(role)) {
      filter.role = role;
    }

    const currentPage = Math.max(1, Number(page) || 1);
    const perPage = Math.min(50, Math.max(1, Number(limit) || 10));

    const [users, totalUsers] = await Promise.all([
      User.find(filter)
        .select("-password -refreshTokenHash")
        .sort({ createdAt: -1 })
        .skip((currentPage - 1) * perPage)
        .limit(perPage),

      User.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      users,
      pagination: {
        totalUsers,
        currentPage,
        totalPages: Math.ceil(totalUsers / perPage),
        limit: perPage,
      },
    });
  } catch (error) {
    console.error("Get All Users:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch users",
    });
  }
};

// ======================================
// BLOCK / UNBLOCK USER
// ======================================
export const updateUserBlockStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { isBlocked } = req.body;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID",
      });
    }

    if (typeof isBlocked !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "isBlocked must be true or false",
      });
    }

    if (id === req.user.userId.toString()) {
      return res.status(400).json({
        success: false,
        message: "You cannot block your own account",
      });
    }

    const user = await User.findById(id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    if (user.role === "admin") {
      return res.status(403).json({
        success: false,
        message: "You cannot block another admin",
      });
    }

    user.isBlocked = isBlocked;
    await user.save();

    return res.status(200).json({
      success: true,
      message: isBlocked
        ? "User blocked successfully"
        : "User unblocked successfully",
      user: {
        _id: user._id,
        name: user.name,
        isBlocked: user.isBlocked,
      },
    });
  } catch (error) {
    console.error("Update User Block:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update user status",
    });
  }
};

// ======================================
// DELETE USER
// ======================================
export const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID",
      });
    }

    if (id === req.user.userId.toString()) {
      return res.status(400).json({
        success: false,
        message: "You cannot delete your own account",
      });
    }

    const user = await User.findById(id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    if (user.role === "admin") {
      return res.status(403).json({
        success: false,
        message: "You cannot delete another admin",
      });
    }

    // Find posts created by this user
    const userPosts = await Post.find({ author: id }).select("_id");

    const postIds = userPosts.map((post) => post._id);

    // Delete comments written by this user
    // Also delete comments on posts owned by this user
    await Comment.deleteMany({
      $or: [
        { author: id },
        { post: { $in: postIds } },
      ],
    });

    // Delete user's posts
    await Post.deleteMany({ author: id });

    // Delete user
    await User.findByIdAndDelete(id);

    return res.status(200).json({
      success: true,
      message: "User and their posts/comments deleted successfully",
    });
  } catch (error) {
    console.error("Delete User:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete user",
    });
  }
};

// ======================================
// GET ALL POSTS
// ======================================
export const getAllPosts = async (req, res) => {
  try {
    const {
      search = "",
      status = "",
      page = 1,
      limit = 10,
    } = req.query;

    const filter = {};

    if (search.trim()) {
      filter.$or = [
        { title: { $regex: search.trim(), $options: "i" } },
        { description: { $regex: search.trim(), $options: "i" } },
      ];
    }

    if (["draft", "published"].includes(status)) {
      filter.status = status;
    }

    const currentPage = Math.max(1, Number(page) || 1);
    const perPage = Math.min(50, Math.max(1, Number(limit) || 10));

    const [posts, totalPosts] = await Promise.all([
      Post.find(filter)
        .populate("author", "name email")
        .sort({ createdAt: -1 })
        .skip((currentPage - 1) * perPage)
        .limit(perPage),

      Post.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      posts,
      pagination: {
        totalPosts,
        currentPage,
        totalPages: Math.ceil(totalPosts / perPage),
        limit: perPage,
      },
    });
  } catch (error) {
    console.error("Get All Posts:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch posts",
    });
  }
};

// ======================================
// DELETE ANY POST
// ======================================
export const deletePostByAdmin = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid post ID",
      });
    }

    const post = await Post.findById(id);

    if (!post) {
      return res.status(404).json({
        success: false,
        message: "Post not found",
      });
    }

    // Delete all comments on this post
    await Comment.deleteMany({ post: id });

    // Delete post
    await Post.findByIdAndDelete(id);

    return res.status(200).json({
      success: true,
      message: "Post and its comments deleted successfully",
    });
  } catch (error) {
    console.error("Admin Delete Post:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete post",
    });
  }
};


// ======================================
// UNPUBLISH POST
// ======================================
export const unpublishPostByAdmin = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid post ID",
      });
    }

    const post = await Post.findById(id);

    if (!post) {
      return res.status(404).json({
        success: false,
        message: "Post not found",
      });
    }

    if (post.status === "draft") {
      return res.status(400).json({
        success: false,
        message: "Post is already unpublished",
      });
    }

    post.status = "draft";
    await post.save();

    return res.status(200).json({
      success: true,
      message: "Post unpublished successfully",
      post,
    });
  } catch (error) {
    console.error("Admin Unpublish Post:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to unpublish post",
    });
  }
};


// ======================================
// GET ALL COMMENTS
// ======================================
export const getAllComments = async (req, res) => {
  try {
    const {
      search = "",
      page = 1,
      limit = 10,
    } = req.query;

    const filter = {};

    if (search.trim()) {
      filter.content = {
        $regex: search.trim(),
        $options: "i",
      };
    }

    const currentPage = Math.max(1, Number(page) || 1);
    const perPage = Math.min(50, Math.max(1, Number(limit) || 10));

    const [comments, totalComments] = await Promise.all([
      Comment.find(filter)
        .populate("author", "name email")
        .populate("post", "title slug")
        .sort({ createdAt: -1 })
        .skip((currentPage - 1) * perPage)
        .limit(perPage),

      Comment.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      comments,
      pagination: {
        totalComments,
        currentPage,
        totalPages: Math.ceil(totalComments / perPage),
        limit: perPage,
      },
    });
  } catch (error) {
    console.error("Get All Comments:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch comments",
    });
  }
};

// ======================================
// DELETE COMMENT + ALL NESTED REPLIES
// ======================================
export const deleteCommentByAdmin = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid comment ID",
      });
    }

    const comment = await Comment.findById(id);

    if (!comment) {
      return res.status(404).json({
        success: false,
        message: "Comment not found",
      });
    }

    const commentIds = [comment._id];
    let currentIds = [comment._id];

    // Find all nested replies
    while (currentIds.length > 0) {
      const replies = await Comment.find({
        parentComment: { $in: currentIds },
      }).select("_id");

      currentIds = replies.map((reply) => reply._id);

      commentIds.push(...currentIds);
    }

    // Delete parent and all replies
    await Comment.deleteMany({
      _id: { $in: commentIds },
    });

    return res.status(200).json({
      success: true,
      message: "Comment and all replies deleted successfully",
    });
  } catch (error) {
    console.error("Admin Delete Comment:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete comment",
    });
  }
};
