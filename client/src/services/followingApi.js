
import { apiFetch } from "./apiClient";

// Get Following Feed
export const getFollowingFeed = async (page = 1, limit = 9) => {
  const params = new URLSearchParams({
    page: String(page),
    limit: String(limit),
  });

  const res = await apiFetch(`/posts/following?${params}`, {
    method: "GET",
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.message || "Failed to load following feed");
  }

  return data;
};

// Get People To Follow
export const getPeopleToFollow = async (page = 1, limit = 10) => {
  const params = new URLSearchParams({
    page: String(page),
    limit: String(limit),
  });

  const res = await apiFetch(`/follow/people?${params}`, {
    method: "GET",
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.message || "Failed to load people to follow");
  }

  return data;
};
