
import mongoose from "mongoose";
import { Follow } from "../models/Follow.js";
import { User } from "../models/User.js";

// FOLLOW / UNFOLLOW USER
export const toggleFollow = async (req, res) => {
  try {
    const { userId } = req.params;
    const followerId = req.user.userId;

    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid User ID",
      });
    }

    if (followerId.toString() === userId.toString()) {
      return res.status(400).json({
        success: false,
        message: "You cannot follow yourself",
      });
    }

    const targetUser = await User.findById(userId);

    if (!targetUser || targetUser.role !== "author") {
      return res.status(404).json({
        success: false,
        message: "Author not found",
      });
    }

    const existingFollow = await Follow.findOne({
      follower: followerId,
      following: userId,
    });

    if (existingFollow) {
      await Follow.findByIdAndDelete(existingFollow._id);

      const followersCount = await Follow.countDocuments({
        following: userId,
      });

      return res.status(200).json({
        success: true,
        isFollowing: false,
        followersCount,
        message: "Author unfollowed successfully",
      });
    }

    await Follow.create({
      follower: followerId,
      following: userId,
    });

    const followersCount = await Follow.countDocuments({
      following: userId,
    });

    return res.status(200).json({
      success: true,
      isFollowing: true,
      followersCount,
      message: "Author followed successfully",
    });
  } catch (error) {
    console.error("Toggle Follow Error:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Already following this author",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to update follow",
    });
  }
};

// GET FOLLOW STATUS
export const getFollowStatus = async (req, res) => {
  try {
    const { userId } = req.params;
    const followerId = req.user.userId;

    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid User ID",
      });
    }

    if (followerId.toString() === userId.toString()) {
      return res.status(200).json({
        success: true,
        isFollowing: false,
        isSelf: true,
        followersCount: 0,
      });
    }

    const [follow, followersCount] = await Promise.all([
      Follow.findOne({
        follower: followerId,
        following: userId,
      }),
      Follow.countDocuments({
        following: userId,
      }),
    ]);

    return res.status(200).json({
      success: true,
      isFollowing: !!follow,
      followersCount,
    });
  } catch (error) {
    console.error("Get Follow Status Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to get follow status",
    });
  }
};

// GET MY FOLLOWING USERS
export const getFollowing = async (req, res) => {
  try {
    const userId = req.user.userId;

    const following = await Follow.find({
      follower: userId,
    })
      .populate("following", "name role")
      .sort({ createdAt: -1 })
      .lean();

    return res.status(200).json({
      success: true,
      totalFollowing: following.length,
      following: following
        .filter((item) => item.following)
        .map((item) => ({
          _id: item._id,
          user: item.following,
          followedAt: item.createdAt,
        })),
    });
  } catch (error) {
    console.error("Get Following Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to get following users",
    });
  }
};

// GET PEOPLE TO FOLLOW
export const getPeopleToFollow = async (req, res) => {
  try {
    const userId = req.user.userId;

    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(30, Math.max(1, Number(req.query.limit) || 10));
    const skip = (page - 1) * limit;

    // Find authors already followed
    const following = await Follow.find({
      follower: userId,
    }).select("following");

    const followingIds = following.map((item) => item.following);

    // Exclude self and already followed authors
    const filter = {
      _id: {
        $ne: new mongoose.Types.ObjectId(userId),
        $nin: followingIds,
      },
      role: "author",
    };

    const totalAuthors = await User.countDocuments(filter);

    const authors = await User.find(filter)
      .select("name role")
      .sort({ name: 1 })
      .skip(skip)
      .limit(limit)
      .lean();

    const authorIds = authors.map((author) => author._id);

    // Get followers count for each author
    const followerCounts = await Follow.aggregate([
      {
        $match: {
          following: { $in: authorIds },
        },
      },
      {
        $group: {
          _id: "$following",
          followersCount: { $sum: 1 },
        },
      },
    ]);

    const countMap = new Map(
      followerCounts.map((item) => [
        item._id.toString(),
        item.followersCount,
      ])
    );

    const people = authors.map((author) => ({
      ...author,
      followersCount: countMap.get(author._id.toString()) || 0,
    }));

    return res.status(200).json({
      success: true,
      message: "People to follow loaded successfully",
      people,
      totalAuthors,
      currentPage: page,
      totalPages: Math.ceil(totalAuthors / limit),
      hasMore: page * limit < totalAuthors,
    });
  } catch (error) {
    console.error("Get People To Follow Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to load people to follow",
    });
  }
};
