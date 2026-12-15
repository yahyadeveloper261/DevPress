
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  Search,
  MessageSquare,
  Trash2,
  RefreshCw,
  User,
  FileText,
  ArrowLeft,
} from "lucide-react";

import {
  getAllComments,
  deleteAdminComment,
} from "../services/adminApi";

export default function ManageComments() {
  const navigate = useNavigate();

  const [comments, setComments] = useState([]);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const [pagination, setPagination] = useState({
    totalPages: 1,
    totalComments: 0,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionId, setActionId] = useState(null);

  // Fetch all comments
  const fetchComments = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getAllComments({
        search,
        page,
        limit: 10,
      });

      setComments(data.comments || []);

      setPagination(
        data.pagination || {
          totalPages: 1,
          totalComments: 0,
        }
      );
    } catch (err) {
      setError(err.message || "Failed to load comments");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchComments();
  }, [search, page]);

  // Search
  const handleSearch = (e) => {
    e.preventDefault();
    setPage(1);
    setSearch(searchInput.trim());
  };

  // Delete comment
  const handleDelete = async (comment) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this comment?"
    );

    if (!confirmed) return;

    try {
      setActionId(comment._id);
      setError("");

      await deleteAdminComment(comment._id);

      await fetchComments();
    } catch (err) {
      setError(err.message || "Failed to delete comment");
    } finally {
      setActionId(null);
    }
  };

  const totalPages = Math.max(
    1,
    pagination.totalPages || 1
  );

  return (
    <div className="min-w-0 flex-1 space-y-6 bg-slate-50 p-5 sm:p-8">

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
            Manage Comments
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            View and manage comments across all articles.
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-xl bg-violet-50 px-4 py-3">
          <MessageSquare
            size={20}
            className="text-violet-600"
          />

          <span className="font-bold text-violet-700">
            {pagination.totalComments || 0} Comments
          </span>
        </div>

      </div>

      {/* Search */}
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
              placeholder="Search comments..."
              value={searchInput}
              onChange={(e) =>
                setSearchInput(e.target.value)
              }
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

        <button
          onClick={fetchComments}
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

      {/* Comments */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">

        {loading ? (
          <div className="py-16 text-center text-slate-500">
            Loading comments...
          </div>
        ) : comments.length === 0 ? (
          <div className="py-16 text-center">

            <MessageSquare
              size={40}
              className="mx-auto mb-3 text-slate-300"
            />

            <h3 className="font-semibold text-slate-700">
              No comments found
            </h3>

            <p className="mt-1 text-sm text-slate-400">
              Comments will appear here when users interact with articles.
            </p>

          </div>
        ) : (

          <div className="divide-y divide-slate-100">

            {comments.map((comment) => (

              <div
                key={comment._id}
                className="flex flex-col justify-between gap-4 p-5 transition hover:bg-slate-50 sm:flex-row sm:items-start"
              >

                {/* Comment Details */}
                <div className="min-w-0 flex-1">

                  {/* Author */}
                  <div className="mb-3 flex items-center gap-2">

                    <div className="flex h-9 w-9 items-center justify-center rounded-full bg-violet-100">
                      <User
                        size={17}
                        className="text-violet-600"
                      />
                    </div>

                    <div>
                      <p className="text-sm font-semibold text-slate-800">
                        {comment.author?.name || "Unknown User"}
                      </p>

                      <p className="text-xs text-slate-400">
                        {comment.author?.email || ""}
                      </p>
                    </div>

                  </div>

                  {/* Comment Content */}
                  <p className="whitespace-pre-wrap break-words text-sm leading-6 text-slate-600">
                    {comment.content}
                  </p>

                  {/* Post Information */}
                  <div className="mt-4 flex flex-wrap items-center gap-3 text-xs text-slate-400">

                    <span className="flex items-center gap-1">
                      <FileText size={14} />
                      {comment.post?.title || "Deleted Post"}
                    </span>

                    <span>
                      {comment.createdAt
                        ? new Date(
                            comment.createdAt
                          ).toLocaleDateString()
                        : "N/A"}
                    </span>

                  </div>

                </div>

                {/* Delete Button */}
                <div className="flex shrink-0 items-center justify-end">

                  <button
                    onClick={() => handleDelete(comment)}
                    disabled={actionId === comment._id}
                    title="Delete Comment"
                    className="flex items-center gap-2 rounded-lg border border-red-100 px-3 py-2 text-sm font-semibold text-red-500 transition hover:bg-red-50 disabled:opacity-50"
                  >
                    <Trash2 size={16} />

                    {actionId === comment._id
                      ? "Deleting..."
                      : "Delete"}
                  </button>

                </div>

              </div>

            ))}

          </div>

        )}

        {/* Pagination */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 px-6 py-4">

          <p className="text-sm text-slate-500">
            Page {page} of {totalPages}
          </p>

          <div className="flex gap-2">

            <button
              disabled={page <= 1 || loading}
              onClick={() =>
                setPage((prev) => prev - 1)
              }
              className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium disabled:cursor-not-allowed disabled:opacity-40"
            >
              Previous
            </button>

            <button
              disabled={page >= totalPages || loading}
              onClick={() =>
                setPage((prev) => prev + 1)
              }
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
