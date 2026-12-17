
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  Search,
  FileText,
  Trash2,
  RefreshCw,
  Eye,
  ArrowLeft,
} from "lucide-react";

import {
  getAllPosts,
  deleteAdminPost,
  unpublishAdminPost,
} from "../services/adminApi";

export default function ManagePosts() {
  const navigate = useNavigate();

  const [posts, setPosts] = useState([]);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);

  const [pagination, setPagination] = useState({
    totalPages: 1,
    totalPosts: 0,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionId, setActionId] = useState(null);

  const fetchPosts = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getAllPosts({
        search,
        status,
        page,
        limit: 10,
      });

      setPosts(data.posts || []);
      setPagination(data.pagination || {
        totalPages: 1,
        totalPosts: 0,
      });
    } catch (err) {
      setError(err.message || "Failed to load posts");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, [search, status, page]);

  const handleSearch = (e) => {
    e.preventDefault();
    setPage(1);
    setSearch(searchInput.trim());
  };

  const handleDelete = async (post) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${post.title}"?`
    );

    if (!confirmed) return;

    try {
      setActionId(post._id);
      setError("");

      await deleteAdminPost(post._id);

      await fetchPosts();
    } catch (err) {
      setError(err.message || "Failed to delete post");
    } finally {
      setActionId(null);
    }
  };

  // Unpublish Post
  const handleUnpublish = async (post) => {
    const confirmed = window.confirm(
      `Are you sure you want to unpublish "${post.title}"?`
    );

    if (!confirmed) return;

    try {
      setActionId(post._id);
      setError("");

      await unpublishAdminPost(post._id);

      await fetchPosts();
    } catch (err) {
      setError(err.message || "Failed to unpublish post");
    } finally {
      setActionId(null);
    }
  };

  const totalPages = Math.max(1, pagination.totalPages || 1);

  return (
    <div className="space-y-6">

      {/* Back to Dashboard */}
      <button
        onClick={() => navigate("/admin/dashboard")}
        className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-violet-300 hover:bg-violet-50 hover:text-violet-700"
      >
        <ArrowLeft size={17} />
        Back to Dashboard
      </button>

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Manage Posts
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage all published articles and drafts.
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-xl bg-violet-50 px-4 py-3">
          <FileText className="text-violet-600" size={20} />
          <span className="font-bold text-violet-700">
            {pagination.totalPosts || 0} Posts
          </span>
        </div>
      </div>

      {/* Search and Filter */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row">

        <form
          onSubmit={handleSearch}
          className="flex flex-1 gap-2"
        >
          <div className="relative flex-1">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              type="text"
              placeholder="Search posts by title..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-4 text-sm outline-none focus:border-violet-500"
            />
          </div>

          <button
            type="submit"
            className="rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white hover:bg-violet-700"
          >
            Search
          </button>
        </form>

        <select
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
          className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-violet-500"
        >
          <option value="">All Posts</option>
          <option value="published">Published</option>
          <option value="draft">Drafts</option>
        </select>

        <button
          onClick={fetchPosts}
          disabled={loading}
          className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-50"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {/* Error */}
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600">
          {error}
        </div>
      )}

      {/* Posts Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">

        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-left">

            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-6 py-4">Post</th>
                <th className="px-6 py-4">Author</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Date</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">

              {loading ? (
                <tr>
                  <td colSpan="5" className="px-6 py-12 text-center text-slate-500">
                    Loading posts...
                  </td>
                </tr>
              ) : posts.length === 0 ? (
                <tr>
                  <td colSpan="5" className="px-6 py-12 text-center text-slate-500">
                    No posts found.
                  </td>
                </tr>
              ) : (
                posts.map((post) => (
                  <tr key={post._id} className="hover:bg-slate-50">

                    {/* Post */}
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">

                        {post.coverImage ? (
                          <img
                            src={post.coverImage}
                            alt={post.title}
                            className="h-12 w-16 rounded-lg object-cover"
                          />
                        ) : (
                          <div className="flex h-12 w-16 items-center justify-center rounded-lg bg-violet-50">
                            <FileText className="text-violet-500" size={22} />
                          </div>
                        )}

                        <div className="max-w-xs">
                          <p className="font-semibold text-slate-800 line-clamp-2">
                            {post.title}
                          </p>
                          <p className="mt-1 text-xs text-slate-400">
                            {post.views || 0} views
                          </p>
                        </div>

                      </div>
                    </td>

                    {/* Author */}
                    <td className="px-6 py-4">
                      <p className="font-medium text-slate-700">
                        {post.author?.name || "Unknown"}
                      </p>
                      <p className="text-xs text-slate-400">
                        {post.author?.email || ""}
                      </p>
                    </td>

                    {/* Status */}
                    <td className="px-6 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${
                          post.status === "published"
                            ? "bg-green-50 text-green-600"
                            : "bg-amber-50 text-amber-600"
                        }`}
                      >
                        {post.status}
                      </span>
                    </td>

                    {/* Date */}
                    <td className="px-6 py-4 text-sm text-slate-500">
                      {post.createdAt
                        ? new Date(post.createdAt).toLocaleDateString()
                        : "N/A"}
                    </td>

                    {/* Actions */}
                    <td className="px-6 py-4">
                      <div className="flex justify-end gap-2">

                        {post.slug && (
                          <button
                            onClick={() =>
                              window.open(
                                `/posts/${post.slug}`,
                                "_blank",
                                "noopener,noreferrer"
                              )
                            }
                            title="View Post"
                            className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-100"
                          >
                            <Eye size={17} />
                          </button>
                        )}

                        {post.status === "published" && (
                          <button
                            onClick={() => handleUnpublish(post)}
                            disabled={actionId === post._id}
                            title="Unpublish Post"
                            className="rounded-lg border border-amber-100 p-2 text-amber-600 hover:bg-amber-50 disabled:opacity-50"
                          >
                            <RefreshCw size={17} />
                          </button>
                        )}

                        <button
                          onClick={() => handleDelete(post)}
                          disabled={actionId === post._id}
                          title="Delete Post"
                          className="rounded-lg border border-red-100 p-2 text-red-500 hover:bg-red-50 disabled:opacity-50"
                        >
                          <Trash2 size={17} />
                        </button>

                      </div>
                    </td>

                  </tr>
                ))
              )}

            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 px-6 py-4">

          <p className="text-sm text-slate-500">
            Page {page} of {totalPages}
          </p>

          <div className="flex gap-2">
            <button
              disabled={page <= 1 || loading}
              onClick={() => setPage((prev) => prev - 1)}
              className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium disabled:cursor-not-allowed disabled:opacity-40"
            >
              Previous
            </button>

            <button
              disabled={page >= totalPages || loading}
              onClick={() => setPage((prev) => prev + 1)}
              className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium disabled:cursor-not-allowed disabled:opacity-40"
            >
              Next
            </button>
          </div>

        </div>

      </div>
    </div>
  );
}
