
import { apiFetch } from "./apiClient";

// Dashboard stats
export const getAdminStats = async () => {
  const res = await apiFetch("/admin/stats");
  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.message || "Failed to load stats");
  }

  return data;
};

// Get all users
export const getAllUsers = async (params = {}) => {
  const query = new URLSearchParams(params).toString();

  const res = await apiFetch(`/admin/users?${query}`);
  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.message || "Failed to load users");
  }

  return data;
};

// Block / Unblock user
export const updateUserBlockStatus = async (id, isBlocked) => {
  const res = await apiFetch(`/admin/users/${id}/block`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ isBlocked }),
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.message || "Failed to update user");
  }

  return data;
};

// Delete user
export const deleteUser = async (id) => {
  const res = await apiFetch(`/admin/users/${id}`, {
    method: "DELETE",
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.message || "Failed to delete user");
  }

  return data;
};

// Get all posts
export const getAllPosts = async (params = {}) => {
  const query = new URLSearchParams(params).toString();

  const res = await apiFetch(`/admin/posts?${query}`);
  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.message || "Failed to load posts");
  }

  return data;
};

// Unpublish post
export const unpublishAdminPost = async (id) => {
  const res = await apiFetch(`/admin/posts/${id}/unpublish`, {
    method: "PATCH",
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.message || "Failed to unpublish post");
  }

  return data;
};

// Delete post
export const deleteAdminPost = async (id) => {
  const res = await apiFetch(`/admin/posts/${id}`, {
    method: "DELETE",
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.message || "Failed to delete post");
  }

  return data;
};

// Get all comments
export const getAllComments = async (params = {}) => {
  const query = new URLSearchParams(params).toString();

  const res = await apiFetch(`/admin/comments?${query}`);
  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.message || "Failed to load comments");
  }

  return data;
};

// Delete comment
export const deleteAdminComment = async (id) => {
  const res = await apiFetch(`/admin/comments/${id}`, {
    method: "DELETE",
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.message || "Failed to delete comment");
  }

  return data;
};
