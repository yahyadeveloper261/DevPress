
import { apiFetch } from "./apiClient";

// Toggle Like
export const toggleLike = async (postId) => {
  const res = await apiFetch(`/likes/${postId}`, {
    method: "POST",
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.message || "Failed to update like");
  }

  return data;
};

// Get Like Status
export const getLikeStatus = async (postId) => {
  const res = await apiFetch(`/likes/${postId}`, {
    method: "GET",
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.message || "Failed to get like status");
  }

  return data;
};
