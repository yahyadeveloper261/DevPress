
import { apiFetch } from "./apiClient";

// Toggle Follow / Unfollow Author
export const toggleFollow = async (userId) => {
  const res = await apiFetch(`/follow/${userId}`, {
    method: "POST",
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.message || "Failed to update follow");
  }

  return data;
};

// Get Follow Status
export const getFollowStatus = async (userId) => {
  const res = await apiFetch(`/follow/status/${userId}`, {
    method: "GET",
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.message || "Failed to get follow status");
  }

  return data;
};

// Get My Following List
export const getFollowing = async () => {
  const res = await apiFetch("/follow", {
    method: "GET",
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.message || "Failed to get following list");
  }

  return data;
};
