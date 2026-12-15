
import { apiFetch } from "./apiClient";

export const getAuthorDashboardStats = async () => {
  const res = await apiFetch("/posts/author/dashboard", {
    method: "GET",
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(
      data.message || "Failed to load dashboard statistics"
    );
  }

  return data;
};
