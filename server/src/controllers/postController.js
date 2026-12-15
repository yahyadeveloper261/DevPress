import sanitizeHtml from "sanitize-html";
import { Post } from "../models/Post.js";
import cloudinary from "../config/cloudinary.js";
import { Like } from "../models/Like.js";
import { Comment } from "../models/Comment.js";
import { Follow } from "../models/Follow.js";
//create a post (only author)
import { User } from "../models/User.js";

// Cloudinary image cleanup helpers

const getCloudinaryPublicId = (imageUrl) => {
  if (!imageUrl) return null;

  try {
    const url = new URL(imageUrl);

    const uploadIndex = url.pathname.indexOf("/upload/");

    if (uploadIndex === -1) return null;

    let publicId = url.pathname.slice(uploadIndex + 8);

    // Remove version number
    publicId = publicId.replace(/^v\d+\//, "");

    // Remove file extension
    publicId = publicId.replace(/\.[^/.]+$/, "");

    return decodeURIComponent(publicId);
  } catch (error) {
    console.error("Invalid Cloudinary URL:", error.message);
    return null;
  }
};

const deleteCloudinaryImage = async (imageUrl) => {
  try {
    const publicId = getCloudinaryPublicId(imageUrl);

    if (!publicId) return;

    await cloudinary.uploader.destroy(publicId);
  } catch (error) {
    console.error("Cloudinary cleanup error:", error.message);
  }
};

export const createPost = async (req, res) => {
  try {
    const { title, content, description, tags, status } = req.body;
    const coverImage = req.file;
    if (!coverImage) {
      return res.status(400).json({
        message: "Please upload a cover image",
      });
    }
    const cleanContent = sanitizeHtml(content);
    let slug = title
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");

    const baseSlug = slug;
    let counter = 2;

    while (await Post.findOne({ slug })) {
      slug = `${baseSlug}-${counter}`;
      counter++;
    }
    const words = cleanContent.trim().split(/\s+/).length;
    const readingTime = Math.max(1, Math.ceil(words / 200));
    const result = await cloudinary.uploader.upload(coverImage.path, {
      folder: "devpress/covers",
    });
    const data = {
      title,
      content: cleanContent,
      slug,
      description,
      coverImage: result.secure_url,
      tags,
      status,
      readingTime,
      author: req.user.userId,
    };
    const post = await Post.create(data);
    res.status(201).json({ message: "Post created successfully", post });
  } catch (error) {
    res.status(500).json({ message: "Failed to create post" });
  }
};
//get posts  (public)

export const getFeed = async (req, res) => {
  try {
    const { cursor, tag, search, feedType = "forYou" } = req.query;

    const limit = 8;

    const filter = {
      status: "published",
    };

    // Tag Filter
    if (tag) {
      filter.tags = { $in: [tag] };
    }

    // Search Filter
    if (search && search.trim()) {
      const escapedSearch = search
        .trim()
        .replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

      const searchRegex = new RegExp(escapedSearch, "i");

      filter.$and = [
        {
          $or: [
            { title: searchRegex },
            { description: searchRegex },
            { content: searchRegex },
          ],
        },
      ];
    }

    // Feed Sorting
    let sort = { createdAt: -1, _id: -1 };

    if (feedType === "popular") {
      sort = { totalLikes: -1, createdAt: -1, _id: -1 };
    } else if (feedType === "trending") {
      sort = { recentLikes: -1, createdAt: -1, _id: -1 };
    } else if (feedType !== "forYou" && feedType !== "latest") {
      return res.status(400).json({
        success: false,
        message: "Invalid feed type",
      });
    }

    // Home Statistics + Tags
    const [totalFeeds, totalReaders, totalWriters, allTags] = await Promise.all(
      [
        Post.countDocuments({ status: "published" }),
        User.countDocuments({ role: "reader" }),
        User.countDocuments({ role: "author" }),
        Post.distinct("tags", { status: "published" }),
      ],
    );

    const normalizedTags = [
      ...new Set(
        allTags
          .flat(Infinity)
          .filter((item) => typeof item === "string")
          .map((item) => item.trim().replace(/^#+/, "").toLowerCase())
          .filter(Boolean),
      ),
    ];

    // Cursor Pagination for Latest and For You
    if (cursor && (feedType === "forYou" || feedType === "latest")) {
      const lastPost = await Post.findById(cursor);

      if (!lastPost) {
        return res.status(400).json({
          success: false,
          message: "Invalid cursor",
        });
      }

      filter.$and = [
        ...(filter.$and || []),
        {
          $or: [
            { createdAt: { $lt: lastPost.createdAt } },
            {
              createdAt: lastPost.createdAt,
              _id: { $lt: lastPost._id },
            },
          ],
        },
      ];
    }

    // Popular / Trending aggregation
    if (feedType === "popular" || feedType === "trending") {
      const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

      const pipeline = [
        { $match: filter },

        {
          $lookup: {
            from: "likes",
            localField: "_id",
            foreignField: "post",
            as: "likes",
          },
        },

        {
          $addFields: {
            totalLikes: { $size: "$likes" },

            recentLikes: {
              $size: {
                $filter: {
                  input: "$likes",
                  as: "like",
                  cond: {
                    $gte: ["$$like.createdAt", sevenDaysAgo],
                  },
                },
              },
            },
          },
        },

        { $sort: sort },

        { $limit: limit + 1 },

        {
          $lookup: {
            from: "users",
            localField: "author",
            foreignField: "_id",
            as: "author",
          },
        },

        { $unwind: "$author" },

        {
          $project: {
            "author.name": 1,
            "author.role": 1,
            title: 1,
            slug: 1,
            content: 1,
            description: 1,
            coverImage: 1,
            tags: 1,
            status: 1,
            readingTime: 1,
            views: 1,
            createdAt: 1,
            totalLikes: 1,
            recentLikes: 1,
          },
        },
      ];

      // Note: cursor pagination for ranked feeds will be added separately.
      const posts = await Post.aggregate(pipeline);

      const hasMore = posts.length > limit;

      if (hasMore) posts.pop();

      return res.status(200).json({
        success: true,
        message: "Posts successfully loaded",
        totalFeeds,
        totalReaders,
        totalWriters,
        tags: normalizedTags,
        allTags: normalizedTags,
        posts,
        nextCursor: null,
        hasMore: false,
      });
    }

    // Latest / For You posts
    const posts = await Post.find(filter)
      .populate("author", "name role")
      .sort(sort)
      .limit(limit + 1);

    const hasMore = posts.length > limit;

    if (hasMore) posts.pop();

    const nextCursor = hasMore ? posts[posts.length - 1]._id : null;

    return res.status(200).json({
      success: true,
      message: posts.length
        ? "Posts successfully loaded"
        : "No available posts",
      totalFeeds,
      totalReaders,
      totalWriters,
      tags: normalizedTags,
      allTags: normalizedTags,
      posts,
      nextCursor,
      hasMore,
    });
  } catch (error) {
    console.error("Get Feed Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message || "Failed to get posts",
    });
  }
};

///get single post by slug (public)
export const getPostBySlug = async (req, res) => {
  try {
    const { slug } = req.params;

    const post = await Post.findOne({
      slug,
      status: "published",
    }).populate("author", "name role");

    if (!post) {
      return res.status(404).json({ message: "Post not found" });
    }
    await Post.findByIdAndUpdate(post._id, {
      $inc: { views: 1 },
    });

    return res.status(200).json({
      message: "Post retrieved successfully",
      post,
    });
  } catch (error) {
    res.status(500).json({ message: "Failed to get post by slug" });
  }
};

// UPDATE POST (only author's own post)

export const updatePost = async (req, res) => {
  let newImageUrl;

  try {
    const { id } = req.params;
    const { title, description, status, content, tags } = req.body;

    // Find author's own post
    const existingPost = await Post.findOne({
      _id: id,
      author: req.user.userId,
    });

    if (!existingPost) {
      return res.status(404).json({
        message: "Post not found",
      });
    }

    // Upload new image if provided
    if (req.file) {
      const result = await cloudinary.uploader.upload(req.file.path, {
        folder: "devpress/covers",
      });

      newImageUrl = result.secure_url;
    }

    // Sanitize content
    const cleanContent =
      content !== undefined ? sanitizeHtml(content) : undefined;

    // Generate unique slug if title changes
    let slug;

    if (title !== undefined) {
      slug = title
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");

      const baseSlug = slug;
      let counter = 2;

      while (
        await Post.findOne({
          slug,
          _id: { $ne: id },
        })
      ) {
        slug = `${baseSlug}-${counter}`;
        counter++;
      }
    }

    // Prepare update data
    const updateData = {};

    if (title !== undefined) updateData.title = title;
    if (slug !== undefined) updateData.slug = slug;
    if (description !== undefined) updateData.description = description;
    if (status !== undefined) updateData.status = status;
    if (tags !== undefined) updateData.tags = tags;

    if (cleanContent !== undefined) {
      updateData.content = cleanContent;

      const words = cleanContent.trim().split(/\s+/).length;

      updateData.readingTime = Math.max(1, Math.ceil(words / 200));
    }

    // Add new image
    if (newImageUrl) {
      updateData.coverImage = newImageUrl;
    }

    // Update database
    const post = await Post.findOneAndUpdate(
      {
        _id: id,
        author: req.user.userId,
      },
      updateData,
      {
        new: true,
        runValidators: true,
      },
    );

    if (!post) {
      throw new Error("Post update failed");
    }

    // Delete old image after successful update
    if (newImageUrl && existingPost.coverImage) {
      await deleteCloudinaryImage(existingPost.coverImage);
    }

    return res.status(200).json({
      message: "Post updated successfully",
      post,
    });
  } catch (error) {
    console.error("Update Post Error:", error);

    // Delete newly uploaded image if update fails
    if (newImageUrl) {
      await deleteCloudinaryImage(newImageUrl);
    }

    return res.status(500).json({
      message: "Failed to update the post",
    });
  }
};

// DELETE POST (author own post & admin)

export const deletePost = async (req, res) => {
  try {
    const { id } = req.params;

    const filter = { _id: id };

    // Author can delete only own post
    if (req.user.role === "author") {
      filter.author = req.user.userId;
    }

    const post = await Post.findOneAndDelete(filter);

    if (!post) {
      return res.status(404).json({
        message: "Post not found",
      });
    }

    // Cleanup related database records
    const cleanupResults = await Promise.allSettled([
      Like.deleteMany({ post: post._id }),
      Comment.deleteMany({ post: post._id }),
      deleteCloudinaryImage(post.coverImage),
    ]);

    cleanupResults.forEach((result) => {
      if (result.status === "rejected") {
        console.error("Post cleanup failed:", result.reason);
      }
    });

    return res.status(200).json({
      message: "Post and related data deleted successfully",
    });
  } catch (error) {
    console.error("Delete Post Error:", error);

    return res.status(500).json({
      message: "Failed to delete the post",
    });
  }
};

///get myDrafts (only author own)
export const getMyDrafts = async (req, res) => {
  try {
    const drafts = await Post.find({
      status: "draft",
      author: req.user.userId,
    });
    if (drafts.length === 0) {
      return res
        .status(200)
        .json({ message: "No available drafts", drafts: [] });
    }
    return res
      .status(200)
      .json({ message: "Drafts successfully loaded", drafts });
  } catch (error) {
    res.status(500).json({ message: "Failed to get drafts" });
  }
};

///get published
export const getMyPublisheds = async (req, res) => {
  try {
    const publisheds = await Post.find({
      status: "published",
      author: req.user.userId,
    });
    if (publisheds.length === 0) {
      return res
        .status(200)
        .json({ message: "No available publisheds", publisheds: [] });
    }
    return res
      .status(200)
      .json({ message: "publisheds successfully loaded", publisheds });
  } catch (error) {
    res.status(500).json({ message: "Failed to get publisheds" });
  }
};

// EXPLORE POSTS
export const getExplorePosts = async (req, res) => {
  try {
    const { search = "", tag = "", page = 1, limit = 9 } = req.query;

    const currentPage = Math.max(1, Number(page) || 1);
    const pageLimit = Math.min(30, Math.max(1, Number(limit) || 9));

    const filter = {
      status: "published",
    };

    // Search by title, description, content or tags
    if (search.trim()) {
      const escapedSearch = search
        .trim()
        .replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

      const searchRegex = new RegExp(escapedSearch, "i");

      filter.$or = [
        { title: searchRegex },
        { description: searchRegex },
        { content: searchRegex },
        { tags: searchRegex },
      ];
    }

    // Filter by topic
    if (tag.trim()) {
      filter.tags = {
        $regex: `^${tag.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`,
        $options: "i",
      };
    }

    const totalPosts = await Post.countDocuments(filter);

    const posts = await Post.find(filter)
      .populate("author", "name role")
      .sort({ createdAt: -1, _id: -1 })
      .skip((currentPage - 1) * pageLimit)
      .limit(pageLimit)
      .lean();

    // All available published topics
    const allTags = await Post.distinct("tags", {
      status: "published",
    });

    const totalPages = Math.ceil(totalPosts / pageLimit);

    return res.status(200).json({
      success: true,
      message: "Explore posts loaded successfully",
      posts,
      allTags,
      totalPosts,
      currentPage,
      totalPages,
      hasMore: currentPage < totalPages,
    });
  } catch (error) {
    console.error("Explore Posts Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to load explore posts",
    });
  }
};

// GET FOLLOWING AUTHORS POSTS
export const getFollowingFeed = async (req, res) => {
  try {
    const userId = req.user.userId;

    const { page = 1, limit = 9 } = req.query;

    const currentPage = Math.max(1, Number(page) || 1);
    const pageLimit = Math.min(30, Math.max(1, Number(limit) || 9));

    // Get followed authors
    const follows = await Follow.find({
      follower: userId,
    }).select("following");

    const followingIds = follows.map((item) => item.following);

    // No followed authors
    if (followingIds.length === 0) {
      return res.status(200).json({
        success: true,
        message: "You are not following any authors yet",
        posts: [],
        totalPosts: 0,
        currentPage,
        totalPages: 0,
        hasMore: false,
      });
    }

    // Get published posts
    const filter = {
      author: { $in: followingIds },
      status: "published",
    };

    const totalPosts = await Post.countDocuments(filter);

    const posts = await Post.find(filter)
      .populate("author", "name role")
      .sort({ createdAt: -1, _id: -1 })
      .skip((currentPage - 1) * pageLimit)
      .limit(pageLimit)
      .lean();

    const totalPages = Math.ceil(totalPosts / pageLimit);

    return res.status(200).json({
      success: true,
      message: "Following feed loaded successfully",
      posts,
      totalPosts,
      currentPage,
      totalPages,
      hasMore: currentPage < totalPages,
    });
  } catch (error) {
    console.error("Following Feed Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to load following feed",
    });
  }
};

// AUTHOR DASHBOARD STATS
export const getAuthorDashboardStats = async (req, res) => {
  try {
    const authorId = req.user.userId;

    // Author ke tamam posts
    const posts = await Post.find({ author: authorId })
      .select("_id status views")
      .lean();

    const postIds = posts.map((post) => post._id);

    // Basic post statistics
    const totalPosts = posts.length;

    const totalPublished = posts.filter(
      (post) => post.status === "published",
    ).length;

    const totalDrafts = posts.filter((post) => post.status === "draft").length;

    const totalViews = posts.reduce(
      (total, post) => total + (post.views || 0),
      0,
    );

    // Likes and comments count
    const [totalLikes, totalComments] = await Promise.all([
      Like.countDocuments({ post: { $in: postIds } }),
      Comment.countDocuments({ post: { $in: postIds } }),
    ]);

    return res.status(200).json({
      success: true,
      message: "Author dashboard stats loaded successfully",
      stats: {
        totalPosts,
        totalPublished,
        totalDrafts,
        totalViews,
        totalLikes,
        totalComments,
      },
    });
  } catch (error) {
    console.error("Author Dashboard Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to load dashboard statistics",
    });
  }
};

export const getTopWriters = async (req, res) => {
  try {
    const writers = await Post.aggregate([
      // Only published articles
      {
        $match: {
          status: "published",
        },
      },

      // Count articles by author
      {
        $group: {
          _id: "$author",
          articles: { $sum: 1 },
        },
      },

      // Get author details
      {
        $lookup: {
          from: "users",
          localField: "_id",
          foreignField: "_id",
          as: "author",
        },
      },

      { $unwind: "$author" },

      // Only active author accounts
      {
        $match: {
          "author.role": "author",
          "author.isBlocked": { $ne: true },
        },
      },

      // Highest published article count first
      {
        $sort: {
          articles: -1,
          _id: 1,
        },
      },

      { $limit: 3 },

      // Return required fields
      {
        $project: {
          _id: "$author._id",
          name: "$author.name",
          avatar: "$author.avatar",
          bio: "$author.bio",
          articles: 1,
        },
      },
    ]);

    return res.status(200).json({
      success: true,
      writers,
    });
  } catch (error) {
    console.error("Top Writers Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to load top writers",
    });
  }
};
