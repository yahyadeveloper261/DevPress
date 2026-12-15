import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    // User name
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 50,
    },

    // User email
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    // Hashed password
    password: {
      type: String,
      required: true,
      minlength: 6,
    },

    // User role
    role: {
      type: String,
      enum: ["reader", "author", "admin"],
      default: "reader",
    },

    // Profile picture URL
    avatar: {
      type: String,
      default: "",
    },

    // Short user introduction
    bio: {
      type: String,
      default: "",
      trim: true,
      maxlength: 300,
    },

    // Account block status
    isBlocked: {
      type: Boolean,
      default: false,
    },
     refreshTokenHash: { type: String, default: null, select: false },
  },
  { timestamps: true },
);

export const User = mongoose.model("User", userSchema);
