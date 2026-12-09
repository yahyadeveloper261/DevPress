
import mongoose from "mongoose";

const postSchema = new mongoose.Schema(
  {
    // Article title
    title: {
      type: String,
      required: true,
      trim: true
    },

    // SEO-friendly URL
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true
    },

    // Article content (HTML from rich text editor)
    content: {
      type: String,
      required: true
    },

    // Short description for SEO
    description: {
      type: String,
      required: true,
      trim: true,
      maxlength: 160
    },

    // Article cover image URL
    coverImage: {
      type: String,
      default: ""
    },

    // Article tags
    tags: {
      type: [String],
      default: []
    },

    // Article author
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    // Draft or Published
    status: {
      type: String,
      enum: ["draft", "published"],
      default: "draft"
    },

    // Automatically calculated reading time
    readingTime: {
      type: Number,
      default: 1
    },

    // Total article views
    views: {
      type: Number,
      default: 0
    }
  },
  { timestamps: true }
);

 export const Post = mongoose.model("Post", postSchema);

