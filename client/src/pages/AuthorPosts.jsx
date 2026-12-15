
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
  getMyPublisheds,
  deletePost,
} from "../services/postApi";

import {
  BookOpen,
  Eye,
  PenLine,
  FileText,
  RefreshCw,
  Calendar,
  Clock,
  Trash2,
} from "lucide-react";

export default function AuthorPosts() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deletingId, setDeletingId] = useState(null);

  const loadPosts = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getMyPublisheds();
      setPosts(data.publisheds || []);
    } catch (err) {
      setError(err.message || "Failed to load published articles");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPosts();
  }, []);

  const handleDelete = async (postId) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this published article?"
    );

    if (!confirmDelete) return;

    try {
      setDeletingId(postId);

      await deletePost(postId);

      setPosts((prev) =>
        prev.filter((post) => post._id !== postId)
      );
    } catch (err) {
      alert(err.message || "Failed to delete article");
    } finally {
      setDeletingId(null);
    }
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString("en-US", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">

        {/* Header */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="mb-2 flex items-center gap-2 text-violet-600">
              <BookOpen size={20} />
              <span className="text-sm font-semibold">
                Author Workspace
              </span>
            </div>

            <h1 className="text-3xl font-extrabold text-slate-900">
              Published Articles
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              Manage and track all your published articles.
            </p>
          </div>

          <Link
            to="/create-article"
            className="flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-violet-700"
          >
            <PenLine size={18} />
            Write Article
          </Link>
        </div>

        {/* Total Published */}
        <div className="mb-6 rounded-2xl border border-violet-100 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-violet-100 p-3 text-violet-600">
              <FileText size={24} />
            </div>

            <div>
              <p className="text-sm text-slate-500">
                Total Published
              </p>

              <h2 className="text-2xl font-bold text-slate-900">
                {posts.length}
              </h2>
            </div>
          </div>
        </div>

        {/* Loading */}
        {loading && (
          <div className="py-20 text-center">
            <RefreshCw
              className="mx-auto animate-spin text-violet-600"
              size={30}
            />
            <p className="mt-3 text-slate-500">
              Loading published articles...
            </p>
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center">
            <p className="text-red-600">{error}</p>

            <button
              onClick={loadPosts}
              className="mt-4 rounded-lg bg-red-600 px-5 py-2 text-sm font-semibold text-white hover:bg-red-700"
            >
              Try Again
            </button>
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && posts.length === 0 && (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-violet-100 text-violet-600">
              <BookOpen size={30} />
            </div>

            <h2 className="mt-5 text-xl font-bold text-slate-900">
              No Published Articles
            </h2>

            <p className="mx-auto mt-2 max-w-md text-sm text-slate-500">
              Your published articles will appear here. Start writing and share
              your knowledge!
            </p>

            <Link
              to="/create-article"
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-violet-600 px-6 py-3 text-sm font-semibold text-white hover:bg-violet-700"
            >
              <PenLine size={18} />
              Create Article
            </Link>
          </div>
        )}

        {/* Published Articles */}
        {!loading && !error && posts.length > 0 && (
          <div className="grid gap-5 md:grid-cols-2">
            {posts.map((post) => (
              <article
                key={post._id}
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
              >
                {/* Cover Image */}
                {post.coverImage ? (
                  <img
                    src={post.coverImage}
                    alt={post.title}
                    className="h-48 w-full object-cover"
                  />
                ) : (
                  <div className="flex h-48 items-center justify-center bg-gradient-to-br from-violet-100 to-indigo-100 text-violet-500">
                    <BookOpen size={48} />
                  </div>
                )}

                <div className="p-5">

                  {/* Status */}
                  <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-700">
                    Published
                  </span>

                  {/* Title */}
                  <h2 className="mt-4 line-clamp-2 text-xl font-bold text-slate-900">
                    {post.title}
                  </h2>

                  {/* Description */}
                  <p className="mt-2 line-clamp-3 text-sm leading-6 text-slate-500">
                    {post.description || "No description available."}
                  </p>

                  {/* Stats */}
                  <div className="mt-4 flex flex-wrap items-center gap-4 text-xs text-slate-500">
                    <span className="flex items-center gap-1">
                      <Eye size={15} />
                      {post.views || 0} Views
                    </span>

                    <span className="flex items-center gap-1">
                      <Clock size={15} />
                      {post.readingTime || 1} min read
                    </span>
                  </div>

                  {/* Date */}
                  <div className="mt-3 flex items-center gap-2 text-xs text-slate-400">
                    <Calendar size={15} />
                    Published: {formatDate(post.createdAt)}
                  </div>

                  {/* Tags */}
                  {post.tags?.length > 0 && (
                    <div className="mt-4 flex flex-wrap gap-2">
                      {(Array.isArray(post.tags) ? post.tags : [post.tags])
                        .flatMap((item) => {
                          let values = item;

                          if (typeof values === "string") {
                            try {
                              const parsed = JSON.parse(values);

                              if (Array.isArray(parsed)) {
                                values = parsed;
                              }
                            } catch {
                              // Normal string
                            }
                          }

                          if (!Array.isArray(values)) {
                            values = String(values)
                              .replace(/[\[\]"']/g, "")
                              .split(/[,\s]+/);
                          }

                          return values;
                        })
                        .map((tag) =>
                          String(tag).trim().replace(/^#/, "")
                        )
                        .filter(Boolean)
                        .map((tag, index) => (
                          <span
                            key={index}
                            className="rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-600"
                          >
                            {tag}
                          </span>
                        ))}
                    </div>
                  )}

                  {/* Actions */}
                  <div className="mt-5 grid grid-cols-2 gap-2 border-t border-slate-100 pt-4">

                    {/* View */}
                    <Link
                      to={`/posts/${post.slug}`}
                      className="col-span-2 flex items-center justify-center gap-2 rounded-xl border border-violet-200 py-3 text-sm font-semibold text-violet-600 transition hover:bg-violet-50"
                    >
                      <BookOpen size={17} />
                      View Article
                    </Link>

                    {/* Edit */}
                    <Link
                      to={`/create-article?edit=${post._id}`}
                      state={{ post }}
                      className="flex items-center justify-center gap-2 rounded-xl bg-blue-50 py-3 text-sm font-semibold text-blue-600 transition hover:bg-blue-100"
                    >
                      <PenLine size={17} />
                      Edit
                    </Link>

                    {/* Delete */}
                    <button
                      onClick={() => handleDelete(post._id)}
                      disabled={deletingId === post._id}
                      className="flex items-center justify-center gap-2 rounded-xl bg-red-50 py-3 text-sm font-semibold text-red-600 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <Trash2 size={17} />
                      {deletingId === post._id ? "Deleting..." : "Delete"}
                    </button>

                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
