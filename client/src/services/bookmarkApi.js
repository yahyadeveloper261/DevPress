
import { apiFetch } from "./apiClient";

// Toggle Bookmark
export const toggleBookmark = async (postId) => {
  const res = await apiFetch(`/book-marks/${postId}`, {
    method: "POST",
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.message || "Failed to update bookmark");
  }

  return data;
};

// Get My Bookmarks
export const getBookmarks = async () => {
  const res = await apiFetch("/book-marks", {
    method: "GET",
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.message || "Failed to get bookmarks");
  }

  return data;
};
