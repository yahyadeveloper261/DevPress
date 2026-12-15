
import { apiFetch } from "./apiClient";

// Get Feed with Cursor + Tag + Search + Feed Type
export const getFeed = async (
  cursor = null,
  tag = "",
  search = "",
  feedType = "forYou"
) => {
  const params = new URLSearchParams();

  if (cursor) params.append("cursor", cursor);
  if (tag) params.append("tag", tag);
  if (search) params.append("search", search);
  if (feedType) params.append("feedType", feedType);

  const query = params.toString();

  const res = await apiFetch(
    `/posts/feed${query ? `?${query}` : ""}`,
    {
      method: "GET",
    }
  );

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.message || "Failed to fetch feed");
  }

  return data;
};

// Get Single Post By Slug
export const getPostBySlug = async (slug) => {
  const res = await apiFetch(`/posts/${slug}`, {
    method: "GET",
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.message || "Failed to fetch post");
  }

  return data;
};


// Explore Posts
export const getExplorePosts = async (
  search = "",
  tag = "",
  page = 1,
  limit = 9
) => {
  const params = new URLSearchParams();

  if (search) params.append("search", search);
  if (tag) params.append("tag", tag);

  params.append("page", page);
  params.append("limit", limit);

  const res = await apiFetch(
    `/posts/explore?${params.toString()}`,
    { method: "GET" }
  );

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.message || "Failed to load explore posts");
  }

  return data;
};

// Get Author Drafts
export const getMyDrafts = async () => {
  const res = await apiFetch("/posts/my/drafts", {
    method: "GET",
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.message || "Failed to load drafts");
  }

  return data;
};

// Get Author Published Posts
export const getMyPublisheds = async () => {
  const res = await apiFetch("/posts/my/published", {
    method: "GET",
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.message || "Failed to load published posts");
  }

  return data;
};

export const createPost = async (formData) => {
  const res = await apiFetch("/posts", {
    method: "POST",
    body: formData,
  });

  const data = await res.json();

  if (!res.ok) {
    const error = new Error(data.message || "Failed to create article");

    error.errors = data.errors || [];

    throw error;
  }

  return data;
};

// Update Post
export const updatePost = async (id, formData) => {
  const res = await apiFetch(`/posts/${id}`, {
    method: "PATCH",
    body: formData,
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.message || "Failed to update post");
  }

  return data;
};

// Delete Post
export const deletePost = async (id) => {
  const res = await apiFetch(`/posts/${id}`, {
    method: "DELETE",
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.message || "Failed to delete post");
  }

  return data;
};


// Get Trending Articles
export const getTrendingArticles = async () => {
  const res = await apiFetch("/posts/feed?feedType=trending", {
    method: "GET",
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.message || "Failed to load trending articles");
  }

  return data;
};


// Get Top Writers
export const getTopWriters = async () => {
  const res = await apiFetch("/users/top-writers", {
    method: "GET",
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.message || "Failed to load top writers");
  }

  return data;
};
