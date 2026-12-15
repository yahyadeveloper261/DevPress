
import mongoose from "mongoose";
import { Bookmark } from "../models/Bookmark.js";
import { Post } from "../models/Post.js";

// Toggle Bookmark
export const toggleBookmark = async (req, res) => {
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

    // Check if post exists and is published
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

    // Check existing bookmark
    const existingBookmark = await Bookmark.findOne({
      post: postId,
      user: userId,
    });

    // Remove bookmark
    if (existingBookmark) {
      await Bookmark.findByIdAndDelete(existingBookmark._id);

      const totalBookmarks = await Bookmark.countDocuments({
        user: userId,
      });

      return res.status(200).json({
        success: true,
        message: "Post unbookmarked successfully",
        isBookmarked: false,
        bookmark: null,
        totalBookmarks,
      });
    }

    // Create bookmark
    const bookmark = await Bookmark.create({
      post: postId,
      user: userId,
    });

    const totalBookmarks = await Bookmark.countDocuments({
      user: userId,
    });

    return res.status(201).json({
      success: true,
      message: "Post bookmarked successfully",
      isBookmarked: true,
      bookmark,
      totalBookmarks,
    });

  } catch (error) {
    console.error("Toggle Bookmark Error:", error);

    // Duplicate bookmark protection
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Post is already bookmarked",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Something went wrong while toggling bookmark",
    });
  }
};


// Get Logged-in User Bookmarks
export const getBookmarks = async (req, res) => {
  try {
    const userId = req.user.userId;

    const bookmarks = await Bookmark.find({
      user: userId,
    })
      .populate({
        path: "post",
        match: { status: "published" },
        populate: {
          path: "author",
          select: "name role",
        },
      })
      .sort({ createdAt: -1 });

    // Remove bookmarks whose posts are no longer published
    const validBookmarks = bookmarks.filter(
      (bookmark) => bookmark.post !== null
    );

    return res.status(200).json({
      success: true,
      message: validBookmarks.length
        ? "Bookmarks retrieved successfully"
        : "No bookmarks found",
      bookmarks: validBookmarks,
      totalBookmarks: validBookmarks.length,
    });

  } catch (error) {
    console.error("Get Bookmarks Error:", error);

    return res.status(500).json({
      success: false,
      message: "Something went wrong while retrieving bookmarks",
    });
  }
};
