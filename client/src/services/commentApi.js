
import { apiFetch } from "./apiClient";

// Create Comment or Reply
export const createComment = async (postId, content, parentComment = null) => {
  const res = await apiFetch("/comments", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      postId,
      content,
      parentComment,
    }),
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.message || "Failed to create comment");
  }

  return data;
};

// Get Comments
export const getComments = async (postId) => {
  const res = await apiFetch(`/comments/${postId}`, {
    method: "GET",
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.message || "Failed to get comments");
  }

  return data;
};

// Delete Comment
export const deleteComment = async (commentId) => {
  const res = await apiFetch(`/comments/${commentId}`, {
    method: "DELETE",
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.message || "Failed to delete comment");
  }

  return data;
};
