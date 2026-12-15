
import mongoose from "mongoose";
import { Like } from "../models/Like.js";
import { Post } from "../models/Post.js";

export const toggleLike = async (req, res) => {
  try {
    const { postId } = req.params;
    const userId = req.user.userId;

    // Validate Post ID
    if (!mongoose.Types.ObjectId.isValid(postId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid Post ID",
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

    // Check existing Like
    const existingLike = await Like.findOne({
      post: postId,
      user: userId,
    });

    // Unlike
    if (existingLike) {
      await Like.findByIdAndDelete(existingLike._id);

      const totalLikes = await Like.countDocuments({
        post: postId,
      });

      return res.status(200).json({
        success: true,
        message: "Post unliked successfully",
        isLiked: false,
        totalLikes,
      });
    }

    // Like
    await Like.create({
      post: postId,
      user: userId,
    });

    const totalLikes = await Like.countDocuments({
      post: postId,
    });

    return res.status(201).json({
      success: true,
      message: "Post liked successfully",
      isLiked: true,
      totalLikes,
    });

  } catch (error) {
    console.error("Toggle Like Error:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Post is already liked",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Something went wrong while toggling like",
    });
  }
};


export const getLikeStatus = async (req, res) => {
  try {
    const { postId } = req.params;
    const userId = req.user.userId;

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

    const [existingLike, totalLikes] = await Promise.all([
      Like.findOne({ post: postId, user: userId }),
      Like.countDocuments({ post: postId }),
    ]);

    return res.status(200).json({
      success: true,
      isLiked: Boolean(existingLike),
      totalLikes,
    });
  } catch (error) {
    console.error("Get Like Status Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to get like status",
    });
  }
};
